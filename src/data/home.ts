import type { IconType } from 'react-icons';
import { FaLinkedin } from 'react-icons/fa6';
import { SiGithub, SiSoundcloud, SiDiscogs } from 'react-icons/si';
import { MoxfieldIcon } from '@/components/home/MoxfieldIcon';

import type { Category } from '@/lib/categories';

export const ROLES: { title: string; category: Category }[] = [
  { title: 'Fullstack Developer', category: 'fullstack' },
  { title: 'UI/UX Designer', category: 'frontend' },
  { title: 'Backend Engineer', category: 'backend' },
  { title: 'Graphic Designer', category: 'personal' },
  { title: 'Audio Engineer', category: 'music' },
  { title: 'Producer', category: 'music' },
  { title: 'Frontend Engineer', category: 'frontend' },
  { title: 'DJ', category: 'music' },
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
