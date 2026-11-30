import { activities, getActivity, type ActivityDefinition } from '@/lib/activities';

export const assistanceCategories = [
  'independent',
  'verbal',
  'visual',
  'gesture_prompt',
  'demonstration',
  'observer_physical',
  'other',
  'unknown',
] as const;

export type AssistanceCategory = (typeof assistanceCategories)[number];

export type ActivitySpec = {
  key: string;
  title: string;
  objective: string;
  interaction: NonNullable<ActivityDefinition['experience']> | 'choice';
  accessibility: string[];
  difficulty: number;
  support: string[];
  completion: string;
  evidence: string[];
  feedback: string;
  reviewRequired: true;
  version: string;
};

const interactionHelp: Record<string, string> = {
  choice: 'One question and a few large choices.',
  story: 'A short scene, then a choice about what happens next.',
  experiment: 'Make a prediction, try it, and compare.',
  sorting: 'Group familiar things.',
  scenario: 'A life situation with more than one response.',
  creative: 'Draw or place shapes. Saving is optional.',
  explore: 'Look around and place objects. Dragging and tapping both work.',
  build: 'Place tiles to make a pattern. Reset any time.',
  simulate: 'A practice task with a visible budget or plan.',
  move: 'Watch a slow pattern and tap along. No camera.',
  sequence: 'Put steps in an order. Keyboard and touch both work.',
};

export function fullSpec(activity: ActivityDefinition): ActivitySpec {
  const interaction = activity.experience ?? 'choice';
  return {
    key: activity.key,
    title: activity.title,
    objective: activity.objective,
    interaction,
    accessibility: [
      'Large targets',
      'No time limit',
      'Repeat instruction',
      'Keyboard and touch',
      'Optional spoken instruction',
      interactionHelp[interaction] ?? 'A single clear action.',
    ],
    difficulty: activity.difficulty,
    support: ['Independent try first', 'Visual cue', 'Verbal cue', 'Demonstration', 'Stop whenever you want'],
    completion: activity.items.length
      ? 'The activity is complete when every prompt has a response, or when the learner chooses to stop.'
      : 'The activity is complete when the learner saves or finishes the open exploration, or chooses to stop.',
    evidence: ['responses', 'correctness where a response has a match', 'hints', 'assistance category', 'completion', 'activity version'],
    feedback: 'Encouragement names the action. It does not rank the learner or treat speed as ability.',
    reviewRequired: true,
    version: activity.version,
  };
}

export function catalogSpecs() {
  return activities.map(fullSpec);
}

export function specForKey(key: string) {
  const activity = getActivity(key);
  return activity ? fullSpec(activity) : null;
}

export function clockMs() {
  return Date.now();
}

export function elapsedSeconds(startedAtMs: number) {
  return Math.max(0, Math.round((clockMs() - startedAtMs) / 1000));
}

export function assistanceLevelFor(category: AssistanceCategory) {
  const levels: Record<AssistanceCategory, number> = {
    independent: 1,
    verbal: 2,
    visual: 2,
    gesture_prompt: 3,
    demonstration: 4,
    observer_physical: 5,
    other: 3,
    unknown: 1,
  };
  return levels[category];
}
