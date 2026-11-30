import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { db } from '@/prisma/db';
import { requireLearner } from '@/lib/require-learner';
import { z } from 'zod';

const createSessionSchema = z.object({
  activityKey: z.string().min(2).max(80), category: z.string().min(2).max(100),
  totalItems: z.number().int().min(0).max(100), activityVersion: z.string().max(32).optional(),
  objective: z.string().trim().min(3).max(240).optional(), difficulty: z.number().int().min(1).max(10).optional(),
});

export async function GET() {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;

  try {
    const runtime = await db.connect();

    try {
      const plan = db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'totalItems', 'attempts', 'correctItems', 'score', 'assistanceLevel', 'durationSeconds', 'starsEarned', 'completed', 'completedAt', 'startedAt', 'createdAt', 'metadata')
        .where(({ learnerId }, { eq }) => eq(learnerId, auth.learnerId))
        .build();

      const sessions: Record<string, unknown>[] = [];
      for await (const row of runtime.query(plan)) {
        sessions.push(row);
      }

      // Sort by createdAt descending and limit to 20
      sessions.sort((a: Record<string, unknown>, b: Record<string, unknown>) =>
        new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime()
      );

      return NextResponse.json({ sessions: sessions.slice(0, 20) });
    } finally {
      // Keep the process-wide client open for subsequent requests.
    }
  } catch (error) {
    console.error('Sessions fetch error:', error);
    return NextResponse.json({ error: 'Unable to load sessions.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;

  try {
    const parsed = createSessionSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Activity key and category are required.' }, { status: 400 });
    }
    const { activityKey, category, totalItems, activityVersion, objective, difficulty } = parsed.data;

    const sessionId = randomUUID();

    await db.transaction(async (tx) => {
      await tx.execute(
        tx.sql.public.LearningSession.insert([
          {
            id: sessionId,
            learnerId: auth.learnerId,
            activityKey,
            category,
            totalItems,
            metadata: JSON.stringify({ activityVersion: activityVersion || '1.0', objective: objective || '', difficulty: difficulty || 1, hints: 0, incorrectResponses: 0 }),
          },
        ]).build()
      );
    });

    return NextResponse.json({ id: sessionId }, { status: 201 });
  } catch (error) {
    console.error('Session create error:', error);
    return NextResponse.json({ error: 'Unable to create session.' }, { status: 500 });
  }
}
