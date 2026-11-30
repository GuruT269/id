import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/server/roles';
import { agentIds, agentRoles, guardUntrusted, localActivityDraft, localPathway, providerStatus, type AgentId } from '@/lib/ai/orchestrator';
import { storeInsight } from '@/lib/server/rag';

const schema = z.object({
  agent: z.enum(agentIds),
  goal: z.string().trim().max(1200).optional(),
  activityKey: z.string().max(80).optional(),
  question: z.string().trim().max(1200).optional(),
});

export async function GET() {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  return NextResponse.json({
    agents: agentIds.map((id) => ({ id, roles: agentRoles[id] })),
    provider: providerStatus(),
  });
}

export async function POST(request: Request) {
  const auth = await requireRole('TEACHER');
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Choose an agent and a short request.' }, { status: 400 });
  const agent = parsed.data.agent as AgentId;
  if (!agentRoles[agent].includes('TEACHER')) return NextResponse.json({ error: 'This agent is not available to your role.' }, { status: 403 });
  const untrusted = parsed.data.goal || parsed.data.question || '';
  if (untrusted) {
    const guarded = guardUntrusted(untrusted);
    if (!guarded.ok) return NextResponse.json({ error: guarded.reason }, { status: 400 });
  }
  const status = providerStatus();
  let payload: Record<string, unknown>;
  if (agent === 'activity_creation') {
    const draft = localActivityDraft(parsed.data.goal || parsed.data.question || 'a familiar practice activity');
    if (!draft.ok) return NextResponse.json({ error: draft.reason }, { status: 400 });
    payload = draft;
  } else if (agent === 'learning_pathway' || agent === 'activity_recommendation') {
    payload = localPathway(parsed.data.activityKey || 'picture-match');
  } else if (agent === 'wellbeing') {
    payload = { inference: 'disabled', warning: status.warning, guidance: 'Keep wellbeing optional. Offer a seated alternative. No breath holding. A stop control must stay visible. This is not therapy.', automaticDecision: false };
  } else if (agent === 'gesture_interaction') {
    payload = { inference: 'disabled', warning: 'Camera recognition stays off unless consent and CV configuration are both present. Treat pose output as approximate.', observe: 'Record observer-reported physical help separately from camera events.' };
  } else {
    payload = {
      inference: 'disabled',
      warning: status.warning,
      summary: 'This is a rule-based draft for the teacher to review. It does not diagnose, rank, or change a learner plan by itself.',
      agent,
      question: untrusted || null,
    };
  }
  try {
    const insightId = await storeInsight({
      requestedByUserId: auth.userId,
      agent,
      pipeline: 'SUPPORT',
      model: status.configured ? status.model || 'configured-model' : 'rule-based-v1',
      response: { ...payload, liveInference: status.live ? 'not-used-for-this-draft' : 'disabled' },
      evidenceRefs: [],
    });
    return NextResponse.json({ insightId, result: payload, provider: status, reviewStatus: 'DRAFT' });
  } catch (error) {
    console.error('Agent draft error:', error);
    return NextResponse.json({ error: 'The agent draft could not be stored.', result: payload, provider: status }, { status: 503 });
  }
}
