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
  { slug: 'echo-constellation', id: 'echo', title: 'Bubble Radio', kannada: 'ಬುಡುಬು ರೇಡಿಯೋ', domain: 'Language & Communication', summary: 'Words pop like bubbles. Tap a bubble to listen and choose.', activityKeys: ['picture-match', 'vocabulary', 'alphabet', 'story-next'] },
  { slug: 'moon-archive', id: 'archive', title: 'Marble Memory', kannada: 'ಗೋಲಿ ನೆನಪು', domain: 'Thinking & Memory', summary: 'Roll a marble, find a match, and try the pattern again.', activityKeys: ['memory-pairs', 'sequencing', 'pattern-builder'] },
  { slug: 'orbit-laboratory', id: 'orbit', title: 'Fizz Moon', kannada: 'ಬುಸುಗುಟ್ಟುವ ಚಂದ್ರ', domain: 'Science & Discovery', summary: 'Count, mix and notice what fizzes into something new.', activityKeys: ['counting', 'color-lab', 'shapes', 'nature-sort'] },
  { slug: 'lantern-borough', id: 'borough', title: 'Pocket Town', kannada: 'ಜೇಬಿನ ಪಟ್ಟಣ', domain: 'Everyday Independence', summary: 'Shops, hands, routes and getting ready, one picture at a time.', activityKeys: ['daily-routine', 'object-identification', 'money-smart', 'travel-planner', 'workday-planner', 'handwash-sequence'] },
  { slug: 'pigment-dock', id: 'pigment', title: 'Splatter Station', kannada: 'ಬಣ್ಣ ನಿಲ್ದಾಣ', domain: 'Creative Studio', summary: 'Paint, tap a rhythm and make a picture that is yours.', activityKeys: ['creative-canvas', 'colors', 'rhythm-studio'] },
  { slug: 'firefly-circle', id: 'firefly', title: 'Hello Ring', kannada: 'ನಮಸ್ಕಾರ ಉಂಗುರ', domain: 'Social Understanding', summary: 'Greetings and kind replies on a ring of friends.', activityKeys: ['greeting-circle', 'story-next'] },
  { slug: 'kind-circuit', id: 'circuit', title: 'Blink Bot', kannada: 'ಮಿನುಗು ರೋಬೋ', domain: 'Digital Discovery', summary: 'A friendly bot for careful choices on a shared screen.', activityKeys: ['device-care'] },
];

export const wellbeingWorld: LearningWorld = {
  slug: 'quiet-harbor',
  id: 'tide',
  title: 'Soft Lagoon',
  kannada: 'ಮೃದು ಸರೋವರ',
  domain: 'Wellbeing',
  summary: 'A slow lagoon for optional breathing and a seated stretch. Not therapy. Stop any time.',
  activityKeys: [],
};

export function getWorld(slug: string) {
  return worlds.find((world) => world.slug === slug) ?? (slug === wellbeingWorld.slug ? wellbeingWorld : undefined);
}
