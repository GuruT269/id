import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { requireLearner } from '@/lib/require-learner';
import { resolvePreferences } from '@/lib/experience';

const schema = z.object({
  activityType: z.enum(['breathing', 'yoga', 'rest']),
  durationSeconds: z.number().int().min(10).max(900),
  posture: z.enum(['seated', 'standing']).optional(),
  notes: z.string().trim().max(400).optional(),
});

export async function GET() {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;
  try {
    const runtime = await db.connect();
    const sessions: Record<string, unknown>[] = [];
    const plan = db.sql.public.MindBodySession.select('id', 'learnerId', 'activityType', 'durationSeconds', 'completedAt', 'notes', 'createdAt').where(({ learnerId }, { eq }) => eq(learnerId, auth.learnerId)).build();
    for await (const row of runtime.query(plan)) sessions.push(row as Record<string, unknown>);
    sessions.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime());
    return NextResponse.json({
      enabled: resolvePreferences(auth.profile.accessibilityConfig).wellbeingEnabled,
      sessions: sessions.slice(0, 20),
      notice: 'Participation is voluntary. These records are not a therapy log.',
    });
  } catch {
    return NextResponse.json({ error: 'Unable to load wellbeing records.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;
  if (!resolvePreferences(auth.profile.accessibilityConfig).wellbeingEnabled) {
    return NextResponse.json({ error: 'Wellbeing activities are turned off for this learner.' }, { status: 403 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Choose a short optional activity.' }, { status: 400 });
  try {
    const note = [parsed.data.posture ? `Posture: ${parsed.data.posture}` : '', parsed.data.notes ?? ''].filter(Boolean).join(' · ');
    await db.transaction(async (tx) => tx.execute(tx.sql.public.MindBodySession.insert([{
      id: randomUUID(),
      learnerId: auth.learnerId,
      activityType: parsed.data.activityType,
      durationSeconds: parsed.data.durationSeconds,
      completedAt: new Date(),
      notes: note || 'Voluntary participation.',
    }]).build()));
    return NextResponse.json({ saved: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to save this wellbeing note.' }, { status: 503 });
  }
}
