import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { ensureLearnerLink, execute, requireRole, rows } from '@/lib/server/roles';

const schema = z.object({
  learnerId: z.string().uuid(),
  assignmentId: z.string().uuid().optional(),
  body: z.string().trim().min(3).max(1000),
});

export async function GET() {
  const auth = await requireRole('PARENT');
  if (!auth.ok) return auth.response;
  try {
    const notes = await rows(db.sql.public.HomeObservation.select('id', 'parentUserId', 'learnerId', 'assignmentId', 'body', 'createdAt').where(({ parentUserId }, { eq }) => eq(parentUserId, auth.userId)).build());
    return NextResponse.json({ observations: notes.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime()) });
  } catch {
    return NextResponse.json({ error: 'Unable to load home notes.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const auth = await requireRole('PARENT');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Add a short note about home practice.' }, { status: 400 });
  if (!(await ensureLearnerLink('PARENT', auth.userId, parsed.data.learnerId))) return NextResponse.json({ error: 'That learner is not linked to your account.' }, { status: 403 });
  try {
    await execute(db.sql.public.HomeObservation.insert([{
      id: randomUUID(),
      parentUserId: auth.userId,
      learnerId: parsed.data.learnerId,
      assignmentId: parsed.data.assignmentId ?? null,
      body: parsed.data.body,
    }]).build());
    return NextResponse.json({ saved: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to save the home note.' }, { status: 503 });
  }
}
