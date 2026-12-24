// Which icon each `stack` name in work.yaml uses. The files live in public/skills/
// and come from github.com/tandpfun/skill-icons (MIT). A name that isn't here shows as a text chip.
const ICONS: Record<string, string> = {
  Ruby: 'ruby',
  Rails: 'rails',
  JS: 'js',
  React: 'react',
  GraphQL: 'graphql',
  Git: 'git',
  Redis: 'redis',
  AWS: 'aws',
  Docker: 'docker',
  Tailwind: 'tailwind',
  Heroku: 'heroku',
  'C#': 'cs',
  '.NET': 'dotnet',
  Linux: 'linux',
  MongoDB: 'mongodb',
  GCP: 'gcp',
  Azure: 'azure',
  Kubernetes: 'kubernetes',
};

export const skillIcon = (name: string) => (ICONS[name] ? `/skills/${ICONS[name]}.svg` : null);
