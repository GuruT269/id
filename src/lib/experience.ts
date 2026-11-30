export const ageBands = ['early', 'adventure', 'creative', 'independent'] as const;
export type AgeBand = (typeof ageBands)[number];

export type LearnerPreferences = {
  soundEnabled: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  sensoryFriendly: boolean;
  textSize: 'standard' | 'large' | 'largest';
  language: 'en' | 'kn';
  theme: 'orbit' | 'daylight';
  favoriteCharacter: string;
  environment: string;
};

export const defaultPreferences: LearnerPreferences = {
  soundEnabled: true,
  reducedMotion: false,
  highContrast: false,
  sensoryFriendly: false,
  textSize: 'standard',
  language: 'en',
  theme: 'orbit',
  favoriteCharacter: 'luma',
  environment: 'orbit',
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
  early: { name: 'Early Discovery', range: '2–5', environment: 'Discovery Garden', description: 'Big pictures, simple choices and gentle cause-and-effect play.', navStyle: 'large', activityStyle: 'sensory', character: '🦊', prompt: 'Pick a picture to explore' },
  adventure: { name: 'Adventure Explorer', range: '6–9', environment: 'Adventure Islands', description: 'Follow a bright trail, collect discoveries and try a short quest.', navStyle: 'map', activityStyle: 'quests', character: '🧭', prompt: 'Choose your next quest' },
  creative: { name: 'Creative Explorer', range: '10–13', environment: 'Innovation City', description: 'Build, experiment and solve mysteries in your own creative studio.', navStyle: 'studio', activityStyle: 'projects', character: '🔬', prompt: 'Open a project or experiment' },
  independent: { name: 'Independent Explorer', range: '14+', environment: 'Future Lab', description: 'Practice useful real-world skills through independent missions.', navStyle: 'compact', activityStyle: 'missions', character: '◈', prompt: 'Choose a practical mission' },
};

export const environmentOptions = [
  { key: 'discovery-garden', label: 'Discovery Garden', icon: '🌱' },
  { key: 'adventure-islands', label: 'Adventure Islands', icon: '🏝️' },
  { key: 'innovation-city', label: 'Innovation City', icon: '🔬' },
  { key: 'future-lab', label: 'Future Lab', icon: '🌌' },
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
  return {
    soundEnabled: typeof nested.soundEnabled === 'boolean' ? nested.soundEnabled : defaultPreferences.soundEnabled,
    reducedMotion: typeof nested.reducedMotion === 'boolean' ? nested.reducedMotion : defaultPreferences.reducedMotion,
    highContrast: typeof nested.highContrast === 'boolean' ? nested.highContrast : defaultPreferences.highContrast,
    sensoryFriendly: nested.sensoryFriendly === true,
    textSize: nested.textSize === 'large' || nested.textSize === 'largest' ? nested.textSize : 'standard',
    language: nested.language === 'kn' ? 'kn' : 'en',
    theme: nested.theme === 'daylight' ? 'daylight' : 'orbit',
    favoriteCharacter: typeof nested.favoriteCharacter === 'string' ? nested.favoriteCharacter : defaultPreferences.favoriteCharacter,
    environment: typeof nested.environment === 'string' ? nested.environment : defaultPreferences.environment,
  };
}
