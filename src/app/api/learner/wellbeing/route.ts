import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { requireLearner } from '@/lib/require-learner';
import { execute, rows } from '@/lib/server/roles';
import { readAccessibilityConfig } from '@/lib/experience';
import { writeSync } from '@/lib/server/records';

const schema = z.object({
  activityType: z.enum(['flower', 'clouds', 'waves', 'circle', 'seated-reach', 'seated-twist', 'shoulder-roll', 'stand-sway', 'stand-reach', 'mindful-pause']),
  durationSeconds: z.number().int().min(0).max(900).optional(),
  completed: z.boolean().default(false),
  stoppedEarly: z.boolean().default(false),
  notes: z.string().trim().max(280).optional(),
});

export async function GET() {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;
  try {
    const sessions = await rows(db.sql.public.MindBodySession.select('id', 'learnerId', 'activityType', 'durationSeconds', 'completedAt', 'notes', 'createdAt').where(({ learnerId }, { eq }) => eq(learnerId, auth.learnerId)).build());
    const config = readAccessibilityConfig(auth.profile.accessibilityConfig);
    const wellbeing = config.wellbeing && typeof config.wellbeing === 'object' ? config.wellbeing as Record<string, unknown> : {};
    return NextResponse.json({
      enabled: wellbeing.enabled !== false,
      posture: wellbeing.posture === 'standing' ? 'standing' : 'seated',
      durationSeconds: typeof wellbeing.durationSeconds === 'number' ? wellbeing.durationSeconds : 60,
      sessions: sessions.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime()).slice(0, 20),
    });
  } catch {
    return NextResponse.json({ error: 'Unable to load wellbeing participation.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Choose a wellbeing activity to record.' }, { status: 400 });
  const config = readAccessibilityConfig(auth.profile.accessibilityConfig);
  const wellbeing = config.wellbeing && typeof config.wellbeing === 'object' ? config.wellbeing as Record<string, unknown> : {};
  if (wellbeing.enabled === false) return NextResponse.json({ error: 'Your teacher has turned wellbeing activities off for now.' }, { status: 403 });
  try {
    const id = randomUUID();
    await execute(db.sql.public.MindBodySession.insert([{
      id,
      learnerId: auth.learnerId,
      activityType: parsed.data.activityType,
      durationSeconds: parsed.data.durationSeconds ?? null,
      completedAt: parsed.data.completed ? new Date() : null,
      notes: parsed.data.stoppedEarly ? 'Stopped early by choice.' : (parsed.data.notes ?? null),
    }]).build());
    await writeSync({ learnerId: auth.learnerId, kind: 'wellbeing.participation', payload: { id, activityType: parsed.data.activityType, voluntary: true } });
    return NextResponse.json({ id, recorded: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to save participation.' }, { status: 503 });
  }
}
