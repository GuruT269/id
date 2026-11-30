import { db } from '@/prisma/db';
import { ensureLearnerLink, requireRole, rows } from '@/lib/server/roles';
import { verifySession } from '@/lib/session';
import { buildTextPdf } from '@/lib/platform/pdf';

export async function GET(request: Request) {
  const session = await verifySession();
  if (!session || !['TEACHER', 'PARENT'].includes(session.role)) return Response.json({ error: 'Sign in as a teacher or parent.' }, { status: 401 });
  const auth = await requireRole(session.role as 'TEACHER' | 'PARENT');
  if (!auth.ok) return auth.response;
  const learnerId = new URL(request.url).searchParams.get('learnerId');
  if (!learnerId || !(await ensureLearnerLink(session.role as 'TEACHER' | 'PARENT', session.userId, learnerId))) {
    return Response.json({ error: 'That learner is not linked to your account.' }, { status: 403 });
  }
  try {
    const learner = (await rows(db.sql.public.LearnerProfile.select('id', 'userId', 'displayName', 'preferredTheme', 'accessibilityConfig').build())).find((item) => item.id === learnerId);
    if (!learner) return Response.json({ error: 'Learner not found.' }, { status: 404 });
    const sessions = (await rows(db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'totalItems', 'attempts', 'correctItems', 'score', 'assistanceLevel', 'durationSeconds', 'starsEarned', 'completed', 'completedAt', 'startedAt', 'createdAt', 'metadata').where(({ learnerId: column }, { eq }) => eq(column, learnerId)).build()))
      .sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime())
      .slice(0, 18);
    const lines = [
      `Learner: ${String(learner.displayName)}`,
      'Participation report. Time and scores are context, not ability.',
      '',
      ...sessions.map((item) => `${item.completed ? 'Completed' : 'Practiced'} ${String(item.activityKey)} | support ${String(item.assistanceLevel)} | ${String(item.correctItems)}/${String(item.totalItems)}`),
    ];
    if (session.role === 'PARENT') lines.splice(2, 0, 'Parent copy includes linked, shareable records only.');
    const pdf = buildTextPdf('SAMANVAYA participation report', lines);
    return new Response(Buffer.from(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="samanvaya-${learnerId}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return Response.json({ error: 'Could not prepare the PDF report.' }, { status: 503 });
  }
}
