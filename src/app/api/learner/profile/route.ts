import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { requireLearner } from '@/lib/require-learner';
import { readAccessibilityConfig, resolveAgeBand, resolvePreferences } from '@/lib/experience';
import { z } from 'zod';

const profileUpdateSchema = z.object({
  preferredTheme: z.string().min(2).max(40).optional(),
  displayName: z.string().trim().min(2).max(80).optional(),
  accessibilityConfig: z.record(z.string(), z.unknown()).optional(),
}).strict();

export async function GET() {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;

  try {
    const runtime = await db.connect();

    try {
      // Get gamification record
      const gamPlan = db.sql.public.GamificationRecord.select('id', 'learnerId', 'totalStars', 'activitiesCompleted', 'currentStreak', 'longestStreak', 'badges', 'unlockedCharacters', 'lastActivityAt', 'createdAt', 'updatedAt')
        .where(({ learnerId }, { eq }) => eq(learnerId, auth.learnerId))
        .build();

      let gamification: Record<string, unknown> | null = null;
      for await (const row of runtime.query(gamPlan)) {
        gamification = row as Record<string, unknown>;
      }

      // Get recent sessions count
      const sessionPlan = db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'totalItems', 'attempts', 'correctItems', 'score', 'assistanceLevel', 'durationSeconds', 'starsEarned', 'completed', 'completedAt', 'startedAt', 'createdAt', 'metadata')
        .where(({ learnerId }, { eq }) => eq(learnerId, auth.learnerId))
        .build();

      let totalSessions = 0;
      let completedSessions = 0;
      for await (const row of runtime.query(sessionPlan)) {
        totalSessions++;
        const session = row as Record<string, unknown>;
        if (session.completed) completedSessions++;
      }

      return NextResponse.json({
        profile: {
          id: auth.profile.id,
          displayName: auth.profile.displayName,
          preferredTheme: auth.profile.preferredTheme,
          accessibilityConfig: auth.profile.accessibilityConfig,
          experience: resolveAgeBand(auth.profile.accessibilityConfig, auth.profile.dateOfBirth),
          preferences: resolvePreferences(auth.profile.accessibilityConfig),
        },
        gamification: gamification
          ? {
              totalStars: gamification.totalStars ?? 0,
              activitiesCompleted: gamification.activitiesCompleted ?? 0,
              currentStreak: gamification.currentStreak ?? 0,
              longestStreak: gamification.longestStreak ?? 0,
              badges: gamification.badges ?? [],
              lastActivityAt: gamification.lastActivityAt,
            }
          : {
              totalStars: 0,
              activitiesCompleted: 0,
              currentStreak: 0,
              longestStreak: 0,
              badges: [],
              lastActivityAt: null,
            },
        stats: {
          totalSessions,
          completedSessions,
        },
      });
    } finally {
      // Keep the process-wide client open for subsequent requests.
    }
  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json({ error: 'Unable to load profile.' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;

  try {
    const parsed = profileUpdateSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Profile settings were not valid.' }, { status: 400 });
    const { preferredTheme, accessibilityConfig, displayName } = parsed.data;

    const runtime = await db.connect();

    try {
      const updates: Record<string, unknown> = {};
      if (preferredTheme !== undefined) updates.preferredTheme = preferredTheme;
      if (accessibilityConfig !== undefined) {
        const previous = readAccessibilityConfig(auth.profile.accessibilityConfig);
        updates.accessibilityConfig = JSON.stringify({ ...previous, ...accessibilityConfig });
      }
      if (displayName !== undefined) updates.displayName = displayName;

      if (Object.keys(updates).length > 0) {
        const plan = db.sql.public.LearnerProfile.update(updates)
          .where(({ id }, { eq }) => eq(id, auth.learnerId))
          .build();

        await runtime.execute(plan);
      }

      return NextResponse.json({ success: true, message: 'Profile updated.' });
    } finally {
      // Keep the process-wide client open for subsequent requests.
    }
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: 'Unable to update profile.' }, { status: 500 });
  }
}
