export const NAV = [
    { key: 'home', href: '/', label: 'Home', node: 1 },
    { key: 'work', href: '/work', label: 'Work', node: 2 },
    { key: 'projects', href: '/projects', label: 'Projects', node: 3 },
    { key: 'blog', href: '/blog', label: 'Blog', node: 4 },
    { key: 'contact', href: '/contact', label: 'Contact', node: 5 },
] as const;

export type NavKey = (typeof NAV)[number]['key'];

export function sectionFor(path: string): NavKey {
    const hit = [...NAV].reverse().find((n) => (n.href === '/' ? path === '/' : path.startsWith(n.href)));
    return hit?.key ?? 'home';
}