export type Locale = 'en' | 'kn';

const dictionary = {
  en: {
    brand: 'SAMANVAYA',
    college: 'Nagarjuna College of Engineering and Technology',
    tagline: 'A sky of learning, wide enough for every pace.',
    learner: 'Learner',
    teacher: 'Teacher',
    parent: 'Parent',
    signIn: 'Sign in',
    signOut: 'Sign out',
    email: 'Email',
    password: 'Password',
    continue: 'Continue',
    home: 'Launch pad',
    worlds: 'Planets',
    journey: 'Galaxy',
    wellbeing: 'Soft Lagoon',
    progress: 'Progress',
    rewards: 'Stars',
    settings: 'Settings',
    activities: 'Activities',
    hint: 'Hint',
    stop: 'Stop',
    speak: 'Hear it',
    save: 'Save',
    back: 'Back',
    today: 'Today',
    resume: 'Resume',
    language: 'Language',
    reducedMotion: 'Reduce motion',
    highContrast: 'High contrast',
    sensory: 'Sensory-friendly',
    textSize: 'Text size',
    notTherapy: 'This is a calm break, not therapy. Stop if anything feels uncomfortable.',
    stopNow: 'Stop now',
  },
  kn: {
    brand: 'ಸಮನ್ವಯ',
    college: 'ನಾಗಾರ್ಜುನ ಇಂಜಿನಿಯರಿಂಗ್ ಮತ್ತು ತಂತ್ರಜ್ಞಾನ ಕಾಲೇಜು',
    tagline: 'ಪ್ರತಿಯೊಬ್ಬರ ವೇಗಕ್ಕೂ ಸಾಕಾಗುವ ಕಲಿಕೆಯ ಆಕಾಶ.',
    learner: 'ಕಲಿಕಾರ',
    teacher: 'ಶಿಕ್ಷಕ',
    parent: 'ಪೋಷಕ',
    signIn: 'ಪ್ರವೇಶ',
    signOut: 'ನಿರ್ಗಮನ',
    email: 'ಇಮೇಲ್',
    password: 'ಗುಪ್ತಪದ',
    continue: 'ಮುಂದೆ',
    home: 'ಉಡಾವಣೆ',
    worlds: 'ಗ್ರಹಗಳು',
    journey: 'ನಕ್ಷತ್ರಪುಂಜ',
    wellbeing: 'ಮೃದು ಸರೋವರ',
    progress: 'ಪ್ರಗತಿ',
    rewards: 'ನಕ್ಷತ್ರಗಳು',
    settings: 'ಸೆಟ್ಟಿಂಗ್',
    activities: 'ಚಟುವಟಿಕೆಗಳು',
    hint: 'ಸುಳಿವು',
    stop: 'ನಿಲ್ಲಿಸಿ',
    speak: 'ಕೇಳಿ',
    save: 'ಉಳಿಸಿ',
    back: 'ಹಿಂದೆ',
    today: 'ಇಂದು',
    resume: 'ಮುಂದುವರಿಸಿ',
    language: 'ಭಾಷೆ',
    reducedMotion: 'ಚಲನೆ ಕಡಿಮೆ',
    highContrast: 'ಹೆಚ್ಚು ವ್ಯತ್ಯಾಸ',
    sensory: 'ಸೌಮ್ಯ ಇಂದ್ರಿಯ',
    textSize: 'ಅಕ್ಷರ ಗಾತ್ರ',
    notTherapy: 'ಇದು ಶಾಂತ ವಿರಾಮ, ಚಿಕಿತ್ಸೆ ಅಲ್ಲ. ಅಸೌಕರ್ಯವಾದರೆ ನಿಲ್ಲಿಸಿ.',
    stopNow: 'ಈಗ ನಿಲ್ಲಿಸಿ',
  },
} as const;

export type MessageKey = keyof typeof dictionary.en;

export function t(locale: Locale, key: MessageKey) {
  return dictionary[locale][key] ?? dictionary.en[key];
}

export function messages(locale: Locale) {
  return dictionary[locale];
}

export const messageKeys = Object.keys(dictionary.en) as MessageKey[];
