export const ageBands = ['early', 'adventure', 'creative', 'independent'] as const;
export type AgeBand = (typeof ageBands)[number];

export type LearnerPreferences = {
  soundEnabled: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  sensoryFriendly: boolean;
  textSize: 'standard' | 'large' | 'largest';
  favoriteCharacter: string;
  environment: string;
  language: 'en' | 'kn';
  tts: boolean;
  speechInput: boolean;
  theme: 'kindred-night' | 'kindred-dawn';
  rocket: 'mango' | 'grape' | 'mint';
  buddy: 'zip' | 'peb' | 'nib';
  interests: string;
  goals: string;
  onboardingComplete: boolean;
  wellbeingEnabled: boolean;
};

export const defaultPreferences: LearnerPreferences = {
  soundEnabled: true,
  reducedMotion: false,
  highContrast: false,
  sensoryFriendly: false,
  textSize: 'standard',
  favoriteCharacter: 'kite',
  environment: 'kindred-sky',
  language: 'en',
  tts: false,
  speechInput: false,
  theme: 'kindred-night',
  rocket: 'mango',
  buddy: 'zip',
  interests: '',
  goals: '',
  onboardingComplete: false,
  wellbeingEnabled: true,
};

export const experienceProfiles: Record<AgeBand, {
  name: string;
  range: string;
  environment: string;
  description: string;
  navStyle: 'large' | 'map' | 'studio' | 'compact';
  activityStyle: 'sensory' | 'quests' | 'projects' | 'missions';
  character: string;
  prompt: string;
}> = {
  early: { name: 'Early Discovery', range: '2–5', environment: 'Kindred Sky', description: 'Large pictures, one choice at a time, and a calm companion nearby. This is a presentation style, not a label of ability.', navStyle: 'large', activityStyle: 'sensory', character: 'kite', prompt: 'Tap a world to look inside' },
  adventure: { name: 'Adventure Explorer', range: '6–9', environment: 'Kindred Sky', description: 'A moving sky map, short journeys, and room to try again. This is a presentation style, not a label of ability.', navStyle: 'map', activityStyle: 'quests', character: 'mira', prompt: 'Choose a destination' },
  creative: { name: 'Creative Explorer', range: '10–13', environment: 'Kindred Sky', description: 'Studios for making, mixing, and telling. This is a presentation style, not a label of ability.', navStyle: 'studio', activityStyle: 'projects', character: 'mira', prompt: 'Open a studio or a world' },
  independent: { name: 'Independent Explorer', range: '14+', environment: 'Kindred Sky', description: 'The same sky, with quieter motion and practical journeys. This is a presentation style, not a label of ability.', navStyle: 'compact', activityStyle: 'missions', character: 'bram', prompt: 'Choose what you want to practise' },
};

export const environmentOptions = [
  { key: 'kindred-sky', label: 'Kindred Sky', icon: '✦' },
  { key: 'quiet-tide', label: 'Quiet Tide', icon: '◌' },
  { key: 'lantern-borough', label: 'Lantern Borough', icon: '◈' },
  { key: 'orbit-lab', label: 'Orbit Laboratory', icon: '◎' },
];

export function isAgeBand(value: unknown): value is AgeBand {
  return typeof value === 'string' && (ageBands as readonly string[]).includes(value);
}

export function readAccessibilityConfig(value: unknown): Record<string, unknown> {
  if (typeof value === 'string') {
    try { const parsed: unknown = JSON.parse(value); return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {}; }
    catch { return {}; }
  }
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

export function resolveAgeBand(config: unknown, dateOfBirth?: unknown): AgeBand {
  const settings = readAccessibilityConfig(config);
  if (isAgeBand(settings.ageBand)) return settings.ageBand;
  if (dateOfBirth) {
    const birth = new Date(String(dateOfBirth));
    if (!Number.isNaN(birth.getTime())) {
      const now = new Date();
      const age = now.getFullYear() - birth.getFullYear() - (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate()) ? 1 : 0);
      return age <= 5 ? 'early' : age <= 9 ? 'adventure' : age <= 13 ? 'creative' : 'independent';
    }
  }
  return 'adventure';
}

export function resolvePreferences(config: unknown): LearnerPreferences {
  const saved = readAccessibilityConfig(config);
  const nested = saved.preferences && typeof saved.preferences === 'object' ? saved.preferences as Record<string, unknown> : {};
  const textSize = nested.textSize === 'large' || nested.textSize === 'largest' ? nested.textSize : 'standard';
  return {
    soundEnabled: typeof nested.soundEnabled === 'boolean' ? nested.soundEnabled : defaultPreferences.soundEnabled,
    reducedMotion: typeof nested.reducedMotion === 'boolean' ? nested.reducedMotion : defaultPreferences.reducedMotion,
    highContrast: typeof nested.highContrast === 'boolean' ? nested.highContrast : defaultPreferences.highContrast,
    sensoryFriendly: typeof nested.sensoryFriendly === 'boolean' ? nested.sensoryFriendly : defaultPreferences.sensoryFriendly,
    textSize,
    favoriteCharacter: typeof nested.favoriteCharacter === 'string' ? nested.favoriteCharacter : defaultPreferences.favoriteCharacter,
    environment: typeof nested.environment === 'string' ? nested.environment : defaultPreferences.environment,
    language: nested.language === 'kn' ? 'kn' : 'en',
    tts: typeof nested.tts === 'boolean' ? nested.tts : defaultPreferences.tts,
    speechInput: typeof nested.speechInput === 'boolean' ? nested.speechInput : defaultPreferences.speechInput,
    theme: nested.theme === 'kindred-dawn' ? 'kindred-dawn' : 'kindred-night',
    rocket: nested.rocket === 'grape' || nested.rocket === 'mint' ? nested.rocket : 'mango',
    buddy: nested.buddy === 'peb' || nested.buddy === 'nib' ? nested.buddy : 'zip',
    interests: typeof nested.interests === 'string' ? nested.interests : '',
    goals: typeof nested.goals === 'string' ? nested.goals : '',
    onboardingComplete: nested.onboardingComplete === true,
    wellbeingEnabled: nested.wellbeingEnabled === false ? false : true,
  };
}
