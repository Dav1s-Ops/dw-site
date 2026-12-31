export const CATEGORIES = {
  frontend: {
    label: 'Frontend',
    color: '#30c2f6',
    text: 'text-electro-blue',
    bg: 'bg-electro-blue',
    hover: 'hover:bg-electro-blue/50',
    glow: 'shadow-glow-blue',
  },
  backend: {
    label: 'Backend',
    color: '#f0aa05',
    text: 'text-electro-yellow',
    bg: 'bg-electro-yellow',
    hover: 'hover:bg-electro-yellow/50',
    glow: 'shadow-glow-yellow',
  },
  fullstack: {
    label: 'Fullstack',
    color: '#0dae5e',
    text: 'text-electro-green',
    bg: 'bg-electro-green',
    hover: 'hover:bg-electro-green/50',
    glow: 'shadow-glow-green',
  },
  hobbies: {
    label: 'Hobbies',
    color: '#f42053',
    text: 'text-electro-red',
    bg: 'bg-electro-red',
    hover: 'hover:bg-electro-red/50',
    glow: 'shadow-glow-red',
  },
  music: {
    label: 'Music',
    color: '#8159ff',
    text: 'text-electro-purple',
    bg: 'bg-electro-purple',
    hover: 'hover:bg-electro-purple/50',
    glow: 'shadow-glow-purple',
  },
  personal: {
    label: 'Personal',
    color: '#f68c30',
    text: 'text-electro-orange',
    bg: 'bg-electro-orange',
    hover: 'hover:bg-electro-orange/50',
    glow: 'shadow-glow-orange',
  },
} as const;

export type Category = keyof typeof CATEGORIES;
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as [Category, ...Category[]];
