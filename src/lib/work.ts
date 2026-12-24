import type { CollectionEntry } from "astro:content";

export const ERAS = {
  audio: { label: 'Era 01 Signal', legend: 'Era 01 Signal · audio', color: '#8159ff' },
  code: { label: 'Era 02 Code', legend: 'Era 02 Code · software', color: '#0dae5e' }
} as const;
export type Era = keyof typeof ERAS;

/** Jobs marked `side: true` in work.yaml: part of the timeline, but not of either craft. */
export const SIDE = { label: 'Side job', legend: 'Side job', color: '#f0aa05' } as const;

const CODE_ERA = new Date('2023-01-01');

const years = (d: Date) => d.getUTCFullYear() + d.getUTCMonth() / 12;

/** Months since year 0, so month math is plain subtraction. */
const monthIndex = (d: Date) => d.getUTCFullYear() * 12 + d.getUTCMonth();

/** 5 → "5 mo", 14 → "1 yr 2 mo", 24 → "2 yrs". */
const formatMonths = (m: number) => {
  const y = Math.floor(m / 12);
  const mo = m % 12;
  return [y && `${y} yr${y > 1 ? 's' : ''}`, mo && `${mo} mo`].filter(Boolean).join(' ');
};

const monthLabel = (d: Date) =>
  `${d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })} '${String(d.getUTCFullYear()).slice(2)}`;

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
    let row = 0;
    while (rows[row] != null && rows[row] > start + 0.01) row++;
    rows[row] = end;

    const era: Era = job.start < CODE_ERA ? 'audio' : 'code';
    const y0 = job.start.getUTCFullYear();
    const y1 = (job.end ?? now).getUTCFullYear();
    // Every month you worked there, counting both the first and the last.
    const m0 = monthIndex(job.start);
    const m1 = monthIndex(job.end ?? now);
    const num = String(i + 1).padStart(2, '0');

    return {
      ...job,
      i,
      num,
      era,
      color: job.side ? SIDE.color : ERAS[era].color,
      label: job.side ? SIDE.label : ERAS[era].label,
      current: !job.end,
      host: job.website ? new URL(job.website).host.replace(/^www\./, '') : '',
      pos: (i / (jobs.length - 1)) * 100,
      year: job.end ? String(y0) : 'NOW',
      range: !job.end ? `${y0} - now` : y0 === y1 ? String(y0) : `${y0} - ${y1}`,
      duration: formatMonths(m1 - m0 + 1),
      // The duration strip: one cell per month from the first to the last. `true` marks a January, where a new year starts.
      strip: {
        from: monthLabel(job.start),
        to: job.end ? monthLabel(job.end) : 'Now',
        months: Array.from({ length: m1 - m0 + 1 }, (_, k) => k > 0 && (m0 + k) % 12 === 0),
      },
      span: { left: pct(start), width: Math.max(0.8, pct(end) - pct(start) - 0.35), row },
    };
  });
  const ticks = Array.from({ length: t1 - t0 + 1 }, (_, k) => ({
    left: pct(t0 + k),
    label: k === t1 - t0 ? '' : `'${String(t0 + k).slice(2)}`,
  }));

  // Era brackets: the first runs up to CODE_ERA, the second from there to today, so they always meet.
  const handover = pct(years(CODE_ERA));
  const bounds = { audio: [nodes[0].span.left, handover - 0.35], code: [handover, pct(years(now))] };
  const eras = (Object.keys(ERAS) as Era[]).map((era) => {
    const [left, right] = bounds[era];
    return { era, ...ERAS[era], left, width: right - left };
  });

  const lastAudio = nodes.findLast((n) => n.era === 'audio')?.pos ?? 0;
  const firstCode = nodes.find((n) => n.era === 'code')?.pos ?? 100;
  const trace = `linear-gradient(90deg, ${ERAS.audio.color} ${lastAudio}%, ${ERAS.code.color} ${firstCode}%)`;

  return { nodes, ticks, eras, trace, from: t0 }
}