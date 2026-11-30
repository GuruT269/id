import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { ensureLearnerLink, execute, requireRole, rows } from '@/lib/server/roles';

const schema = z.object({
  learnerId: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(120),
  startsAt: z.string().datetime(),
  agenda: z.string().trim().min(3).max(2000),
  materials: z.string().trim().max(1000).optional(),
  checklist: z.array(z.string().trim().min(1).max(140)).max(12).optional(),
  reflection: z.string().trim().max(2000).optional(),
});

export async function GET() {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  try {
    const plans = await rows(db.sql.public.SessionPlan.select('id', 'teacherUserId', 'learnerId', 'title', 'startsAt', 'agenda', 'materials', 'checklist', 'reflection', 'createdAt', 'updatedAt').where(({ teacherUserId }, { eq }) => eq(teacherUserId, auth.userId)).build());
    return NextResponse.json({ plans: plans.sort((a, b) => new Date(String(a.startsAt)).getTime() - new Date(String(b.startsAt)).getTime()) });
  } catch {
    return NextResponse.json({ error: 'Unable to load session plans.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Add a title, time, and agenda.' }, { status: 400 });
  if (parsed.data.learnerId && !(await ensureLearnerLink('TEACHER', auth.userId, parsed.data.learnerId))) {
    return NextResponse.json({ error: 'That learner is not assigned to your account.' }, { status: 403 });
  }
  try {
    const id = randomUUID();
    await execute(db.sql.public.SessionPlan.insert([{
      id,
      teacherUserId: auth.userId,
      learnerId: parsed.data.learnerId ?? null,
      title: parsed.data.title,
      startsAt: new Date(parsed.data.startsAt),
      agenda: parsed.data.agenda,
      materials: parsed.data.materials ?? null,
      checklist: parsed.data.checklist ? JSON.stringify(parsed.data.checklist) : null,
      reflection: parsed.data.reflection ?? null,
    }]).build());
    return NextResponse.json({ id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to save the session plan.' }, { status: 503 });
  }
}
