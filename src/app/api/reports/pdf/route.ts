import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { db } from '@/prisma/db';
import { ensureLearnerLink, requireRole, rows } from '@/lib/server/roles';
import { verifySession } from '@/lib/session';
import { simplePdf } from '@/lib/reports/pdf';
import { safePlatform } from '@/lib/server/platform';

export async function GET(request: Request) {
  const session = await verifySession();
  if (!session || !['TEACHER', 'PARENT'].includes(session.role)) return NextResponse.json({ error: 'Sign in as a teacher or parent.' }, { status: 401 });
  const role = session.role as 'TEACHER' | 'PARENT';
  const auth = await requireRole(role);
  if (!auth.ok) return auth.response;
  const learnerId = new URL(request.url).searchParams.get('learnerId');
  if (!learnerId || !(await ensureLearnerLink(role, session.userId, learnerId))) return NextResponse.json({ error: 'That learner is not linked to your account.' }, { status: 403 });
  try {
    const learner = (await rows(db.sql.public.LearnerProfile.select('id', 'displayName').build())).find((item) => item.id === learnerId);
    if (!learner) return NextResponse.json({ error: 'Learner not found.' }, { status: 404 });
    const sessions = await rows(db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'completed', 'correctItems', 'totalItems', 'assistanceLevel', 'createdAt').where(({ learnerId: column }, { eq }) => eq(column, learnerId)).build());
    const visible = role === 'PARENT' ? sessions.filter((item) => item.completed === true) : sessions;
    const lines = [
      `Learner: ${String(learner.displayName)}`,
      'Saved practice. Time is not treated as ability. No ranking.',
      ...visible.slice(0, 30).map((item) => `${String(item.activityKey)} | ${item.completed ? 'completed' : 'in progress'} | correct ${String(item.correctItems)}/${String(item.totalItems)} | support ${String(item.assistanceLevel)}`),
    ];
    if (!visible.length) lines.push('No saved sessions to include yet.');
    await safePlatform(async () => {
      const runtime = await db.connect();
      await runtime.execute(db.sql.public.ReportRecord.insert([{
        id: randomUUID(), learnerId, requestedByUserId: session.userId, format: 'pdf', title: 'Practice summary', status: 'READY',
      }]).build());
    });
    const pdf = simplePdf('SAMANVAYA practice summary', lines);
    return new Response(Buffer.from(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="samanvaya-${learnerId}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Could not prepare the PDF.' }, { status: 503 });
  }
}
