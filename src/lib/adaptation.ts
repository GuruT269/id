import { activities, type ActivityDefinition } from '@/lib/activities';

export type AdaptationInput = { correct: number; total: number; attempts: number; assistanceLevel: number; hints: number; activityKey: string };
export type AdaptationResult = { decision: 'REPEAT_WITH_VISUAL_CUE' | 'MAINTAIN_CURRENT' | 'OFFER_RELATED_PRACTICE'; reason: string; ruleVersion: string; nextActivity: ActivityDefinition };

export function decideNextActivity(input: AdaptationInput): AdaptationResult {
  const current = activities.find((activity) => activity.key === input.activityKey) ?? activities[0];
  const accuracy = input.correct / Math.max(1, input.total);
  if (accuracy < 0.6 || input.assistanceLevel >= 4 || input.hints >= 3) {
    return { decision: 'REPEAT_WITH_VISUAL_CUE', reason: 'This session included several retries, hints, or higher support. Offer the same objective again with a visual cue, and let the learner decide whether to continue.', ruleVersion: 'rule-based-v1', nextActivity: current };
  }
  if (accuracy < 0.9 || input.assistanceLevel > 1 || input.attempts > input.total) {
    return { decision: 'MAINTAIN_CURRENT', reason: 'The session shows practice with some support or retries. Keep the current learning objective available and avoid increasing difficulty based on one session.', ruleVersion: 'rule-based-v1', nextActivity: current };
  }
  const categoryActivities = activities.filter((activity) => activity.category === current.category && activity.key !== current.key);
  const nextActivity = categoryActivities[0] ?? current;
  return { decision: 'OFFER_RELATED_PRACTICE', reason: 'The learner completed this practice with little recorded support. Offer a related activity as an optional next choice; this is not an ability assessment.', ruleVersion: 'rule-based-v1', nextActivity };
}
