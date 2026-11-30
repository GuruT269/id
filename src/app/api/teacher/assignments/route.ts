import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { ensureLearnerLink, getProfileId, requireRole, rows } from '@/lib/server/roles';
import { notifyUser, safePlatform, writeSync } from '@/lib/server/platform';

const schema = z.object({ learnerId: z.string().uuid(), activityKey: z.string().min(2).max(80), objective: z.string().trim().min(3).max(240), dueAt: z.string().datetime().optional() });

export async function POST(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Complete each assignment field.' }, { status: 400 });
  if (!(await ensureLearnerLink('TEACHER', auth.userId, parsed.data.learnerId))) return NextResponse.json({ error: 'That learner is not assigned to your account.' }, { status: 403 });
  try {
    const teacherId = await getProfileId('TEACHER', auth.userId);
    if (!teacherId) return NextResponse.json({ error: 'Teacher profile was not found.' }, { status: 404 });
    await db.transaction(async (tx) => tx.execute(tx.sql.public.ActivityAssignment.insert([{
      id: randomUUID(), teacherId, learnerId: parsed.data.learnerId,
      activityKey: parsed.data.activityKey, objective: parsed.data.objective,
      dueAt: parsed.data.dueAt ? new Date(parsed.data.dueAt) : null, status: 'ASSIGNED',
    }]).build()));
    const learner = (await rows(db.sql.public.LearnerProfile.select('id', 'userId', 'displayName').where(({ id }, { eq }) => eq(id, parsed.data.learnerId)).build()))[0];
    if (learner?.userId) {
      await safePlatform(async () => {
        await notifyUser(String(learner.userId), { title: 'A new activity is ready', body: parsed.data.objective, href: `/learner/activities/${parsed.data.activityKey}`, kind: 'assignment' });
        await writeSync(String(learner.userId), 'assignment.created', { activityKey: parsed.data.activityKey });
      });
    }
    return NextResponse.json({ assigned: true }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Unable to assign this activity.' }, { status: 503 }); }
}

export async function PATCH(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const schemaUpdate = z.object({ id: z.string().uuid(), feedback: z.string().trim().max(1200).default('Reviewed by teacher.'), status: z.enum(['DRAFT', 'ASSIGNED', 'STARTED', 'IN_PROGRESS', 'COMPLETED_PENDING_REVIEW', 'REVIEWED', 'APPROVED_FOR_PARENT', 'CANCELLED']) });
  const parsed = schemaUpdate.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid review details.' }, { status: 400 });
  try {
    const teacherId = await getProfileId('TEACHER', auth.userId);
    const assignment = (await rows(db.sql.public.ActivityAssignment.select('id', 'teacherId', 'learnerId', 'activityKey', 'objective', 'dueAt', 'status', 'feedback', 'createdAt', 'updatedAt').build())).find((row) => row.id === parsed.data.id && row.teacherId === teacherId);
    if (!assignment) return NextResponse.json({ error: 'Assignment not found.' }, { status: 404 });
    const runtime = await db.connect();
    try {
      await runtime.execute(db.sql.public.ActivityAssignment.update({ feedback: parsed.data.feedback, status: parsed.data.status })
        .where(({ id }, { eq }) => eq(id, parsed.data.id)).build());
    } finally {
        // Do not close the shared client; it serves later requests.
      }
    return NextResponse.json({ reviewed: true });
  } catch { return NextResponse.json({ error: 'Unable to update assignment.' }, { status: 503 }); }
}
