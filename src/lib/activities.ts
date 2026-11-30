export type ActivityItem = {
  prompt: string;
  options: string[];
  answer: string;
  visual?: string;
  scene?: string;
  reveal?: string;
};

export type ActivityDefinition = {
  key: string;
  title: string;
  category: string;
  objective: string;
  instructions: string;
  version: string;
  difficulty: number;
  totalItems?: number;
  experience?: 'choice' | 'story' | 'experiment' | 'sorting' | 'scenario' | 'creative' | 'explore' | 'build' | 'simulate' | 'move' | 'sequence';
  items: ActivityItem[];
};

const four = (items: Array<[string, string, string[]]>): ActivityItem[] =>
  items.map(([prompt, answer, options]) => ({ prompt, answer, options }));

export const activities: ActivityDefinition[] = [
  { key: 'picture-match', title: 'Picture Matching', category: 'Language and communication', objective: 'Match a familiar picture to its word.', instructions: 'Look at the picture, then choose the word that matches.', version: '1.0', difficulty: 1, items: four([['Which word matches 🍎?', 'Apple', ['Apple', 'Ball', 'Cup']], ['Which word matches ⚽?', 'Ball', ['Chair', 'Ball', 'Cup']], ['Which word matches 🥛?', 'Cup', ['Cup', 'Apple', 'Chair']], ['Which word matches 🪑?', 'Chair', ['Ball', 'Chair', 'Apple']]]) },
  { key: 'counting', title: 'Count the Objects', category: 'Basic mathematics', objective: 'Count groups of objects from one to five.', instructions: 'Count the objects. Choose how many you see.', version: '1.0', difficulty: 1, items: four([['🍎 🍎', '2', ['1', '2', '3']], ['⭐ ⭐ ⭐', '3', ['2', '3', '4']], ['🐟 🐟 🐟 🐟', '4', ['3', '4', '5']], ['🌼 🌼 🌼 🌼 🌼', '5', ['3', '4', '5']]]) },
  { key: 'vocabulary', title: 'Word Explorer', category: 'Language and communication', objective: 'Recognize common words paired with pictures.', instructions: 'Choose the word you see in the picture.', version: '1.0', difficulty: 1, items: four([['🐱', 'Cat', ['Cat', 'Sun', 'Book']], ['☀️', 'Sun', ['Cup', 'Sun', 'Tree']], ['📘', 'Book', ['Ball', 'Book', 'Fish']], ['🌳', 'Tree', ['Tree', 'Shoe', 'Car']]]) },
  { key: 'memory-pairs', title: 'Memory and Recognition', category: 'Memory and recognition', objective: 'Recognize familiar images shown one at a time.', instructions: 'Look carefully, then choose the picture you saw.', version: '1.0', difficulty: 1, items: four([['Find the picture you saw: 🍎', 'Apple', ['Apple', 'Ball', 'Fish']], ['Find the picture you saw: 🐟', 'Fish', ['Sun', 'Fish', 'Book']], ['Find the picture you saw: ⭐', 'Star', ['Star', 'Cup', 'Tree']], ['Find the picture you saw: 🚗', 'Car', ['Car', 'Apple', 'Sun']]]) },
  { key: 'sequencing', title: 'Sequence Completion', category: 'Problem solving', objective: 'Complete a simple repeating pattern.', instructions: 'Look at the pattern. Choose what comes next.', version: '1.0', difficulty: 1, items: four([['🔴 🔵 🔴 🔵 ?', '🔴', ['🔴', '🔵', '🟢']], ['⭐ 🌙 ⭐ 🌙 ?', '⭐', ['🌙', '⭐', '☀️']], ['🍎 🍌 🍎 🍌 ?', '🍎', ['🍌', '🍎', '🍇']], ['⬜ ⬛ ⬜ ⬛ ?', '⬜', ['⬛', '⬜', '🔺']]]) },
  { key: 'daily-routine', title: 'Daily Routine Ordering', category: 'Daily living skills', objective: 'Identify a useful order for familiar daily routines.', instructions: 'Choose what usually happens first in this routine.', version: '1.0', difficulty: 1, items: four([['Before brushing teeth, what do you do?', 'Get a toothbrush', ['Get a toothbrush', 'Go to sleep', 'Eat lunch']], ['Before putting on shoes, what do you do?', 'Put on socks', ['Go outside', 'Put on socks', 'Take a bath']], ['Before eating, what helps keep hands clean?', 'Wash hands', ['Wash hands', 'Watch TV', 'Put on shoes']], ['At bedtime, what can you do?', 'Put on pajamas', ['Have breakfast', 'Put on pajamas', 'Go to school']]]) },
  { key: 'shapes', title: 'Shape Recognition', category: 'Visual perception', objective: 'Recognize common geometric shapes.', instructions: 'Choose the name of the shape shown.', version: '1.0', difficulty: 1, items: four([['🔺', 'Triangle', ['Circle', 'Triangle', 'Square']], ['🟦', 'Square', ['Square', 'Star', 'Circle']], ['⚪', 'Circle', ['Triangle', 'Circle', 'Rectangle']], ['▰', 'Rectangle', ['Square', 'Rectangle', 'Circle']]]) },
  { key: 'colors', title: 'Colour Recognition', category: 'Visual perception', objective: 'Recognize and name common colours.', instructions: 'Choose the colour named in the question.', version: '1.0', difficulty: 1, items: four([['Find red', '🔴', ['🔵', '🔴', '🟢']], ['Find blue', '🔵', ['🟡', '🔵', '🔴']], ['Find green', '🟢', ['🟣', '🟢', '🟠']], ['Find yellow', '🟡', ['🟢', '🟡', '🔵']]]) },
  { key: 'alphabet', title: 'Alphabet Recognition', category: 'Language and communication', objective: 'Recognize uppercase letters.', instructions: 'Choose the letter named in the question.', version: '1.0', difficulty: 1, items: four([['Find letter A', 'A', ['A', 'B', 'C']], ['Find letter B', 'B', ['C', 'B', 'D']], ['Find letter C', 'C', ['A', 'D', 'C']], ['Find letter D', 'D', ['B', 'D', 'A']]]) },
  { key: 'object-identification', title: 'Object Identification', category: 'Daily living skills', objective: 'Identify familiar objects and their everyday use.', instructions: 'Choose the object that can do the job described.', version: '1.0', difficulty: 1, items: four([['What can help you drink water?', '🥤 Cup', ['🥤 Cup', '🪑 Chair', '📘 Book']], ['What can you use to read?', '📘 Book', ['🍎 Apple', '📘 Book', '⚽ Ball']], ['What can you sit on?', '🪑 Chair', ['🪑 Chair', '🥛 Cup', '🍌 Banana']], ['What can you kick or throw?', '⚽ Ball', ['📕 Book', '🍽️ Plate', '⚽ Ball']]]) },
  {
    key: 'nature-sort', title: 'Nature Explorer', category: 'Discovery garden', objective: 'Explore living things and notice where they belong.', instructions: 'Choose a nature object, then explore the garden places where it can live or grow. You can tap an object and then tap a place, or drag it there.', version: '2.0', difficulty: 1, experience: 'explore',
    totalItems: 8, items: [],
  },
  {
    key: 'story-next', title: 'Mina’s Garden Story', category: 'Story garden', objective: 'Follow a story and choose how Mina’s adventure continues.', instructions: 'Listen to the story, then choose what Mina could do. There can be more than one way to imagine a story.', version: '2.0', difficulty: 1, experience: 'story',
    items: [
      { scene: 'Mina finds a small seed beside the garden path.', prompt: 'What could Mina do with the seed?', answer: 'Plant it in the soil', options: ['Plant it in the soil', 'Put it in her shoe', 'Hide it under a book'] },
      { scene: 'Mina puts the seed in soft soil and gives it a little water.', prompt: 'What might help the seed next?', answer: 'A little sunlight', options: ['A little sunlight', 'A heavy rock', 'A closed box'] },
      { scene: 'A tiny green shoot appears after some time.', prompt: 'What does Mina notice?', answer: 'A small plant is growing', options: ['A small plant is growing', 'A fish is swimming', 'A star is shining'] },
      { scene: 'Mina visits the garden again and sees the plant has grown.', prompt: 'How might Mina feel?', answer: 'Proud and curious', options: ['Proud and curious', 'Angry at the plant', 'Ready to throw it away'] },
    ],
  },
  {
    key: 'color-lab', title: 'Colour Mixing Lab', category: 'Discovery laboratory', objective: 'Mix colours and observe how a new colour appears.', instructions: 'Choose two paint colours and mix them. You can make a prediction first, then reveal and compare.', version: '2.0', difficulty: 1, experience: 'experiment',
    items: [
      { visual: '🔵 + 🟡', prompt: 'What colour might blue and yellow make?', answer: 'Green', options: ['Green', 'Purple', 'Orange'], reveal: 'When blue and yellow paint mix, they can make green.' },
      { visual: '🔴 + 🟡', prompt: 'What colour might red and yellow make?', answer: 'Orange', options: ['Green', 'Orange', 'Blue'], reveal: 'When red and yellow paint mix, they can make orange.' },
      { visual: '🔴 + 🔵', prompt: 'What colour might red and blue make?', answer: 'Purple', options: ['Purple', 'Green', 'Yellow'], reveal: 'When red and blue paint mix, they can make purple.' },
    ],
  },
  {
    key: 'creative-canvas', title: 'Make a Picture', category: 'Creativity', objective: 'Explore colours and shapes by making a picture.', instructions: 'Draw with your finger, mouse or the shape buttons. Save your picture when you are ready.', version: '1.0', difficulty: 1, experience: 'creative', items: [],
  },
  {
    key: 'money-smart', title: 'Neighbourhood Market', category: 'Everyday independence', objective: 'Explore a practice shop and make choices within a simple budget.', instructions: 'Use practice coins to explore the market. Add things you would like, watch your budget change and remove an item whenever you want.', version: '2.0', difficulty: 2, experience: 'simulate', totalItems: 4,
    items: [
      { scene: 'You have a practice budget of ₹50. A notebook costs ₹30.', prompt: 'How much would remain?', answer: '₹20', options: ['₹10', '₹20', '₹30'] },
      { scene: 'You want a snack for ₹25 and a drink for ₹15. Your practice budget is ₹50.', prompt: 'How much would you spend altogether?', answer: '₹40', options: ['₹30', '₹40', '₹50'] },
      { scene: 'A toy costs ₹60. Your practice budget is ₹50.', prompt: 'What is a careful next step?', answer: 'Wait and check with my adult', options: ['Wait and check with my adult', 'Pay more than I have', 'Leave without telling anyone'] },
    ],
  },
  {
    key: 'travel-planner', title: 'Plan a Safe Trip', category: 'Everyday independence', objective: 'Choose helpful steps for a familiar trip with a trusted adult.', instructions: 'Think about safe travel steps. Follow the support plan made with your caregiver.', version: '1.0', difficulty: 2, experience: 'scenario',
    items: [
      { scene: 'You are getting ready to travel with someone you trust.', prompt: 'What is helpful to check first?', answer: 'Where we are going together', options: ['Where we are going together', 'Walk away alone', 'Ignore the agreed plan'] },
      { scene: 'You reach a busy crossing with your trusted adult.', prompt: 'What is a safe next step?', answer: 'Wait and cross together when ready', options: ['Wait and cross together when ready', 'Run across alone', 'Look only at a phone'] },
      { scene: 'You feel unsure where to go next.', prompt: 'Who can you ask for help?', answer: 'My trusted adult', options: ['My trusted adult', 'A stranger who calls me over', 'Nobody, even if I need help'] },
    ],
  },
  {
    key: 'workday-planner', title: 'Get Ready for a Task', category: 'Everyday independence', objective: 'Practice preparing for a familiar work or home task.', instructions: 'Choose a helpful next step. Tasks and supports can be adapted to your own goals.', version: '1.0', difficulty: 2, experience: 'scenario',
    items: [
      { scene: 'You are about to water the plants as one of your tasks.', prompt: 'What could you prepare?', answer: 'A watering can and the plants', options: ['A watering can and the plants', 'A pillow and a blanket', 'A toy and a book'] },
      { scene: 'You have finished the task and are not sure what comes next.', prompt: 'What is a useful step?', answer: 'Check my plan or ask for help', options: ['Check my plan or ask for help', 'Hide the task list', 'Guess and rush'] },
      { scene: 'You need more time to finish a task.', prompt: 'What can you do?', answer: 'Tell my support person', options: ['Tell my support person', 'Leave without telling anyone', 'Give up without asking'] },
    ],
  },
];

