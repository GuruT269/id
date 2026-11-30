export type CurriculumDomain = {
  key: string;
  title: string;
  summary: string;
  skills: Array<{ key: string; title: string; objectives: Array<{ key: string; statement: string }> }>;
};

export const curriculum: CurriculumDomain[] = [
  { key: 'language', title: 'Language & Communication', summary: 'Pictures, words and short stories.', skills: [{ key: 'words', title: 'Familiar words', objectives: [{ key: 'match-word', statement: 'Match a familiar picture to its word.' }] }] },
  { key: 'thinking', title: 'Thinking & Memory', summary: 'Remembering and ordering.', skills: [{ key: 'memory', title: 'Recognition', objectives: [{ key: 'recall-image', statement: 'Find a familiar image after seeing it.' }] }] },
  { key: 'science', title: 'Science & Discovery', summary: 'Noticing change.', skills: [{ key: 'notice', title: 'Observation', objectives: [{ key: 'mix-colour', statement: 'Predict and compare a colour mix.' }] }] },
  { key: 'everyday', title: 'Everyday Independence', summary: 'Routines and practical choices.', skills: [{ key: 'routines', title: 'Daily routines', objectives: [{ key: 'order-steps', statement: 'Place familiar steps in a useful order.' }] }] },
  { key: 'creative', title: 'Creative Studio', summary: 'Making and rhythm.', skills: [{ key: 'making', title: 'Making', objectives: [{ key: 'make-picture', statement: 'Make a picture and choose when it is finished.' }] }] },
  { key: 'social', title: 'Social Understanding', summary: 'Greetings and kind replies.', skills: [{ key: 'greetings', title: 'Greetings', objectives: [{ key: 'greet', statement: 'Choose a kind greeting in a familiar scene.' }] }] },
  { key: 'digital', title: 'Digital Discovery', summary: 'Careful device choices.', skills: [{ key: 'device', title: 'Shared devices', objectives: [{ key: 'ask-help', statement: 'Pause and ask a trusted adult when a screen feels unsure.' }] }] },
];
