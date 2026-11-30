import { z } from 'zod';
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

export const interactionTypes = [
  'choice',
  'story',
  'scenario',
  'experiment',
  'sequence',
  'sort',
  'build',
  'draw',
  'audio',
  'rhythm',
  'shop',
] as const;

export type InteractionType = (typeof interactionTypes)[number];

export const roadmapStages = [
  'Domain',
  'Skill',
  'Objective',
  'Activity',
  'Evidence',
  'Review',
  'Next',
] as const;

export const activitySpecSchema = z.object({
  key: z.string().min(2).max(80),
  title: z.string().min(2).max(120),
  domainKey: z.string().min(2).max(40),
  objective: z.string().min(3).max(240),
  interaction: z.enum(interactionTypes),
  difficulty: z.number().int().min(1).max(5),
  accessibility: z.object({
    keyboard: z.literal(true),
    alternativeToDrag: z.literal(true),
    tts: z.boolean(),
    stopAlwaysAvailable: z.literal(true),
  }),
  support: z.array(z.enum(assistanceCategories)).min(1),
  completion: z.object({ kind: z.enum(['all-items', 'attempted', 'created']) }),
  evidence: z.object({ responses: z.literal(true), hints: z.literal(true), assistance: z.literal(true) }),
  feedback: z.object({ success: z.string().min(3), retry: z.string().min(3) }),
  reviewRequired: z.literal(true),
  items: z.array(z.object({
    prompt: z.string(),
    options: z.array(z.string()),
    answer: z.string(),
    scene: z.string().optional(),
    reveal: z.string().optional(),
  })).default([]),
  sequence: z.array(z.string()).optional(),
  zones: z.array(z.string()).optional(),
  sortPairs: z.array(z.object({ item: z.string(), zone: z.string() })).optional(),
  shopItems: z.array(z.object({ name: z.string(), price: z.number().int().positive() })).optional(),
  budget: z.number().int().positive().optional(),
  rhythm: z.array(z.number().int().min(0).max(1)).optional(),
  instructions: z.string().min(3),
});

export type ActivitySpec = z.infer<typeof activitySpecSchema>;

export type WorldDef = {
  slug: string;
  title: string;
  kannada: string;
  promise: string;
  skill: string;
  objective: string;
  activityKeys: string[];
  hue: string;
  accent: string;
  motif: string;
};

export const worlds: WorldDef[] = [
  { slug: 'language', title: 'Language & Communication', kannada: 'ಭಾಷೆ ಮತ್ತು ಸಂವಹನ', promise: 'Words, stories, and ways to be understood.', skill: 'Familiar words', objective: 'Match a picture, letter, or story moment to its meaning.', activityKeys: ['picture-match', 'vocabulary', 'alphabet', 'story-next', 'sound-safari'], hue: '#1b2a6b', accent: '#8fd3ff', motif: 'constellation' },
  { slug: 'thinking', title: 'Thinking & Memory', kannada: 'ಆಲೋಚನೆ ಮತ್ತು ನೆನಪು', promise: 'Patterns, pairs, and a second look.', skill: 'Noticing patterns', objective: 'Find what repeats, what matches, or what could come next.', activityKeys: ['memory-pairs', 'sequencing', 'pattern-path', 'counting'], hue: '#24143f', accent: '#d7b3ff', motif: 'crystal' },
  { slug: 'science', title: 'Science & Discovery', kannada: 'ವಿಜ್ಞಾನ ಮತ್ತು ಅನ್ವೇಷಣೆ', promise: 'Mix, notice, and compare.', skill: 'Simple observation', objective: 'Make a prediction and look at what happens.', activityKeys: ['color-lab', 'nature-sort', 'shapes'], hue: '#10261c', accent: '#b6f2c4', motif: 'lab' },
  { slug: 'everyday', title: 'Everyday Independence', kannada: 'ದೈನಂದಿನ ಸ್ವಾತಂತ್ರ್ಯ', promise: 'Routines, signs, time, and a practice shop.', skill: 'Daily participation', objective: 'Choose a useful next step in a familiar routine or errand.', activityKeys: ['daily-routine', 'morning-sequence', 'money-smart', 'object-identification'], hue: '#3a2412', accent: '#ffd29a', motif: 'town' },
  { slug: 'creative', title: 'Creative Studio', kannada: 'ಸೃಜನಶೀಲ ಸ್ಟುಡಿಯೋ', promise: 'Draw, colour, rhythm, and a story of your own.', skill: 'Making', objective: 'Explore colour, shape, rhythm, or a picture without a time limit.', activityKeys: ['creative-canvas', 'colors', 'rhythm-studio', 'story-next'], hue: '#3a1230', accent: '#ffb3d9', motif: 'studio' },
  { slug: 'social', title: 'Social Understanding', kannada: 'ಸಾಮಾಜಿಕ ತಿಳಿವು', promise: 'People, feelings, and asking for help.', skill: 'Shared situations', objective: 'Choose a kind and safe response in a familiar situation.', activityKeys: ['travel-planner', 'workday-planner', 'kind-choices'], hue: '#123246', accent: '#9ee7ff', motif: 'gathering' },
  { slug: 'digital', title: 'Digital Discovery', kannada: 'ಡಿಜಿಟಲ್ ಅನ್ವೇಷಣೆ', promise: 'Icons, choices, and optional hand signs.', skill: 'Using a screen', objective: 'Follow a screen cue with a tap, a key, or an agreed gesture.', activityKeys: ['icon-trail', 'rhythm-studio'], hue: '#101820', accent: '#9ef0d0', motif: 'deck' },
];

