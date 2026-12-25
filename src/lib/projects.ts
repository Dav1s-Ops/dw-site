import type { CollectionEntry } from 'astro:content';

export const CLEARANCE = {
  open: { label: 'Open', band: 'Open · public uplink', signal: 'Signal OK', color: '#0dae5e' },
  classified: { label: 'Classified', band: 'Classified · NDA', signal: 'Decrypted', color: '#f42053' },
  archive: { label: 'Archived', band: 'Archived · read-only', signal: 'Cold storage', color: '#8159ff' },
  dev: { label: 'In dev', band: 'In dev · no uplink yet', signal: 'Compiling', color: '#f0aa05' },
} as const;
export type Clearance = keyof typeof CLEARANCE;
export type Filter = 'all' | Clearance;

const SCHEMATIC: Record<Clearance, string> = {
  open: 'you are here',
  classified: 'source withheld',
  archive: 'archived',
  dev: 'compiling',
};

const pad = (n: number) => String(n).padStart(2, '0');
const host = (href: string) => new URL(href).host.replace(/^www\./, '');
const r1 = (n: number) => Math.round(n * 10) / 10;

function diagram(stack: string[]) {
  const n = stack.length;
  return stack.map((label, k) => {
    const a = -Math.PI / 2 + Math.PI / n + (2 * Math.PI * k) / n;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const x = 300 + 170 * cos;
    const y = 70 + 46 * sin;
    const side = cos > 0.3 ? 1 : cos < -0.3 ? -1 : 0; // right, left, or top/bottom
    return {
      label,
      x: r1(x),
      y: r1(y),
      d: `M${r1(x)} ${r1(y - 6)}l6 6-6 6-6-6z`, // a 12px diamond centered on the point
      anchor: (side > 0 ? 'start' : side < 0 ? 'end' : 'middle') as 'start' | 'end' | 'middle',
      lx: r1(x + side * 12),
      ly: r1(side ? y + 4 : sin < 0 ? y - 11 : y + 20),
    };
  });
}

export function buildArchive(entries: CollectionEntry<'projects'>[]) {
  const total = pad(entries.length);
  const sorted = entries.map((e) => e.data).sort((a, b) => a.order - b.order);

  const files = sorted.map((p, i) => {
    const classified = p.clearance === 'classified';
    return {
      ...p,
      i,
      num: pad(i + 1),
      total,
      ...CLEARANCE[p.clearance],
      links: p.links.map((l) => ({ ...l, host: host(l.href) })),
      stamp: classified ? 'Classified' : p.stamp,
      caption: p.image
        ? `IMG // ${p.links[0] ? host(p.links[0].href) : p.code}`
        : `Stack schematic // ${SCHEMATIC[p.clearance]}`,
      nodes: p.image ? [] : diagram(p.stack),
      aria: `File ${i + 1} of ${entries.length}: ${p.title}, ${CLEARANCE[p.clearance].label}`,
    };
  });

  const count = (k: Filter) => pad(k === 'all' ? files.length : files.filter((f) => f.clearance === k).length);
  const filters = [
    { key: 'all' as Filter, label: 'All', color: '#f5f5f5', count: count('all') },
    ...(Object.keys(CLEARANCE) as Clearance[]).map((k) => ({
      key: k as Filter,
      label: CLEARANCE[k].label,
      color: CLEARANCE[k].color,
      count: count(k),
    })),
  ];

  const index =
    `Index · ${files.length} files · ` +
    filters
      .slice(1)
      .map((f) => `${f.count} ${f.label}`)
      .join(' · ');

  return { files, filters, index };
}

/** A file as the island receives it: the screenshot is already an optimized URL. */
export type ProjectFile = Omit<ReturnType<typeof buildArchive>['files'][number], 'image'> & { image?: string };
export type FilterChip = ReturnType<typeof buildArchive>['filters'][number];
