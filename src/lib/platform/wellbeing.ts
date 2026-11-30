export type BreathPattern = {
  key: 'flower' | 'clouds' | 'waves' | 'circle';
  title: string;
  inhaleSeconds: number;
  exhaleSeconds: number;
  cycles: number;
  cue: string;
};

/** Gentle, even breathing. No holds, no rapid cycles, no force. */
export const breathPatterns: BreathPattern[] = [
  { key: 'flower', title: 'Flower breath', inhaleSeconds: 4, exhaleSeconds: 4, cycles: 4, cue: 'Imagine a flower opening as you breathe in, and resting as you breathe out.' },
  { key: 'clouds', title: 'Cloud breath', inhaleSeconds: 4, exhaleSeconds: 5, cycles: 4, cue: 'Let a cloud drift in, then let it drift away. Keep the breath easy.' },
  { key: 'waves', title: 'Wave breath', inhaleSeconds: 4, exhaleSeconds: 4, cycles: 5, cue: 'A small wave comes in and goes out. Keep the breath moving gently.' },
  { key: 'circle', title: 'Circle breath', inhaleSeconds: 4, exhaleSeconds: 4, cycles: 4, cue: 'Follow the circle. In on one half, out on the other half.' },
];

export const seatedShapes = [
  { key: 'seated-reach', title: 'Seated reach', cue: 'Sit tall. Reach one arm up only as far as is comfortable, then switch.' },
  { key: 'seated-twist', title: 'Easy seated turn', cue: 'Turn your chest a little to one side. Stop before it feels tight.' },
  { key: 'shoulder-roll', title: 'Shoulder circles', cue: 'Roll your shoulders slowly. Small circles are enough.' },
];

export const standingShapes = [
  { key: 'stand-sway', title: 'Gentle sway', cue: 'Stand near a chair. Sway side to side. Hold the chair if you want.' },
  { key: 'stand-reach', title: 'Standing reach', cue: 'Reach up, then bring your hands down. A chair is beside you.' },
];

export const safetyCopy = {
  notTherapy: 'This is a calm optional break. It is not therapy, exercise instruction, or medical advice.',
  stopIfUncomfortable: 'Stop if anything feels uncomfortable, painful, dizzy, or upsetting. You can stop immediately.',
  noForce: 'Breathe in a way that feels easy. Do not hold your breath. Do not breathe fast or force the air.',
  voluntary: 'Joining is your choice. Skipping is always okay.',
};

export function assertSafePattern(pattern: BreathPattern) {
  if (pattern.inhaleSeconds < 3 || pattern.exhaleSeconds < 3) return false;
  if (pattern.inhaleSeconds > 6 || pattern.exhaleSeconds > 6) return false;
  const text = `${pattern.title} ${pattern.cue}`.toLowerCase();
  if (/hold|rapid|fast|force|breath-hold|retain/.test(text)) return false;
  return true;
}
