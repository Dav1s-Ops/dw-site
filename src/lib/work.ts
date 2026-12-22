import type { CollectionEntry } from "astro:content";

export const ERAS = {
  audio: { label: 'Era 01 Signal', legend: 'Era 01 Signal · audio', color: '#8159ff' },
  code: { label: 'Era 02 Code', legend: 'Era 02 Code · software', color: '#0dae5e' }
} as const;
export type Era = keyof typeof ERAS;

const CODE_ERA = new Date('2023-01-01');

const years = (d: Date) => d.getUTCFullYear() + d.getUTCMonth() / 12;

export type Node = ReturnType<typeof buildTrace>['nodes'][number];

export function buildTrace(entries: CollectionEntry<'work'>[], now = new Date()) {
  const jobs = entries.map((e) => e.data).sort((a, b) => a.start.valueOf() - b.start.valueOf());
  const t0 = Math.floor(years(jobs[0].start));
  const t1 = Math.floor(years(now)) + 1;
  const pct = (y: number) => ((y - t0) / (t1 - t0)) * 100;

  const nodes = jobs.map((job, i) => {
    const era: Era = job.start < CODE_ERA ? 'audio' : 'code';
    const num = String(i + 1).padStart(2, '0');

    return {
      ...job,
      i,
      num,
      era,
      color: ERAS[era].color,
      current: !job.end,
      host: job.website ? new URL(job.website).host.replace(/^ww\./, '') : '',
    };
  });

  return { nodes, from: t0 }
}