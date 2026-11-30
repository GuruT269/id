import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { getProfileId, requireRole, rows } from '@/lib/server/roles';

const schema = z.object({ kind: z.enum(['LEARNER', 'PARENT']), email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()), learnerId: z.string().uuid().optional() });

export async function POST(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Enter a valid account email.' }, { status: 400 });
  try {
    const teacherId = await getProfileId('TEACHER', auth.userId);
    if (!teacherId) return NextResponse.json({ error: 'Teacher profile was not found.' }, { status: 404 });
    const account = (await rows(db.sql.public.User.select('id', 'email', 'role', 'isActive').build())).find((user) => user.email === parsed.data.email && user.isActive === true);
    if (!account) return NextResponse.json({ error: 'No active account was found for that email.' }, { status: 404 });
    if (parsed.data.kind === 'LEARNER') {
      if (account.role !== 'LEARNER') return NextResponse.json({ error: 'That account is not a learner.' }, { status: 400 });
      const learner = (await rows(db.sql.public.LearnerProfile.select('id', 'userId', 'displayName', 'preferredTheme', 'accessibilityConfig').build())).find((profile) => profile.userId === account.id);
      if (!learner) return NextResponse.json({ error: 'Learner profile was not found.' }, { status: 404 });
      const existing = (await rows(db.sql.public.TeacherLearner.select('id', 'teacherId', 'learnerId', 'status', 'createdAt', 'updatedAt').build())).find((link) => link.teacherId === teacherId && link.learnerId === learner.id);
      if (existing) {
        const runtime = await db.connect();
        try { await runtime.execute(db.sql.public.TeacherLearner.update({ status: 'ACTIVE' }).where(({ id }, { eq }) => eq(id, String(existing.id))).build()); }
        finally {
        // Do not close the shared client; it serves later requests.
      }
      } else {
        await db.transaction(async (tx) => tx.execute(tx.sql.public.TeacherLearner.insert([{ id: randomUUID(), teacherId, learnerId: String(learner.id), status: 'ACTIVE' }]).build()));
      }
      return NextResponse.json({ linked: true, learner: { id: learner.id, displayName: learner.displayName } }, { status: 201 });
    }

    if (account.role !== 'PARENT' || !parsed.data.learnerId) return NextResponse.json({ error: 'Choose a learner you teach and a parent account.' }, { status: 400 });
    const teacherLink = (await rows(db.sql.public.TeacherLearner.select('id', 'teacherId', 'learnerId', 'status', 'createdAt', 'updatedAt').build())).some((link) => link.teacherId === teacherId && link.learnerId === parsed.data.learnerId && link.status === 'ACTIVE');
    if (!teacherLink) return NextResponse.json({ error: 'You may link a parent only to a learner assigned to you.' }, { status: 403 });
    const parent = (await rows(db.sql.public.ParentProfile.select('id', 'userId').build())).find((profile) => profile.userId === account.id);
    if (!parent) return NextResponse.json({ error: 'Parent profile was not found.' }, { status: 404 });
    const existing = (await rows(db.sql.public.ParentLearner.select('id', 'parentId', 'learnerId', 'status', 'createdAt', 'updatedAt').build())).find((link) => link.parentId === parent.id && link.learnerId === parsed.data.learnerId);
    if (existing) {
      if (existing.status === 'ACTIVE') return NextResponse.json({ linked: true, consent: 'already_granted' });
      const runtime = await db.connect();
      try { await runtime.execute(db.sql.public.ParentLearner.update({ status: 'PENDING' }).where(({ id }, { eq }) => eq(id, String(existing.id))).build()); }
      finally {
        // Do not close the shared client; it serves later requests.
      }
    } else {
      await db.transaction(async (tx) => tx.execute(tx.sql.public.ParentLearner.insert([{ id: randomUUID(), parentId: String(parent.id), learnerId: parsed.data.learnerId!, status: 'PENDING' }]).build()));
    }
    return NextResponse.json({ linked: false, consent: 'pending_parent_approval' }, { status: 201 });
  } catch (error) {
    console.error('Link learner account error:', error);
    return NextResponse.json({ error: 'Unable to create this learner relationship.' }, { status: 503 });
  }
}
