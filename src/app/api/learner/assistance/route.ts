import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { requireLearner } from '@/lib/require-learner';
import { execute } from '@/lib/server/roles';
import { assistanceCategories } from '@/lib/platform/curriculum';

const schema = z.object({
  sessionId: z.string().uuid().optional(),
  category: z.enum(assistanceCategories),
  source: z.enum(['learner', 'observer', 'automated']).default('learner'),
  note: z.string().trim().max(280).optional(),
});

export async function POST(request: Request) {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Choose an assistance category.' }, { status: 400 });
  try {
    await execute(db.sql.public.AssistanceEvent.insert([{
      id: randomUUID(),
      learnerId: auth.learnerId,
      sessionId: parsed.data.sessionId ?? null,
      category: parsed.data.category,
      source: parsed.data.source,
      note: parsed.data.note ?? null,
    }]).build());
    return NextResponse.json({ saved: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to save assistance.' }, { status: 503 });
  }
}
