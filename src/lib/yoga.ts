import type { AgeBand } from '@/lib/experience';

export type PoseId = 'sit' | 'reach' | 'open' | 'rest';
export type BreathKind = 'flower' | 'clouds' | 'waves' | 'circle';

export type YogaStep = {
  id: string;
  pose: PoseId;
  seconds: number;
  en: { seated: string; standing: string };
  kn: { seated: string; standing: string };
};

const sit: YogaStep = {
  id: 'sit-tall',
  pose: 'sit',
  seconds: 14,
  en: {
    seated: 'Sit tall if that feels comfortable. Let your hands rest. A chair is the guide.',
    standing: 'A chair is beside you. You can sit at any moment. Stand only if you feel steady.',
  },
  kn: {
    seated: 'ಅನುಕೂಲವಾದರೆ ನೇರವಾಗಿ ಕುಳಿತುಕೊಳ್ಳಿ. ಕೈಗಳನ್ನು ವಿಶ್ರಾಂತಿಯಲ್ಲಿಡಿ. ಕುರ್ಚಿಯೇ ಮಾರ್ಗ.',
    standing: 'ಕುರ್ಚಿ ಹತ್ತಿರ ಇದೆ. ಯಾವಾಗ ಬೇಕಾದರೂ ಕುಳಿತುಕೊಳ್ಳಿ. ಸ್ಥಿರವೆನಿಸಿದರೆ ಮಾತ್ರ ನಿಂತುಕೊಳ್ಳಿ.',
  },
};

const reach: YogaStep = {
  id: 'slow-reach',
  pose: 'reach',
  seconds: 14,
  en: {
    seated: 'Reach up slowly, only as far as feels easy. Then let your hands come down.',
    standing: 'Reach up slowly. If you wobble, sit on the chair and reach from there.',
  },
  kn: {
    seated: 'ನಿಧಾನವಾಗಿ ಕೈ ಮೇಲೆತ್ತಿ, ಸುಲಭವೆನಿಸುವಷ್ಟೇ. ನಂತರ ಕೈ ಕೆಳಗಿಳಿಸಿ.',
    standing: 'ನಿಧಾನವಾಗಿ ಕೈ ಮೇಲೆತ್ತಿ. ಅಲ್ಲಾಡಿದರೆ ಕುರ್ಚಿಯಲ್ಲಿ ಕುಳಿತು ಅಲ್ಲಿಂದ ಮೇಲೆತ್ತಿ.',
  },
};

const open: YogaStep = {
  id: 'open-arms',
  pose: 'open',
  seconds: 14,
  en: {
    seated: 'Open your arms slowly, like a wide quiet hug. There is no need to stretch hard.',
    standing: 'Open your arms slowly. Sit if you want the chair instead.',
  },
  kn: {
    seated: 'ಕೈಗಳನ್ನು ನಿಧಾನವಾಗಿ ತೆರೆಯಿರಿ, ಶಾಂತ ತಬ್ಬಿಕೊಳ್ಳುವಂತೆ. ಜೋರಾಗಿ ಎಳೆಯಬೇಡಿ.',
    standing: 'ಕೈಗಳನ್ನು ನಿಧಾನವಾಗಿ ತೆರೆಯಿರಿ. ಬೇಕಿದ್ದರೆ ಕುರ್ಚಿಯಲ್ಲಿ ಕುಳಿತುಕೊಳ್ಳಿ.',
  },
};

const rest: YogaStep = {
  id: 'rest',
  pose: 'rest',
  seconds: 16,
  en: {
    seated: 'Let your shoulders drop. Hands rest. This is a stop-whenever-you-want pause.',
    standing: 'You can sit to rest. Let your shoulders drop.',
  },
  kn: {
    seated: 'ಭುಜಗಳನ್ನು ಬಿಡಿ. ಕೈಗಳು ವಿಶ್ರಾಂತಿ. ಬೇಕಾದಾಗ ನಿಲ್ಲಿಸಬಹುದು.',
    standing: 'ವಿಶ್ರಾಂತಿಗೆ ಕುಳಿತುಕೊಳ್ಳಬಹುದು. ಭುಜಗಳನ್ನು ಬಿಡಿ.',
  },
};

export const yogaSequences: Record<AgeBand, YogaStep[]> = {
  early: [sit, open, rest],
  adventure: [sit, reach, open, rest],
  creative: [sit, reach, open, rest],
  independent: [sit, reach, open, rest],
};

export const breathCues = {
  in: { en: 'Breathe in gently, if you want. Do not hold your breath.', kn: 'ಬೇಕಿದ್ದರೆ ನಿಧಾನವಾಗಿ ಉಸಿರೆಳೆದುಕೊಳ್ಳಿ. ಉಸಿರನ್ನು ಹಿಡಿದಿಡಬೇಡಿ.' },
  out: { en: 'Breathe out slowly. There is no fast or hard breath.', kn: 'ನಿಧಾನವಾಗಿ ಉಸಿರು ಬಿಡಿ. ವೇಗದ ಅಥವಾ ಜೋರಿನ ಉಸಿರು ಬೇಡ.' },
};

export const breathKinds: Array<{ id: BreathKind; en: string; kn: string }> = [
  { id: 'flower', en: 'Flower', kn: 'ಹೂವು' },
  { id: 'clouds', en: 'Clouds', kn: 'ಮೋಡ' },
  { id: 'waves', en: 'Waves', kn: 'ಅಲೆ' },
  { id: 'circle', en: 'Circle', kn: 'ವೃತ್ತ' },
];

export function sequenceFor(band: AgeBand) {
  return yogaSequences[band];
}

export function cueFor(step: YogaStep, posture: 'seated' | 'standing', locale: 'en' | 'kn') {
  return step[locale][posture];
}

export function allCueText() {
  const lines: string[] = [breathCues.in.en, breathCues.in.kn, breathCues.out.en, breathCues.out.kn];
  for (const steps of Object.values(yogaSequences)) {
    for (const step of steps) lines.push(step.en.seated, step.en.standing, step.kn.seated, step.kn.standing);
  }
  return lines;
}
