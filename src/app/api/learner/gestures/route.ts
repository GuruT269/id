import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { requireLearner } from '@/lib/require-learner';
import { execute, rows } from '@/lib/server/roles';
import { grantedConsent } from '@/lib/server/records';

const schema = z.object({
  gesture: z.string().trim().min(2).max(40),
  confidence: z.number().min(0).max(1).optional(),
  source: z.enum(['automated', 'manual', 'observer']),
  approximate: z.boolean().default(true),
  sessionId: z.string().uuid().optional(),
});

export async function GET() {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;
  try {
    const events = await rows(db.sql.public.GestureEvent.select('id', 'learnerId', 'sessionId', 'gesture', 'confidence', 'source', 'approximate', 'createdAt').where(({ learnerId }, { eq }) => eq(learnerId, auth.learnerId)).build());
    return NextResponse.json({ events: events.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime()).slice(0, 30) });
  } catch {
    return NextResponse.json({ error: 'Unable to load gesture events.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Gesture event was not valid.' }, { status: 400 });
  if (parsed.data.source === 'automated' && !(await grantedConsent(auth.learnerId, 'camera_processing'))) {
    return NextResponse.json({ error: 'Camera gestures stay off until a parent grants camera consent.' }, { status: 403 });
  }
  try {
    const id = randomUUID();
    await execute(db.sql.public.GestureEvent.insert([{
      id,
      learnerId: auth.learnerId,
      sessionId: parsed.data.sessionId ?? null,
      gesture: parsed.data.gesture,
      confidence: parsed.data.confidence ?? null,
      source: parsed.data.source,
      approximate: parsed.data.source === 'automated' ? true : parsed.data.approximate,
    }]).build());
    return NextResponse.json({ id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to save the gesture event.' }, { status: 503 });
  }
}
