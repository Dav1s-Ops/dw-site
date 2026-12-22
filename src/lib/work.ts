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
  const rows: number[] = [];

  const nodes = jobs.map((job, i) => {
    const start = years(job.start);
    const end = years(job.end ?? now);
    const months = Math.max(1, Math.round((end - start) * 12));
    let row = 0;
    while (rows[row] != null && rows[row] > start + 0.01) row++;
    rows[row] = end;

    const era: Era = job.start < CODE_ERA ? 'audio' : 'code';
    const y0 = job.start.getUTCFullYear();
    const y1 = (job.end ?? now).getUTCFullYear();
    const num = String(i + 1).padStart(2, '0');

    return {
      ...job,
      i,
      num,
      era,
      color: ERAS[era].color,
      current: !job.end,
      host: job.website ? new URL(job.website).host.replace(/^www\./, '') : '',
      pos: (i / (jobs.length - 1)) * 100,
      align: i < 2 ? 'left' : i > jobs.length - 3 ? 'right' : 'center',
      year: job.end ? String(y0) : 'NOW',
      range: !job.end ? `${y0} - now` : y0 === y1 ? String(y0) : `${y0} - ${y1}`,
      duration: !job.end ? 'Current' : months < 12 ? `${months} mo` : `${Math.round(months / 12)} yr${months >= 18 ? 's' : ''}`,
      lit: Math.max(1, Math.min(12, Math.ceil(months / 4))),
      span: { left: pct(start), width: Math.max(0.8, pct(end) - pct(start) - 0.35), row },
    };
  });
  const ticks = Array.from({ length: t1 - t0 + 1 }, (_, k) => ({
    left: pct(t0 + k),
    label: k === t1 - t0 ? '' : `'${String(t0 + k).slice(2)}`,
  }));

  const eras = (Object.keys(ERAS) as Era[]).map((era) => {
    const inEra = nodes.filter((n) => n.era === era);
    const left = Math.min(...inEra.map((n) => n.span.left));
    const right = Math.max(...inEra.map((n) => n.span.left + n.span.width));
    return { era, ...ERAS[era], left, width: right - left };
  });

  const lastAudio = nodes.findLast((n) => n.era === 'audio')?.pos ?? 0;
  const firstCode = nodes.find((n) => n.era === 'code')?.pos ?? 100;
  const trace = `linear-gradient(90deg, ${ERAS.audio.color} ${lastAudio}%, ${ERAS.code.color} ${firstCode}%)`;

  return { nodes, ticks, eras, trace, from: t0 }
}