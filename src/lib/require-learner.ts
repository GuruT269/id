import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { verifySession } from '@/lib/session';

const learnerProfileSchema = z.object({
  id: z.string(),
  userId: z.string(),
  displayName: z.string(),
  preferredTheme: z.string(),
  accessibilityConfig: z.any().nullable(),
  dateOfBirth: z.any().optional(),
});

/**
 * Verify that the current session belongs to an active LEARNER user.
 * Returns the learner profile data or a NextResponse error.
 */
export async function requireLearner(): Promise<
  | { success: true; userId: string; learnerId: string; profile: z.infer<typeof learnerProfileSchema> }
  | { success: false; response: NextResponse }
> {
  const session = await verifySession();

  if (!session) {
    return {
      success: false,
      response: NextResponse.json({ error: 'Not authenticated.' }, { status: 401 }),
    };
  }

  if (session.role !== 'LEARNER') {
    return {
      success: false,
      response: NextResponse.json({ error: 'Access restricted to learners.' }, { status: 403 }),
    };
  }

  try {
    const runtime = await db.connect();

    try {
      const plan = db.sql.public.LearnerProfile.select('id', 'userId', 'displayName', 'preferredTheme', 'accessibilityConfig', 'dateOfBirth')
        .where(({ userId }, { eq }) => eq(userId, session.userId))
        .build();

      const profiles: unknown[] = [];
      for await (const profile of runtime.query(plan)) {
        profiles.push(profile);
      }

      const parsed = learnerProfileSchema.safeParse(profiles[0]);

      if (!parsed.success) {
        return {
          success: false,
          response: NextResponse.json({ error: 'Learner profile not found.' }, { status: 404 }),
        };
      }

      return {
        success: true,
        userId: session.userId,
        learnerId: parsed.data.id,
        profile: parsed.data,
      };
    } finally {
      // Keep the process-wide client open for subsequent requests.
    }
  } catch (error) {
    console.error('Learner verification error:', error);
    return {
      success: false,
      response: NextResponse.json({ error: 'Unable to verify learner.' }, { status: 500 }),
    };
  }
}