activities.push({ key: 'pattern-builder', title: 'Build a Garden Path', category: 'Building and patterns', objective: 'Arrange pieces to make a repeating path.', instructions: 'Choose a tile, then tap a space to place it. You can also drag tiles. Try your own pattern.', version: '1.0', difficulty: 1, experience: 'build', totalItems: 6, items: [] });
activities.push({ key: 'rhythm-studio', title: 'Rhythm Studio', category: 'Creative studio', objective: 'Listen, watch and repeat a gentle rhythm.', instructions: 'Watch the light pulses and tap the large pad to make a rhythm. No camera is used.', version: '1.0', difficulty: 1, experience: 'move', totalItems: 8, items: [] });
activities.push({
  key: 'greeting-circle', title: 'Hello, Neighbour', category: 'Social understanding', objective: 'Choose a kind way to greet someone and notice how they might feel.', instructions: 'Read the small scene. Choose a response. There is no timer.', version: '1.0', difficulty: 1, experience: 'scenario',
  items: [
    { scene: 'A classmate waves at you in the morning.', prompt: 'What could you do?', answer: 'Wave and say hello', options: ['Wave and say hello', 'Turn away without a word', 'Shout their name very loudly'] },
    { scene: 'Your friend looks quiet and is sitting alone.', prompt: 'What is a gentle choice?', answer: 'Ask if they want company', options: ['Ask if they want company', 'Laugh at them', 'Take their things'] },
    { scene: 'Someone says “thank you” after you help.', prompt: 'What can you say back?', answer: 'You are welcome', options: ['You are welcome', 'Go away', 'Nothing, and walk off'] },
  ],
});
activities.push({
  key: 'device-care', title: 'Device Care', category: 'Digital discovery', objective: 'Practise safe, calm choices when using a shared device.', instructions: 'Choose a careful next step. A trusted adult can help.', version: '1.0', difficulty: 1, experience: 'scenario',
  items: [
    { scene: 'A message from someone you do not know asks for your photo.', prompt: 'What should you do?', answer: 'Tell a trusted adult and do not send it', options: ['Tell a trusted adult and do not send it', 'Send the photo', 'Reply with your address'] },
    { scene: 'The tablet is getting hot and you feel unsure.', prompt: 'What is a safe step?', answer: 'Stop and ask for help', options: ['Stop and ask for help', 'Hide the tablet', 'Keep tapping faster'] },
    { scene: 'You want a break from the screen.', prompt: 'What can you do?', answer: 'Pause and do something away from the screen', options: ['Pause and do something away from the screen', 'Turn the sound as high as it goes', 'Ignore a tired feeling'] },
  ],
});
activities.push({
  key: 'handwash-sequence', title: 'Handwashing Order', category: 'Everyday independence', objective: 'Place familiar handwashing steps in a useful order.', instructions: 'Tap the steps in the order you would wash your hands. You can reset and try again.', version: '1.0', difficulty: 1, experience: 'sequence',
  items: [{ prompt: 'Order the handwashing steps.', answer: 'Wet hands|Add soap|Rub hands|Rinse|Dry', options: ['Wet hands', 'Add soap', 'Rub hands', 'Rinse', 'Dry'] }],
});

export function getActivity(key: string) {
  return activities.find((activity) => activity.key === key) ?? null;
}
