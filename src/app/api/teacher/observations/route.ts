import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { createObservation, ensureLearnerLink, getProfileId, requireRole, rows } from '@/lib/server/roles';

const schema = z.object({ learnerId: z.string().uuid(), body: z.string().trim().min(3).max(2000), visibility: z.enum(['TEACHER', 'PARENT']).default('TEACHER') });

export async function GET() {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  try {
    const links = await rows(db.sql.public.TeacherLearner.select('id', 'teacherId', 'learnerId', 'status', 'createdAt', 'updatedAt').build());
    const teacherId = await getProfileId('TEACHER', auth.userId);
    const allowed = new Set(links.filter((link) => link.status === 'ACTIVE' && link.teacherId === teacherId).map((link) => String(link.learnerId)));
    const observations = await rows(db.sql.public.TeacherObservation.select('id', 'teacherId', 'learnerId', 'sessionId', 'body', 'visibility', 'createdAt').build());
    return NextResponse.json({ observations: observations.filter((item) => allowed.has(String(item.learnerId))) });
  } catch { return NextResponse.json({ error: 'Unable to load observations.' }, { status: 503 }); }
}

export async function POST(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Enter a learner and a short observation.' }, { status: 400 });
  if (!(await ensureLearnerLink('TEACHER', auth.userId, parsed.data.learnerId))) return NextResponse.json({ error: 'That learner is not assigned to your account.' }, { status: 403 });
  try {
    await createObservation({ teacherId: auth.userId, ...parsed.data });
    return NextResponse.json({ saved: true }, { status: 201 });
  } catch { return NextResponse.json({ error: 'Unable to save observation.' }, { status: 503 }); }
}
