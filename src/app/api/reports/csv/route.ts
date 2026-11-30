import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { ensureLearnerLink, requireRole, rows } from '@/lib/server/roles';
import { verifySession } from '@/lib/session';

function escape(value: unknown) { return `"${String(value ?? '').replaceAll('"', '""')}"`; }

export async function GET(request: Request) {
  const session = await verifySession();
  if (!session || !['TEACHER', 'PARENT'].includes(session.role)) return NextResponse.json({ error: 'Sign in as a teacher or parent.' }, { status: 401 });
  const auth = await requireRole(session.role as 'TEACHER' | 'PARENT');
  if (!auth.ok) return auth.response;
  const learnerId = new URL(request.url).searchParams.get('learnerId');
  if (!learnerId || !(await ensureLearnerLink(session.role as 'TEACHER' | 'PARENT', session.userId, learnerId))) return NextResponse.json({ error: 'That learner is not linked to your account.' }, { status: 403 });
  try {
    const learner = (await rows(db.sql.public.LearnerProfile.select('id', 'userId', 'displayName', 'preferredTheme', 'accessibilityConfig').build())).find((item) => item.id === learnerId);
    if (!learner) return NextResponse.json({ error: 'Learner not found.' }, { status: 404 });
    const sessions = (await rows(db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'totalItems', 'attempts', 'correctItems', 'score', 'assistanceLevel', 'durationSeconds', 'starsEarned', 'completed', 'completedAt', 'startedAt', 'createdAt', 'metadata').where(({ learnerId: column }, { eq }) => eq(column, learnerId)).build())).sort((a, b) => new Date(String(a.createdAt)).getTime() - new Date(String(b.createdAt)).getTime());
    const lines: unknown[][] = [['Activity', 'Category', 'Objective', 'Started at', 'Completed', 'Correct responses', 'Total items', 'Attempts', 'Assistance level', 'Duration seconds']];
    for (const item of sessions) {
      const metadata = (typeof item.metadata === 'string' ? JSON.parse(item.metadata) : item.metadata ?? {}) as Record<string, unknown>;
      lines.push([item.activityKey, item.category, metadata.objective ?? '', item.createdAt, item.completed, item.correctItems, item.totalItems, item.attempts, item.assistanceLevel, item.durationSeconds]);
    }
    const csv = lines.map((line) => line.map(escape).join(',')).join('\r\n');
    return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="samanvaya-${learnerId}-progress.csv"`, 'Cache-Control': 'no-store' } });
  } catch { return NextResponse.json({ error: 'Could not prepare the progress export.' }, { status: 503 }); }
}
