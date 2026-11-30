import type { LucideIcon } from 'lucide-react';
import { BookOpen, Heart, Leaf, Palette, Puzzle, Sparkles, Waves } from 'lucide-react';

export type LearningDestination = {
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  objective: string;
  tone: string;
  artMark: string;
  icon: LucideIcon;
  activityKeys: string[];
};

export const destinations: LearningDestination[] = [
  { slug: 'wonder-garden', title: 'Wonder Garden', shortDescription: 'Plants, animals and the natural world', description: 'Look closely at familiar things in nature. Notice colours, shapes and objects, and take time to explore one detail at a time.', objective: 'Practise observation, recognition and describing familiar things.', tone: 'garden', artMark: '✿', icon: Leaf, activityKeys: ['nature-sort', 'object-identification'] },
  { slug: 'story-village', title: 'Story Village', shortDescription: 'Words, stories and communication', description: 'Explore familiar words and simple sequences. Listen, look and choose what helps a story make sense.', objective: 'Practise vocabulary, early literacy and ordering events.', tone: 'story', artMark: 'Aa', icon: BookOpen, activityKeys: ['story-next', 'vocabulary', 'alphabet'] },
  { slug: 'little-scientists-lab', title: 'Little Scientists’ Lab', shortDescription: 'Numbers, patterns and discoveries', description: 'Try small thinking challenges by counting, comparing and noticing how things fit together.', objective: 'Practise counting, visual recognition and making a choice.', tone: 'science', artMark: '✦', icon: Sparkles, activityKeys: ['color-lab', 'counting', 'shapes'] },
  { slug: 'creativity-studio', title: 'Creativity Studio', shortDescription: 'Shapes, colours and visual ideas', description: 'Notice how colours and shapes can be explored in different ways. There is no time limit and trying again is part of making.', objective: 'Practise visual perception and creative recognition.', tone: 'creative', artMark: '◒', icon: Palette, activityKeys: ['creative-canvas', 'shapes', 'colors'] },
  { slug: 'everyday-heroes', title: 'Everyday Heroes', shortDescription: 'Useful objects and daily routines', description: 'Explore familiar routines and objects that can support daily participation and independence.', objective: 'Practise recognizing everyday objects and ordering familiar routines.', tone: 'everyday', artMark: '✓', icon: Heart, activityKeys: ['daily-routine', 'object-identification'] },
  { slug: 'rhythm-and-movement', title: 'Rhythm & Movement', shortDescription: 'Gentle pauses and body awareness', description: 'Take a calm pause, stretch only if it feels comfortable, or follow a simple breathing rhythm. Stop whenever you wish.', objective: 'Offer an optional, non-clinical movement and breathing break.', tone: 'rhythm', artMark: '≈', icon: Waves, activityKeys: [] },
  { slug: 'discovery-ocean', title: 'Discovery Ocean', shortDescription: 'Sea life, memory and visual clues', description: 'Look for familiar pictures and visual clues. Take time to notice what is the same and what is different.', objective: 'Practise visual matching and remembering familiar pictures.', tone: 'ocean', artMark: '〜', icon: Waves, activityKeys: ['picture-match', 'memory-pairs'] },
  { slug: 'puzzle-mountain', title: 'Puzzle Mountain', shortDescription: 'Patterns, memory and problem-solving', description: 'Try a small puzzle, notice a pattern and choose what could come next. Hints are always available.', objective: 'Practise memory, sequencing and simple problem-solving.', tone: 'puzzle', artMark: '◇', icon: Puzzle, activityKeys: ['sequencing', 'memory-pairs', 'counting'] },
];

export function getDestination(slug: string): LearningDestination | undefined {
  return destinations.find((destination) => destination.slug === slug);
}
