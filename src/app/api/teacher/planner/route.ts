import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { ensureLearnerLink, getProfileId, requireRole, rows } from '@/lib/server/roles';

const schema = z.object({
  title: z.string().trim().min(2).max(120),
  startsAt: z.string().datetime(),
  agenda: z.string().trim().min(2).max(2000),
  learnerId: z.string().uuid().optional(),
  materials: z.string().max(800).optional(),
  reflection: z.string().max(800).optional(),
});

export async function GET() {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  try {
    const teacherId = await getProfileId('TEACHER', auth.userId);
    const plans = await rows(db.sql.public.SessionPlan.select('id', 'teacherId', 'learnerId', 'title', 'startsAt', 'agenda', 'materials', 'checklist', 'reflection', 'createdAt').where(({ teacherId: column }, { eq }) => eq(column, teacherId ?? '')).build());
    plans.sort((a, b) => new Date(String(a.startsAt)).getTime() - new Date(String(b.startsAt)).getTime());
    return NextResponse.json({ plans });
  } catch {
    return NextResponse.json({ plans: [], warning: 'Session plans need the latest migration.' });
  }
}

export async function POST(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Add a title, time and agenda.' }, { status: 400 });
  if (parsed.data.learnerId && !(await ensureLearnerLink('TEACHER', auth.userId, parsed.data.learnerId))) {
    return NextResponse.json({ error: 'That learner is not assigned to your account.' }, { status: 403 });
  }
  try {
    const teacherId = await getProfileId('TEACHER', auth.userId);
    if (!teacherId) return NextResponse.json({ error: 'Teacher profile was not found.' }, { status: 404 });
    await db.transaction(async (tx) => tx.execute(tx.sql.public.SessionPlan.insert([{
      id: randomUUID(),
      teacherId,
      learnerId: parsed.data.learnerId ?? null,
      title: parsed.data.title,
      startsAt: new Date(parsed.data.startsAt),
      agenda: parsed.data.agenda,
      materials: parsed.data.materials ?? null,
      reflection: parsed.data.reflection ?? null,
      checklist: JSON.stringify(['Materials ready', 'Stop option shown', 'Observation notes']),
    }]).build()));
    return NextResponse.json({ saved: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to save the session plan.' }, { status: 503 });
  }
}
