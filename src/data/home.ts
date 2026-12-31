import type { IconType } from 'react-icons';
import { FaLinkedin } from 'react-icons/fa6';
import { SiGithub, SiSoundcloud, SiDiscogs } from 'react-icons/si';
import { MoxfieldIcon } from '@/components/home/MoxfieldIcon';

import type { Category } from '@/lib/categories';

export const ROLES: { title: string; category: Category }[] = [
  { title: 'Fullstack Developer', category: 'fullstack' },
  { title: 'UI/UX Designer', category: 'frontend' },
  { title: 'Backend Engineer', category: 'backend' },
  { title: 'Graphic Designer', category: 'hobbies' },
  { title: 'Pizza Fanatic 🍕', category: 'personal' },
  { title: 'Audio Engineer', category: 'music' },
  { title: 'Frontend Engineer', category: 'frontend' },
  { title: 'Commander Player', category: 'hobbies' },
  { title: 'Producer', category: 'music' },
  { title: 'Striker ⚽️', category: 'hobbies' },
  { title: 'Platform Engineer', category: 'backend' },
  { title: 'DJ', category: 'music' },
  { title: 'JSON Wrangler', category: 'backend' },
  { title: 'Home Cook', category: 'hobbies' },
  { title: 'Chihuahua Dad 🐾', category: 'personal' },
  { title: 'Bug Squasher', category: 'fullstack' },
  { title: 'Planeswalker', category: 'hobbies' },
  { title: 'Sound Designer', category: 'music' },
];

export const LINKS: { label: string; href: string; host: string; Icon: IconType }[] = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/davis-weimer',
    host: 'linkedin.com/in/davis-weimer',
    Icon: FaLinkedin,
  },
  { label: 'GitHub', href: 'https://github.com/Dav1s-Ops', host: 'github.com/Dav1s-Ops', Icon: SiGithub },
  {
    label: 'SoundCloud',
    href: 'https://soundcloud.com/berrik/popular-tracks',
    host: 'soundcloud.com/berrik',
    Icon: SiSoundcloud,
  },
  {
    label: 'Moxfield',
    href: 'https://moxfield.com/users/berrik2d',
    host: 'moxfield.com/users/berrik2d',
    Icon: MoxfieldIcon,
  },
  {
    label: 'Discogs',
    href: 'https://www.discogs.com/user/BerrikDub',
    host: 'discogs.com/user/BerrikDub',
    Icon: SiDiscogs,
  },
];