export const wellbeingWorld = {
  slug: 'wellbeing',
  title: 'Wellbeing Orbit',
  kannada: 'ಯೋಗಕ್ಷೇಮ ಕಕ್ಷೆ',
  promise: 'A quiet optional pause. Stop whenever you want.',
};

const baseEvidence = {
  accessibility: { keyboard: true as const, alternativeToDrag: true as const, tts: true, stopAlwaysAvailable: true as const },
  support: [...assistanceCategories],
  completion: { kind: 'all-items' as const },
  evidence: { responses: true as const, hints: true as const, assistance: true as const },
  feedback: { success: 'Saved. You can tell your teacher what felt useful.', retry: 'That is okay. Look again, ask for a hint, or choose another way.' },
  reviewRequired: true as const,
};

const extraActivities: Record<string, ActivitySpec> = {
  'sound-safari': {
    ...baseEvidence,
    key: 'sound-safari', title: 'Sound Safari', domainKey: 'language', difficulty: 1, interaction: 'audio',
    objective: 'Listen to a short word and choose the matching picture.',
    instructions: 'Press hear, then choose the picture. You can hear it again.',
    items: [
      { prompt: 'Cat', options: ['🐱', '🚗', '🌳'], answer: '🐱' },
      { prompt: 'Sun', options: ['📘', '☀️', '🐟'], answer: '☀️' },
      { prompt: 'Tree', options: ['🌳', '🥛', '⭐'], answer: '🌳' },
    ],
  },
  'pattern-path': {
    ...baseEvidence,
    key: 'pattern-path', title: 'Crystal Path', domainKey: 'thinking', difficulty: 1, interaction: 'build',
    objective: 'Place tiles to continue a simple repeating path.',
    instructions: 'Choose a tile, then choose a space. Buttons work as well as dragging.',
    items: [],
    sequence: ['🔴', '🔵', '🔴', '🔵', '🔴', '🔵'],
  },
  'morning-sequence': {
    ...baseEvidence,
    key: 'morning-sequence', title: 'Morning Steps', domainKey: 'everyday', difficulty: 1, interaction: 'sequence',
    objective: 'Order familiar morning steps.',
    instructions: 'Move the steps until the morning feels right. Up and down buttons are there if dragging is hard.',
    items: [],
    sequence: ['Wake up', 'Wash face', 'Eat breakfast', 'Pack your bag'],
  },
  'kind-choices': {
    ...baseEvidence,
    key: 'kind-choices', title: 'A Kind Next Step', domainKey: 'social', difficulty: 1, interaction: 'scenario',
    objective: 'Choose a respectful way to respond in a familiar moment.',
    instructions: 'Read the moment and choose what you could do. More than one kind choice can exist; this set practises one agreed step.',
    items: [
      { scene: 'A classmate looks unsure about a game.', prompt: 'What could you do?', answer: 'Ask if they want to play together', options: ['Ask if they want to play together', 'Laugh and walk away', 'Hide the game'] },
      { scene: 'You need help with a task.', prompt: 'Who can you ask?', answer: 'A trusted adult or teacher', options: ['A trusted adult or teacher', 'A stranger who whispers', 'Nobody, even if I need help'] },
      { scene: 'Someone says they feel sad.', prompt: 'What is a gentle response?', answer: 'Listen and tell a trusted adult if you are worried', options: ['Listen and tell a trusted adult if you are worried', 'Tell them to stop feeling that way', 'Ignore them'] },
    ],
  },
  'icon-trail': {
    ...baseEvidence,
    key: 'icon-trail', title: 'Icon Trail', domainKey: 'digital', difficulty: 1, interaction: 'choice',
    objective: 'Recognise common screen symbols and what they do.',
    instructions: 'Choose the symbol that matches the job. You can also use a saved hand sign later if you and your teacher turn that on.',
    items: [
      { prompt: 'Which symbol means go back?', options: ['←', '🔊', '🔒'], answer: '←' },
      { prompt: 'Which symbol means listen?', options: ['★', '🔊', '⌂'], answer: '🔊' },
      { prompt: 'Which symbol means home?', options: ['⌂', '✉', '⚙'], answer: '⌂' },
    ],
  },
};

