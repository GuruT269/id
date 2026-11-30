import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { requireLearner } from '@/lib/require-learner';

export async function GET() {
  const auth = await requireLearner();
  if (!auth.success) return auth.response;
  try {
    const runtime = await db.connect();
    try {
      const plan = db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'totalItems', 'attempts', 'correctItems', 'score', 'assistanceLevel', 'durationSeconds', 'starsEarned', 'completed', 'completedAt', 'startedAt', 'createdAt', 'metadata').where(({ learnerId }, { eq }) => eq(learnerId, auth.learnerId)).build();
      const sessions: Record<string, unknown>[] = [];
      for await (const row of runtime.query(plan)) sessions.push(row as Record<string, unknown>);
      sessions.sort((a, b) => new Date(String(a.createdAt)).getTime() - new Date(String(b.createdAt)).getTime());
      const categories = new Map<string, { sessions: number; completed: number; correct: number; items: number }>();
      for (const item of sessions) {
        const key = String(item.category);
        const bucket = categories.get(key) ?? { sessions: 0, completed: 0, correct: 0, items: 0 };
        bucket.sessions++;
        if (item.completed === true) bucket.completed++;
        bucket.correct += Number(item.correctItems ?? 0);
        bucket.items += Number(item.totalItems ?? 0);
        categories.set(key, bucket);
      }
      const totalResponses = sessions.reduce((sum, item) => sum + Number(item.totalItems ?? 0), 0);
      const correctResponses = sessions.reduce((sum, item) => sum + Number(item.correctItems ?? 0), 0);
      return NextResponse.json({
        sessions,
        summary: {
          practiced: sessions.length,
          completed: sessions.filter((item) => item.completed === true).length,
          objectives: new Set(sessions.map((item) => String(item.category))).size,
          accuracy: totalResponses > 0 ? correctResponses / totalResponses : null,
        },
        categories: Array.from(categories, ([category, value]) => ({ category, ...value, accuracy: value.items > 0 ? value.correct / value.items : null })),
      });
    } finally {
        // Do not close the shared client; it serves later requests.
      }
  } catch { return NextResponse.json({ error: 'Unable to load progress.' }, { status: 503 }); }
}
