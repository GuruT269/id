import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { agentIds, aiConfigStatus, runAgent } from '@/lib/platform/agents';
import { ensureLearnerLink, requireRole, rows } from '@/lib/server/roles';
import { consentRows, writeAudit } from '@/lib/server/records';
import { consentIsGranted } from '@/lib/platform/consent';
import { retrieveContent, retrieveSupport, storeInsight } from '@/lib/server/rag';
import { verifySession } from '@/lib/session';

const schema = z.object({
  agent: z.enum(agentIds),
  question: z.string().trim().min(3).max(1200),
  learnerId: z.string().uuid().optional(),
});

export async function GET() {
  const session = await verifySession();
  if (!session) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  return NextResponse.json({ agents: agentIds, config: { ...aiConfigStatus(), keyPresent: undefined } });
}

export async function POST(request: Request) {
  const session = await verifySession();
  if (!session || !['LEARNER', 'TEACHER', 'PARENT'].includes(session.role)) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  const auth = await requireRole(session.role as 'LEARNER' | 'TEACHER' | 'PARENT');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Choose an agent and a short question.' }, { status: 400 });
  const { agent, question, learnerId } = parsed.data;
  if (learnerId && session.role !== 'LEARNER' && !(await ensureLearnerLink(session.role as 'TEACHER' | 'PARENT', session.userId, learnerId))) {
    return NextResponse.json({ error: 'That learner is not linked to your account.' }, { status: 403 });
  }
  try {
    let evidence: Array<{ id: string; title: string; content: string }> = [];
    let aiConsent = false;
    if (learnerId) {
      const records = await consentRows(learnerId);
      aiConsent = consentIsGranted(records, 'ai_progress_analysis');
      const sessionRows = await rows(db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'category', 'totalItems', 'attempts', 'correctItems', 'score', 'assistanceLevel', 'durationSeconds', 'starsEarned', 'completed', 'completedAt', 'startedAt', 'createdAt', 'metadata').where(({ learnerId: column }, { eq }) => eq(column, learnerId)).build());
      evidence = sessionRows
        .sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime())
        .slice(0, 8)
        .map((item) => ({
          id: String(item.id),
          title: `${String(item.activityKey)} session`,
          content: `Observed record: activity ${String(item.activityKey)}; category ${String(item.category)}; completed ${String(item.completed)}; correct responses ${String(item.correctItems)} of ${String(item.totalItems)}; assistance level ${String(item.assistanceLevel)}; attempts ${String(item.attempts)}.`,
        }));
    }
    const sources = agent === 'content-retrieval' || agent === 'teacher-copilot' || agent === 'accessibility-adaptation'
      ? (session.role === 'LEARNER' ? await retrieveContent(question) : await retrieveSupport(question, session.role === 'PARENT' ? 'PARENT' : 'TEACHER')).map(({ id, title, source, content }) => ({ id, title, source, content }))
      : [];
    const result = await runAgent({
      agent,
      role: session.role as 'LEARNER' | 'TEACHER' | 'PARENT',
      question,
      learnerId,
      evidence,
      aiConsent,
      featureEnabled: process.env.AI_LEARNER_INSIGHTS_ENABLED === 'true',
      sources,
    });
    const visible = session.role === 'PARENT' && result.summary.startsWith('Your question is saved')
      ? result
      : result;
    const insightId = await storeInsight({
      learnerId: learnerId ?? null,
      requestedByUserId: session.userId,
      agent,
      pipeline: agent,
      model: result.model,
      response: visible,
      evidenceRefs: result.evidenceRefs,
    });
    await writeAudit({ actorId: session.userId, action: 'ai.agent.run', entityType: 'AiInsight', entityId: insightId, detail: { agent, provider: result.provider, liveInference: result.liveInference } });
    if (session.role === 'PARENT') {
      return NextResponse.json({
        summary: 'Your question was sent to the teaching team. Unapproved AI output stays hidden.',
        reviewStatus: 'PENDING_TEACHER_REVIEW',
        insightId,
        liveInference: result.liveInference,
        provider: result.provider,
        warnings: result.warnings,
      });
    }
    return NextResponse.json({ ...result, insightId, reviewStatus: 'DRAFT' });
  } catch (error) {
    console.error('Agent error:', error);
    return NextResponse.json({ error: 'The assistant could not complete that request.' }, { status: 503 });
  }
}
