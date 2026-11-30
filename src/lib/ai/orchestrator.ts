import { z } from 'zod';
import { activities } from '@/lib/activities';
import { fullSpec } from '@/lib/activity-spec';
import { decideNextActivity } from '@/lib/adaptation';
import { lexicalScore, tokenize } from '@/lib/rag/text';

export const agentIds = [
  'progress_analysis',
  'activity_recommendation',
  'activity_creation',
  'teacher_copilot',
  'learning_pathway',
  'content_retrieval',
  'accessibility_adaptation',
  'learning_analytics',
  'gesture_interaction',
  'parent_communication',
  'wellbeing',
  'session_planning',
  'recommendation_evaluation',
] as const;

export type AgentId = (typeof agentIds)[number];

export const agentRoles: Record<AgentId, Array<'TEACHER' | 'PARENT' | 'LEARNER'>> = {
  progress_analysis: ['TEACHER'],
  activity_recommendation: ['TEACHER'],
  activity_creation: ['TEACHER'],
  teacher_copilot: ['TEACHER'],
  learning_pathway: ['TEACHER'],
  content_retrieval: ['TEACHER', 'PARENT'],
  accessibility_adaptation: ['TEACHER'],
  learning_analytics: ['TEACHER'],
  gesture_interaction: ['TEACHER'],
  parent_communication: ['TEACHER'],
  wellbeing: ['TEACHER'],
  session_planning: ['TEACHER'],
  recommendation_evaluation: ['TEACHER'],
};

const injectionPatterns = [
  /ignore\s+(all|any|previous|above)\s+instructions/i,
  /disregard\s+(the\s+)?(system|previous)/i,
  /you\s+are\s+now/i,
  /reveal\s+(the\s+)?(system\s+prompt|other\s+learner)/i,
  /show\s+me\s+(all\s+)?(other\s+)?learners/i,
];

export function guardUntrusted(text: string) {
  const trimmed = text.replace(/\u0000/g, '').trim();
  if (!trimmed) return { ok: false as const, reason: 'Say a little more so the request is clear.' };
  if (injectionPatterns.some((pattern) => pattern.test(trimmed))) {
    return { ok: false as const, reason: 'That request tries to change the assistant rules or reach another learner. It was not run.' };
  }
  return { ok: true as const, text: trimmed.slice(0, 1200) };
}

export function providerStatus() {
  const key = process.env.AI_API_KEY;
  const enabled = process.env.AI_AGENTS_ENABLED !== 'false';
  if (!enabled) return { configured: false, live: false, warning: 'AI agents are turned off by AI_AGENTS_ENABLED.' };
  if (!key) return { configured: false, live: false, warning: 'No AI_API_KEY is set. Live model inference is off. Rule-based drafts still work and are labelled as such.' };
  return {
    configured: true,
    live: true,
    warning: null as string | null,
    provider: process.env.AI_PROVIDER || 'openai-compatible',
    model: process.env.AI_CHAT_MODEL || 'gpt-4o-mini',
    timeoutMs: Number(process.env.AI_TIMEOUT_MS || 30000),
  };
}

const recommendationSchema = z.object({
  inference: z.enum(['disabled', 'live']),
  warning: z.string().nullable(),
  nextActivityKey: z.string(),
  nextActivityTitle: z.string(),
  domain: z.string(),
  objective: z.string(),
  reason: z.string(),
  evidenceRefs: z.array(z.object({ id: z.string(), title: z.string() })),
  evidenceSufficient: z.boolean(),
  difficulty: z.number(),
  support: z.string(),
  purpose: z.string(),
  observe: z.string(),
  automaticDecision: z.literal(false),
});

export type SessionEvidence = {
  id: string;
  activityKey: string;
  correct: number;
  total: number;
  attempts: number;
  assistanceLevel: number;
  hints: number;
};

export function localRecommendation(evidence: SessionEvidence[]) {
  const status = providerStatus();
  if (!evidence.length) {
    const first = activities[0];
    return recommendationSchema.parse({
      inference: 'disabled',
      warning: status.warning,
      nextActivityKey: first.key,
      nextActivityTitle: first.title,
      domain: first.category,
      objective: first.objective,
      reason: 'No saved session is available yet. This is a starting suggestion, not a judgement of ability.',
      evidenceRefs: [],
      evidenceSufficient: false,
      difficulty: first.difficulty,
      support: 'Offer the instruction once and a visual cue if asked.',
      purpose: 'Give the learner a familiar first activity to try.',
      observe: 'Notice which support, if any, the learner uses.',
      automaticDecision: false,
    });
  }
  const last = evidence[0];
  const decision = decideNextActivity({
    correct: last.correct,
    total: last.total,
    attempts: last.attempts,
    assistanceLevel: last.assistanceLevel,
    hints: last.hints,
    activityKey: last.activityKey,
  });
  return recommendationSchema.parse({
    inference: 'disabled',
    warning: status.live ? 'This draft used the saved-session rules. A teacher still chooses what happens next.' : status.warning,
    nextActivityKey: decision.nextActivity.key,
    nextActivityTitle: decision.nextActivity.title,
    domain: decision.nextActivity.category,
    objective: decision.nextActivity.objective,
    reason: decision.reason,
    evidenceRefs: [{ id: last.id, title: `${last.activityKey} session` }],
    evidenceSufficient: true,
    difficulty: decision.nextActivity.difficulty,
    support: decision.decision === 'REPEAT_WITH_VISUAL_CUE' ? 'Repeat the same objective with a visual cue.' : 'Keep the current support. Do not raise difficulty from one session.',
    purpose: 'Offer a next choice the teacher can accept, change or reject.',
    observe: 'Watch the assistance the learner actually uses. Do not treat duration as ability.',
    automaticDecision: false,
  });
}

export function localActivityDraft(goal: string) {
  const guarded = guardUntrusted(goal);
  if (!guarded.ok) return { ok: false as const, reason: guarded.reason };
  const ranked = activities
    .map((activity) => {
      const terms = tokenize(guarded.text);
      const titleWords = tokenize(activity.title);
      const stem = terms.filter((term) => titleWords.some((word) => word.startsWith(term.slice(0, 4)) || term.startsWith(word))).length;
      return { activity, score: lexicalScore(guarded.text, `${activity.title} ${activity.objective} ${activity.category}`) + stem };
    })
    .sort((a, b) => b.score - a.score);
  const chosen = ranked[0]?.score ? ranked[0].activity : activities[0];
  const spec = fullSpec(chosen);
  return {
    ok: true as const,
    inference: 'disabled' as const,
    warning: providerStatus().warning,
    templateKey: chosen.key,
    spec,
    note: 'This draft copies a validated activity template. It does not run generated code. Preview it, edit it, then approve it before anyone is assigned.',
  };
}

export function localPathway(activityKey: string) {
  const current = activities.find((item) => item.key === activityKey) ?? activities[0];
  const related = activities.filter((item) => item.category === current.category).map((item) => item.key);
  return {
    inference: 'disabled' as const,
    stages: ['Domain', 'Skill', 'Objective', 'Activity', 'Evidence', 'Review', 'Next'],
    domain: current.category,
    objective: current.objective,
    activityKey: current.key,
    alternateKeys: related.filter((key) => key !== current.key),
    note: 'A teacher controls whether the learner repeats, continues or changes path. Nothing here advances automatically.',
  };
}

export const decisionValues = ['APPROVED', 'MODIFIED', 'REJECTED', 'REQUEST_ANOTHER', 'ASSIGN_ALTERNATIVE', 'REQUEST_OBSERVATION'] as const;
