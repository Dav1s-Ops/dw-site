import { useEffect, useRef, useState } from 'react';
import { type Node } from '@/lib/work';
import { skillIcon } from '@/lib/skills';
import { gsap, useGSAP, reducedMotion, canHover } from '@/lib/motion';
import { sfx } from '@/stores/sound';
import { $readout } from '@/stores/hud';
import {
  DESKTOP,
  PHONE,
  hideCards,
  stageIntro,
  openCard,
  closeCard,
  ghostIn,
  setRows,
  listIntro,
  openRow,
  closeRow,
} from './WorkTimeline.motion';
import { Arrow } from '../hud/parts';
import './work.css';

interface Props {
  nodes: Node[];
  ticks: { left: number; label: string }[];
  eras: { era: string; color: string; label: string; left: number; width: number }[];
  trace: string;
}

type Vars = React.CSSProperties & Record<`--${string}`, string>;

export function WorkTimeline({ nodes, ticks, eras, trace }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const last = nodes.length - 1;

  const [open, setOpen] = useState(last);
  const openRef = useRef(open);
  const [link, setLink] = useState<string | null>(null);
  const intro = useRef<gsap.core.Timeline>(null);

  const $ = (sel: string) => root.current!.querySelector(sel)!;
  const nodeEl = (i: number) => $(`.wk-nd[data-i="${i}"]`);
  const rowEl = (i: number) => $(`.wk-row[data-i="${i}"]`);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // The callback only runs when a condition matches, so phones need one of their own.
      mm.add({ desktop: DESKTOP, phone: PHONE, reduce: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
        if (conditions!.reduce) return; // CSS alone shows the open job
        if (conditions!.desktop) {
          hideCards($('.wk-stage'));
          intro.current = stageIntro($('.wk-stage'));
          intro.current.add(() => {
            if (openRef.current >= 0) openCard(nodeEl(openRef.current));
          }, 1.2);
        } else {
          setRows($('.wk-rail'), openRef.current);
          listIntro($('.wk-rail'));
        }
      });
    },
    { scope: root },
  );

  // Close the old job, open the new one.
  const select = contextSafe((i: number) => {
    const prev = openRef.current;
    if (i === prev) return;
    intro.current?.progress(1); // a click during the intro skips to its end first
    openRef.current = i;
    setOpen(i);
    if (reducedMotion()) return;

    if (window.matchMedia(DESKTOP).matches) {
      if (prev >= 0) closeCard(nodeEl(prev));
      if (i >= 0) {
        openCard(nodeEl(i));
        ghostIn($('.wk-ghost'));
      }
    } else {
      if (prev >= 0) closeRow(rowEl(prev));
      if (i >= 0) openRow(rowEl(i));
    }
  });

  // Desktop: hover opens (with a tick only when it changes), click confirms.
  const hover = (i: number) => {
    if (!canHover()) return;
    if (i !== openRef.current) sfx('focus');
    select(i);
  };

  // Phone: tapping the open row closes it.
  const toggle = (i: number) => {
    const closing = i === openRef.current;
    sfx(closing ? 'down' : 'select');
    select(closing ? -1 : i);
  };

  // ← → Home End move focus along the trace; focusing a node opens it.
  const onKey = (e: React.KeyboardEvent) => {
    const i = Math.max(0, openRef.current);
    const keys: Record<string, number> = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: last };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const n = Math.min(last, Math.max(0, keys[e.key]));
    root.current!.querySelector<HTMLElement>(`.wk-nd[data-i="${n}"] .wk-node`)?.focus();
  };

  useEffect(() => {
    const n = nodes[open];
    $readout.set(link ? `↗ ${link}` : n ? `N${n.num} → ${n.host}` : null);
  }, [open, link]);
  useEffect(() => () => $readout.set(null), []);

  const linkProps = (host: string) => ({
    onPointerEnter: () => {
      setLink(host);
      if (canHover()) sfx('focus');
    },
    onPointerLeave: () => setLink(null),
    onFocus: () => setLink(host),
    onBlur: () => setLink(null),
    onClick: () => sfx('select'),
  });

  const cur = nodes[open] ?? nodes[last];
  const label = (n: Node) => `${n.i + 1} of ${nodes.length}: ${n.title}, ${n.company}`;

  return (
    <div ref={root}>
      {/* ── Desktop: the horizontal stage ── */}
      <div data-hold className="wk-stage relative h-125 max-md:hidden" onKeyDown={onKey}>
        <div
          data-intro=""
          aria-hidden="true"
          className={`wk-ghost pointer-events-none absolute top-1 flex flex-col gap-1.5 ${cur.era === 'audio' ? 'right-7 items-end' : 'left-7'}`}
        >
          <span className="wk-ghost-num">{cur.num}</span>
          <span className="readout">
            Node {cur.num} / {nodes.length} · {cur.label}
          </span>
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 top-78.5 h-px bg-gray" />
        <div aria-hidden="true" className="wk-ticks absolute inset-x-0 top-77.75 h-1.75" />
        <div
          data-intro=""
          aria-hidden="true"
          className="wk-trace absolute inset-x-7 top-78.25 h-0.75"
          style={{ background: trace }}
        />
        <div aria-hidden="true" className="wk-packet absolute inset-x-7 top-77.75 h-1.75 overflow-hidden">
          <span />
        </div>
        <div className="wk-track absolute inset-x-7 inset-y-0">
          {nodes.map((n) => {
            const isOpen = n.i === open;
            return (
              <div
                key={n.i}
                data-i={n.i}
                className={`wk-nd ${n.edu ? 'wk-edu' : ''} ${isOpen ? 'is-open' : ''}`}
                style={{ left: `${n.pos}%`, '--pos': String(n.pos), '--c': n.color } as Vars}
              >
                <span data-intro="" className="wk-lead" />
                <button
                  data-intro=""
                  className="wk-node"
                  type="button"
                  aria-label={label(n)}
                  aria-expanded={isOpen}
                  aria-controls={`wk-card-${n.i}`}
                  onPointerEnter={() => hover(n.i)}
                  onFocus={() => select(n.i)}
                  onClick={() => {
                    sfx('select');
                    select(n.i);
                  }}
                >
                  <svg className="wk-ring" viewBox="0 0 40 40" aria-hidden="true">
                    <circle cx="20" cy="20" r="18" />
                  </svg>
                  {n.current && (
                    <svg className="wk-ping" viewBox="0 0 40 40" aria-hidden="true">
                      <circle cx="20" cy="20" r="10" />
                    </svg>
                  )}
                  <span className="wk-dot">
                    <i />
                  </span>
                </button>
                <span
                  data-intro=""
                  aria-hidden="true"
                  className="wk-year readout absolute top-6 -left-10 w-20 text-center"
                >
                  {n.year}
                </span>
                <div data-intro="" className="wk-cw" id={`wk-card-${n.i}`} role="region" aria-label={label(n)}>
                  <div className="cut bg-gray p-px">
                    <div className="cut relative flex flex-col gap-2.25 bg-ink-rise px-4.5 pt-4 pb-4.5">
                      <span className="wk-scan" aria-hidden="true" />
                      <div data-reveal className="readout flex justify-between gap-2.5">
                        <span>
                          N{n.num} // {n.code}
                          {n.edu && <b className="wk-tag">EDU</b>}
                          {n.current && <b className="wk-tag on">NOW</b>}
                        </span>
                        <span>{n.range}</span>
                      </div>
                      <h2 className="relative font-display text-lg/tight font-medium text-smoke">
                        <span className="opacity-0">{n.title}</span>
                        <span data-text={n.title} aria-hidden="true" className="absolute inset-0 overflow-hidden">
                          {n.title}
                        </span>
                      </h2>
                      {n.website && (
                        <a
                          data-reveal
                          className="hud-link inline-flex items-center gap-1.5 self-start pb-0.5"
                          href={n.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          {...linkProps(n.host)}
                        >
                          {n.company}
                          <Arrow />
                        </a>
                      )}
                      <p data-reveal className="text-[13px]/[1.55] text-gray-light">
                        {n.summary}
                      </p>
                      <Duration node={n} />
                      <Stack items={n.stack} />
                    </div>
                  </div>
                  <svg className="hud-brk tl" viewBox="0 0 34 34" aria-hidden="true">
                    <path d="M2 26V14L14 2h12" />
                  </svg>
                  <svg className="hud-brk br" viewBox="0 0 34 34" aria-hidden="true">
                    <path d="M32 8v12L20 32H8" />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
        {/* The timebase: the same jobs again, this time to scale. */}
        <div
          aria-hidden="true"
          className="cut absolute inset-x-3.5 top-92 bg-[linear-gradient(0deg,rgb(0_0_0/0.94),rgb(14_14_14/0.94))] px-3.5 pt-2.5 pb-3"
        >
          <div className="readout flex justify-between gap-5">
            <span>Timebase ≈ to scale</span>
          </div>
          <div className="relative mt-3 h-20">
            {nodes.map((n) => (
              <span
                key={n.i}
                data-intro=""
                className={`wk-span ${n.i === open ? 'on' : ''}`}
                style={
                  { left: `${n.span.left}%`, width: `${n.span.width}%`, top: n.span.row * 7, '--c': n.color } as Vars
                }
              />
            ))}
            <span className="absolute inset-x-0 top-6.5 h-px bg-gray" />
            {ticks.map((t) => (
              <span key={t.left} className="wk-tick" style={{ left: `${t.left}%` }}>
                <b>{t.label}</b>
              </span>
            ))}
            <span className="wk-playhead" style={{ left: `${cur.span.left}%` }} />
            {eras.map((e) => (
              <span
                key={e.era}
                data-intro=""
                className="wk-era"
                style={{ left: `${e.left}%`, width: `${e.width}%`, '--c': e.color } as Vars}
              >
                <b className="readout">{e.label}</b>
              </span>
            ))}
          </div>
        </div>
      </div>
      {/* ── Phone: newest first, one row open at a time ── */}
      <ol data-hold aria-label="Work history, newest first" className="wk-rail relative md:hidden">
        {[...nodes].reverse().map((n) => {
          const isOpen = n.i === open;
          return (
            <li
              key={n.i}
              data-i={n.i}
              data-intro=""
              className={`wk-row ${n.edu ? 'wk-edu' : ''} ${isOpen ? 'is-open' : ''}`}
              style={{ '--c': n.color } as Vars}
            >
              <button
                type="button"
                className="grid min-h-18 w-full grid-cols-[43px_minmax(0,1fr)_18px] items-center py-2.5 text-left text-smoke"
                aria-expanded={isOpen}
                aria-controls={`wk-panel-${n.i}`}
                onClick={() => toggle(n.i)}
              >
                <span aria-hidden="true" className="wk-row-node grid place-items-center">
                  <span className="wk-dot">
                    <i />
                  </span>
                </span>
                <span className="flex min-w-0 flex-col gap-0.75">
                  <span className="readout">
                    {n.range} · N{n.num}
                  </span>
                  <span className="font-display text-[15px]/[1.3] font-medium">{n.title}</span>
                  <span className="text-[13px] text-gray-light">{n.company}</span>
                </span>
                <svg
                  className="wk-chev"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              <div className="wk-panel" id={`wk-panel-${n.i}`}>
                <div className="flex flex-col gap-3 pt-1 pb-5 pl-11">
                  <p className="text-[13px]/[1.55] text-gray-light">{n.summary}</p>
                  <Duration node={n} />
                  <Stack items={n.stack} />
                  {n.website && (
                    <a
                      className="hud-link inline-flex items-center gap-1.5 self-start pb-0.5"
                      href={n.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => sfx('select')}
                    >
                      {n.host}
                      <Arrow />
                    </a>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** One cell per month from the first to the last, with a gap wherever a new year starts. */
function Duration({ node }: { node: Node }) {
  return (
    <div data-reveal className="flex flex-col gap-1.5">
      <div className="readout flex justify-between gap-2.5">
        <span>Dur</span>
        <span className="text-smoke">{node.duration}</span>
      </div>
      <div aria-hidden="true">
        <div className="wk-months">
          {node.strip.months.map((newYear, m) => (
            <i key={m} className={newYear ? 'yr' : ''} />
          ))}
        </div>
        <div className="readout flex justify-between gap-2.5">
          <span>{node.strip.from}</span>
          <span>{node.strip.to}</span>
        </div>
      </div>
    </div>
  );
}

/** Skill icons, with a text chip for anything that has no icon. */
function Stack({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul aria-label="Stack" className="flex flex-wrap items-center gap-1.5">
      {items.map((t) => {
        const icon = skillIcon(t);
        return (
          <li key={t} className={icon ? 'wk-skill' : 'wk-skill hud-chip'}>
            {icon ? <img src={icon} alt={t} title={t} width="30" height="30" /> : t}
          </li>
        );
      })}
    </ul>
  );
}
