export type WorldId = 'echo' | 'archive' | 'orbit' | 'borough' | 'pigment' | 'firefly' | 'circuit' | 'tide';

export type LearningWorld = {
  slug: string;
  id: WorldId;
  title: string;
  kannada: string;
  domain: string;
  summary: string;
  activityKeys: string[];
};

export const worlds: LearningWorld[] = [
  { slug: 'echo-constellation', id: 'echo', title: 'Echo Constellation', kannada: 'ಪ್ರತಿಧ್ವನಿ ನಕ್ಷತ್ರಪುಂಜ', domain: 'Language & Communication', summary: 'Words, pictures and short stories drift like sound made visible.', activityKeys: ['picture-match', 'vocabulary', 'alphabet', 'story-next'] },
  { slug: 'moon-archive', id: 'archive', title: 'Moon Archive', kannada: 'ಚಂದ್ರ ದಾಖಲೆ', domain: 'Thinking & Memory', summary: 'Familiar pictures and patterns rest on slow silver moons.', activityKeys: ['memory-pairs', 'sequencing', 'pattern-builder'] },
  { slug: 'orbit-laboratory', id: 'orbit', title: 'Orbit Laboratory', kannada: 'ಕಕ್ಷೆ ಪ್ರಯೋಗಶಾಲೆ', domain: 'Science & Discovery', summary: 'Count, mix colours and notice what changes.', activityKeys: ['counting', 'color-lab', 'shapes', 'nature-sort'] },
  { slug: 'lantern-borough', id: 'borough', title: 'Lantern Borough', kannada: 'ಲ್ಯಾಂತರ್ ಪಟ್ಟಣ', domain: 'Everyday Independence', summary: 'A dusk town for routines, signs, shopping and getting ready.', activityKeys: ['daily-routine', 'object-identification', 'money-smart', 'travel-planner', 'workday-planner', 'handwash-sequence'] },
  { slug: 'pigment-dock', id: 'pigment', title: 'Pigment Dock', kannada: 'ಬಣ್ಣ ರೇವು', domain: 'Creative Studio', summary: 'Paint, colour and rhythm share one floating studio.', activityKeys: ['creative-canvas', 'colors', 'rhythm-studio'] },
  { slug: 'firefly-circle', id: 'firefly', title: 'Firefly Circle', kannada: 'ಮಿಂಚುಹುಳು ವೃತ್ತ', domain: 'Social Understanding', summary: 'Small scenes about greetings, company and kind replies.', activityKeys: ['greeting-circle', 'story-next'] },
  { slug: 'kind-circuit', id: 'circuit', title: 'Kind Circuit', kannada: 'ಸದಯ ಸರ್ಕ್ಯೂಟ್', domain: 'Digital Discovery', summary: 'Shared screens, careful messages and knowing when to pause.', activityKeys: ['device-care'] },
];

export const wellbeingWorld: LearningWorld = {
  slug: 'quiet-harbor',
  id: 'tide',
  title: 'Quiet Harbor',
  kannada: 'ಶಾಂತ ಬಂದರು',
  domain: 'Wellbeing',
  summary: 'Optional breathing, seated movement and rest. This is not therapy. Stop any time.',
  activityKeys: [],
};

export function getWorld(slug: string) {
  return worlds.find((world) => world.slug === slug) ?? (slug === wellbeingWorld.slug ? wellbeingWorld : undefined);
}
