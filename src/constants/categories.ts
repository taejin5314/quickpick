import { Category } from '../types';

export const CATEGORIES: Category[] = [
  {
    id: 'food',
    label: 'Food',
    emoji: '🍽',
    available: true,
    description: 'Find the best nearby restaurants',
  },
  {
    id: 'webtoons',
    label: 'Webtoons',
    emoji: '📖',
    available: false,
    description: 'Discover what to read next',
  },
  {
    id: 'weekend',
    label: 'Weekend',
    emoji: '🌿',
    available: false,
    description: 'Plan your weekend activities',
  },
  {
    id: 'gifts',
    label: 'Gifts',
    emoji: '🎁',
    available: false,
    description: 'Find the right gift faster',
  },
];
