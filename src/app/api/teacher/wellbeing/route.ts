import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { ensureLearnerLink, linkedLearners, requireRole, rows } from '@/lib/server/roles';
import { readAccessibilityConfig } from '@/lib/experience';

export async function GET() {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  try {
    const learners = await linkedLearners('TEACHER', auth.userId);
    const ids = new Set(learners.map((learner) => learner.id));
    const sessions = (await rows(db.sql.public.MindBodySession.select('id', 'learnerId', 'activityType', 'durationSeconds', 'completedAt', 'notes', 'createdAt').build()))
      .filter((item) => ids.has(String(item.learnerId)));
    const profiles = await rows(db.sql.public.LearnerProfile.select('id', 'userId', 'displayName', 'preferredTheme', 'accessibilityConfig').build());
    return NextResponse.json({
      learners: learners.map((learner) => {
        const profile = profiles.find((item) => item.id === learner.id);
        const config = readAccessibilityConfig(profile?.accessibilityConfig);
        const wellbeing = config.wellbeing && typeof config.wellbeing === 'object' ? config.wellbeing as Record<string, unknown> : {};
        return {
          ...learner,
          enabled: wellbeing.enabled !== false,
          posture: wellbeing.posture === 'standing' ? 'standing' : 'seated',
          durationSeconds: typeof wellbeing.durationSeconds === 'number' ? wellbeing.durationSeconds : 60,
          sessions: sessions.filter((item) => item.learnerId === learner.id).length,
        };
      }),
      sessions: sessions.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime()).slice(0, 40),
    });
  } catch {
    return NextResponse.json({ error: 'Unable to load wellbeing records.' }, { status: 503 });
  }
}

const schema = z.object({
  learnerId: z.string().uuid(),
  enabled: z.boolean(),
  posture: z.enum(['seated', 'standing']),
  durationSeconds: z.number().int().min(20).max(300),
});

export async function PATCH(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Choose duration and seated or standing.' }, { status: 400 });
  if (!(await ensureLearnerLink('TEACHER', auth.userId, parsed.data.learnerId))) return NextResponse.json({ error: 'That learner is not assigned to your account.' }, { status: 403 });
  const learner = (await rows(db.sql.public.LearnerProfile.select('id', 'accessibilityConfig').where(({ id }, { eq }) => eq(id, parsed.data.learnerId)).build()))[0];
  if (!learner) return NextResponse.json({ error: 'Learner profile was not found.' }, { status: 404 });
  const current = readAccessibilityConfig(learner.accessibilityConfig);
  const accessibilityConfig = { ...current, wellbeing: { enabled: parsed.data.enabled, posture: parsed.data.posture, durationSeconds: parsed.data.durationSeconds } };
  const runtime = await db.connect();
  await runtime.execute(db.sql.public.LearnerProfile.update({ accessibilityConfig: JSON.stringify(accessibilityConfig) }).where(({ id }, { eq }) => eq(id, parsed.data.learnerId)).build());
  return NextResponse.json({ saved: true });
}
