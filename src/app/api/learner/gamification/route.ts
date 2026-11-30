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
      const complete = sessions.filter((item) => item.completed === true);
      const days = Array.from(new Set(complete.map((item) => new Date(String(item.completedAt ?? item.createdAt)).toISOString().slice(0, 10)))).sort();
      let run = 0; let longest = 0; let previous = 0;
      for (const day of days) {
        const current = new Date(`${day}T00:00:00Z`).getTime();
        run = previous && current - previous === 86400000 ? run + 1 : 1;
        longest = Math.max(longest, run); previous = current;
      }
      const lastDay = days.at(-1);
      const today = new Date().toISOString().slice(0, 10);
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      return NextResponse.json({
        totalStars: complete.reduce((sum, item) => sum + Number(item.starsEarned ?? 0), 0),
        activitiesCompleted: complete.length,
        currentStreak: lastDay === today || lastDay === yesterday ? run : 0,
        longestStreak: longest,
        badges: complete.length >= 10 ? ['Ten learning activities'] : complete.length ? ['First learning activity'] : [],
        unlockedCharacters: [],
        lastActivityAt: lastDay ?? null,
      });
    } finally {
        // Do not close the shared client; it serves later requests.
      }
  } catch (error) {
    console.error('Learner gamification read error:', error);
    return NextResponse.json({ error: 'Unable to load rewards.' }, { status: 503 });
  }
}
