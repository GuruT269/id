export type Language = 'en' | 'kn';

const dictionary = {
  en: {
    brand: 'SAMANVAYA',
    tagline: 'Learning, growth, harmony',
    home: 'Home world',
    worlds: 'Worlds',
    roadmap: 'Roadmap',
    activities: 'Activities',
    wellbeing: 'Wellbeing',
    progress: 'Progress',
    rewards: 'Milestones',
    settings: 'Settings',
    gestures: 'Hands & movement',
    signOut: 'Sign out',
    signIn: 'Sign in',
    welcome: 'Welcome',
    continue: 'Continue',
    stop: 'Stop',
    hint: 'Hint',
    hear: 'Hear this',
    save: 'Save',
    back: 'Back',
    presentation: 'Presentation style',
    language: 'Language',
    notAbility: 'This is a presentation style, not a level or a diagnosis.',
    teacherSpace: 'Teacher studio',
    parentSpace: 'Family studio',
    learnerSpace: 'Learner orbit',
  },
  kn: {
    brand: 'ಸಮನ್ವಯ',
    tagline: 'ಕಲಿಕೆ, ಬೆಳವಣಿಗೆ, ಸಾಮರಸ್ಯ',
    home: 'ಮುಖಪುಟ',
    worlds: 'ಲೋಕಗಳು',
    roadmap: 'ದಾರಿ',
    activities: 'ಚಟುವಟಿಕೆಗಳು',
    wellbeing: 'ಯೋಗಕ್ಷೇಮ',
    progress: 'ಪ್ರಗತಿ',
    rewards: 'ಮೈಲಿಗಲ್ಲುಗಳು',
    settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    gestures: 'ಕೈ ಮತ್ತು ಚಲನೆ',
    signOut: 'ಹೊರಹೋಗಿ',
    signIn: 'ಪ್ರವೇಶಿಸಿ',
    welcome: 'ಸ್ವಾಗತ',
    continue: 'ಮುಂದೆ',
    stop: 'ನಿಲ್ಲಿಸಿ',
    hint: 'ಸುಳಿವು',
    hear: 'ಕೇಳಿ',
    save: 'ಉಳಿಸಿ',
    back: 'ಹಿಂದೆ',
    presentation: 'ಪ್ರದರ್ಶನ ಶೈಲಿ',
    language: 'ಭಾಷೆ',
    notAbility: 'ಇದು ಪ್ರದರ್ಶನ ಶೈಲಿ. ಇದು ಸಾಮರ್ಥ್ಯದ ಮಟ್ಟ ಅಥವಾ ರೋಗನಿರ್ಣಯವಲ್ಲ.',
    teacherSpace: 'ಶಿಕ್ಷಕ ಸ್ಟುಡಿಯೋ',
    parentSpace: 'ಕುಟುಂಬ ಸ್ಟುಡಿಯೋ',
    learnerSpace: 'ಕಲಿಕಾ ಕಕ್ಷೆ',
  },
} as const;

export type MessageKey = keyof (typeof dictionary)['en'];

export function t(language: Language, key: MessageKey): string {
  return dictionary[language][key] ?? dictionary.en[key];
}

export function languagesMatch(): boolean {
  const en = Object.keys(dictionary.en);
  const kn = Object.keys(dictionary.kn);
  return en.length === kn.length && en.every((key) => kn.includes(key));
}