function interactionFor(activity: ActivityDefinition): InteractionType {
  switch (activity.experience) {
    case 'story': return 'story';
    case 'experiment': return 'experiment';
    case 'scenario': return 'scenario';
    case 'creative': return 'draw';
    case 'simulate': return 'shop';
    case 'explore': return 'sort';
    case 'build': return 'build';
    case 'move': return 'rhythm';
    default: return 'choice';
  }
}

export function specFromLibrary(activity: ActivityDefinition, domainKey: string): ActivitySpec {
  const spec: ActivitySpec = {
    ...baseEvidence,
    key: activity.key,
    title: activity.title,
    domainKey,
    objective: activity.objective,
    interaction: interactionFor(activity),
    difficulty: Math.min(5, Math.max(1, activity.difficulty)),
    instructions: activity.instructions,
    items: activity.items.map((item) => ({ prompt: item.prompt, options: item.options, answer: item.answer, scene: item.scene, reveal: item.reveal })),
  };
  if (activity.key === 'nature-sort') {
    spec.interaction = 'sort';
    spec.zones = ['Garden', 'Pond', 'Sky'];
    spec.sortPairs = [
      { item: 'Flower', zone: 'Garden' },
      { item: 'Seed', zone: 'Garden' },
      { item: 'Fish', zone: 'Pond' },
      { item: 'Bird', zone: 'Sky' },
    ];
  }
  if (activity.key === 'money-smart') {
    spec.interaction = 'shop';
    spec.budget = 50;
    spec.shopItems = [
      { name: 'Notebook', price: 30 },
      { name: 'Snack', price: 25 },
      { name: 'Drink', price: 15 },
    ];
  }
  if (activity.key === 'rhythm-studio') {
    spec.interaction = 'rhythm';
    spec.rhythm = [1, 0, 1, 1, 0, 1];
  }
  if (activity.key === 'pattern-builder') {
    spec.interaction = 'build';
    spec.sequence = ['🟢', '🟡', '🟢', '🟡', '🟢', '🟡'];
  }
  if (activity.key === 'daily-routine') {
    spec.sequence = ['Get a toothbrush', 'Brush teeth', 'Rinse', 'Smile'];
  }
  return activitySpecSchema.parse(spec);
}

export function resolvePlayable(key: string): ActivitySpec | null {
  if (extraActivities[key]) return activitySpecSchema.parse(extraActivities[key]);
  const activity = getActivity(key);
  if (!activity) return null;
  const world = worlds.find((item) => item.activityKeys.includes(key));
  return specFromLibrary(activity, world?.slug ?? 'language');
}

export function libraryCatalog() {
  const keys = new Set<string>([...activities.map((activity) => activity.key), ...Object.keys(extraActivities)]);
  return [...keys].map((key) => resolvePlayable(key)).filter((item): item is ActivitySpec => Boolean(item));
}

export function worldBySlug(slug: string) {
  return worlds.find((world) => world.slug === slug) ?? null;
}

export function draftSpecFromGoal(goal: string): { spec: ActivitySpec; reason: string } {
  const text = goal.toLowerCase();
  const picked = /shop|money|budget|ರೂಪಾಯಿ/.test(text) ? 'money-smart'
    : /order|routine|sequence|morning|ಬೆಳಿಗ್ಗೆ/.test(text) ? 'morning-sequence'
    : /story|ಕಥೆ/.test(text) ? 'story-next'
    : /draw|paint|picture|ಚಿತ್ರ/.test(text) ? 'creative-canvas'
    : /rhythm|music|beat/.test(text) ? 'rhythm-studio'
    : /sort|nature|animal/.test(text) ? 'nature-sort'
    : /count|number|ಎಣಿಕೆ/.test(text) ? 'counting'
    : /feel|friend|help|social/.test(text) ? 'kind-choices'
    : /icon|screen|digital/.test(text) ? 'icon-trail'
    : 'picture-match';
  const spec = resolvePlayable(picked);
  if (!spec) throw new Error('Template catalog is missing a validated activity.');
  return {
    spec,
    reason: `The goal was matched to the validated “${spec.title}” template (${spec.interaction}). Edit the wording before a teacher approves it. No generated code is stored or run.`,
  };
}

export const curriculumSeed = worlds.map((world) => ({
  key: world.slug,
  title: world.title,
  summary: world.promise,
  skill: { key: world.slug, title: world.skill },
  objective: { key: `${world.slug}-core`, statement: world.objective },
}));
