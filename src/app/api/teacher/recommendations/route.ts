import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/prisma/db';
import { ensureLearnerLink, requireRole, rows } from '@/lib/server/roles';
import { decisionValues, localRecommendation, type SessionEvidence } from '@/lib/ai/orchestrator';
import { notifyUser, safePlatform, writeAudit } from '@/lib/server/platform';
import { storeInsight } from '@/lib/server/rag';

export async function POST(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const parsed = z.object({
    learnerId: z.string().uuid(),
    decision: z.enum(decisionValues).optional(),
    insightId: z.string().uuid().optional(),
    note: z.string().trim().max(800).optional(),
    alternativeActivityKey: z.string().max(80).optional(),
  }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Recommendation details were not valid.' }, { status: 400 });
  if (!(await ensureLearnerLink('TEACHER', auth.userId, parsed.data.learnerId))) {
    return NextResponse.json({ error: 'That learner is not assigned to your account.' }, { status: 403 });
  }
  try {
    if (parsed.data.decision && parsed.data.insightId) {
      const insight = (await rows(db.sql.public.AiInsight.select('id', 'learnerId', 'status').build())).find((item) => item.id === parsed.data.insightId && item.learnerId === parsed.data.learnerId);
      if (!insight) return NextResponse.json({ error: 'Draft was not found.' }, { status: 404 });
      const status = parsed.data.decision === 'REQUEST_ANOTHER' ? 'DRAFT' : parsed.data.decision;
      await db.transaction(async (tx) => {
        await tx.execute(tx.sql.public.RecommendationDecision.insert([{
          id: randomUUID(), insightId: parsed.data.insightId!, teacherUserId: auth.userId, decision: parsed.data.decision!, note: parsed.data.note ?? null,
        }]).build());
        await tx.execute(tx.sql.public.AiInsight.update({ status, reviewedByUserId: auth.userId, reviewedAt: new Date() }).where(({ id }, { eq }) => eq(id, parsed.data.insightId!)).build());
      });
      await safePlatform(() => writeAudit({ actorUserId: auth.userId, action: 'recommendation.decision', entityType: 'AiInsight', entityId: parsed.data.insightId, metadata: { decision: parsed.data.decision } }));
      return NextResponse.json({ recorded: true, status });
    }

    const sessionRows = await rows(db.sql.public.LearningSession.select('id', 'learnerId', 'activityKey', 'totalItems', 'attempts', 'correctItems', 'assistanceLevel', 'metadata', 'createdAt').where(({ learnerId }, { eq }) => eq(learnerId, parsed.data.learnerId)).build());
    sessionRows.sort((a, b) => new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime());
    const evidence: SessionEvidence[] = sessionRows.slice(0, 5).map((row) => {
      const meta = (typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata ?? {}) as Record<string, unknown>;
      return {
        id: String(row.id),
        activityKey: String(row.activityKey),
        correct: Number(row.correctItems ?? 0),
        total: Number(row.totalItems ?? 1),
        attempts: Number(row.attempts ?? 0),
        assistanceLevel: Number(row.assistanceLevel ?? 1),
        hints: Number(meta.hints ?? 0),
      };
    });
    const draft = localRecommendation(evidence);
    if (parsed.data.alternativeActivityKey) draft.nextActivityKey = parsed.data.alternativeActivityKey;
    const insightId = await storeInsight({
      learnerId: parsed.data.learnerId,
      requestedByUserId: auth.userId,
      agent: 'Activity Recommendation',
      pipeline: 'ACTIVITY_RECOMMENDATION',
      model: 'rule-based-v1',
      response: draft,
      evidenceRefs: draft.evidenceRefs,
    });
    const learner = (await rows(db.sql.public.LearnerProfile.select('id', 'userId').where(({ id }, { eq }) => eq(id, parsed.data.learnerId)).build()))[0];
    if (learner?.userId) await safePlatform(() => notifyUser(auth.userId, { title: 'Recommendation draft ready', body: draft.reason, href: '/teacher/recommendations', kind: 'ai' }));
    return NextResponse.json({ insightId, draft, reviewStatus: 'DRAFT' }, { status: 201 });
  } catch (error) {
    console.error('Recommendation error:', error);
    return NextResponse.json({ error: 'Unable to prepare the recommendation.' }, { status: 503 });
  }
}
