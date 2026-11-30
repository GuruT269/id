import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { ensureLearnerLink, getProfileId, requireRole, rows } from '@/lib/server/roles';

const schema = z.object({
  learnerId: z.string().uuid(),
  body: z.string().trim().min(2).max(800),
  assignmentId: z.string().uuid().optional(),
});

export async function GET() {
  const auth = await requireRole('PARENT');
  if (!auth.ok) return auth.response;
  try {
    const parentId = await getProfileId('PARENT', auth.userId);
    const notes = await rows(db.sql.public.HomeObservation.select('id', 'parentId', 'learnerId', 'assignmentId', 'body', 'createdAt').where(({ parentId: column }, { eq }) => eq(column, parentId ?? '')).build());
    return NextResponse.json({ notes });
  } catch {
    return NextResponse.json({ notes: [], warning: 'Home notes need the latest migration.' });
  }
}

export async function POST(request: Request) {
  const auth = await requireRole('PARENT');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Write a short observation.' }, { status: 400 });
  if (!(await ensureLearnerLink('PARENT', auth.userId, parsed.data.learnerId))) return NextResponse.json({ error: 'That learner is not linked to your account.' }, { status: 403 });
  try {
    const parentId = await getProfileId('PARENT', auth.userId);
    if (!parentId) return NextResponse.json({ error: 'Parent profile was not found.' }, { status: 404 });
    await db.transaction(async (tx) => tx.execute(tx.sql.public.HomeObservation.insert([{
      id: randomUUID(), parentId, learnerId: parsed.data.learnerId, assignmentId: parsed.data.assignmentId ?? null, body: parsed.data.body,
    }]).build()));
    return NextResponse.json({ saved: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to save the home note.' }, { status: 503 });
  }
}
