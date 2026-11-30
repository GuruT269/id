import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { linkedLearners, requireRole, rows } from '@/lib/server/roles';

export async function GET() {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  try {
    const learners = await linkedLearners('TEACHER', auth.userId);
    const ids = new Set(learners.map((learner) => learner.id));
    const events = (await rows(db.sql.public.GestureEvent.select('id', 'learnerId', 'sessionId', 'gesture', 'confidence', 'source', 'approximate', 'createdAt').build()))
      .filter((item) => ids.has(String(item.learnerId)))
      .sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime())
      .slice(0, 60);
    const assistance = (await rows(db.sql.public.AssistanceEvent.select('id', 'learnerId', 'sessionId', 'category', 'note', 'source', 'createdAt').build()))
      .filter((item) => ids.has(String(item.learnerId)) && item.source === 'observer');
    return NextResponse.json({
      events,
      observerAssistance: assistance,
      note: 'Automated camera events are approximate and separate from observer-reported physical assistance.',
    });
  } catch {
    return NextResponse.json({ error: 'Unable to load gesture events.' }, { status: 503 });
  }
}
