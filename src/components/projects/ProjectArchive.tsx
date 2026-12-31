import { useRef, useState, useEffect } from 'react';
import type { Filter, FilterChip, ProjectFile } from '@/lib/projects';
import { FileCard, FileRow } from './FileCard';
import { Dossier, Panel, type LinkProps } from './Dossier';
import { gsap, useGSAP, reducedMotion, canHover, release, Flip } from '@/lib/motion';
import { $readout } from '@/stores/hud';
import { sfx } from '@/stores/sound';
import './projects.css';
import {
  DESKTOP,
  PHONE,
  hideDossiers,
  setRows,
  hidePanel,
  archiveIntro,
  openDossier,
  closeDossier,
  openRow,
  closeRow,
  flipFilter,
  tilt,
  untilt,
  type FlipState,
} from './ProjectArchive.motion';

type Vars = React.CSSProperties & Record<`--${string}`, string>;

interface Props {
  files: ProjectFile[];
  filters: FilterChip[];
  index: string;
}

export function ProjectArchive({ files, filters }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const rack = useRef<HTMLDivElement>(null);
  const intro = useRef<gsap.core.Timeline>(null);
  const flip = useRef<{ state: FlipState; height: number } | null>(null);
  const [open, setOpen] = useState(0);
  const [row, setRow] = useState(0);
  const [rackLabel, setRackLabel] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [link, setLink] = useState<string | null>(null);
  const openRef = useRef(0);
  const rowRef = useRef(0);

  const shown = (f: ProjectFile, k = filter) => k === 'all' || f.clearance === k;
  const visible = (k = filter) => files.filter((f) => shown(f, k)).map((f) => f.i);
  const el = (sel: string) => root.current!.querySelector<HTMLElement>(sel)!;
  const isDesktop = () => window.matchMedia(DESKTOP).matches;

  const paintRack = () => {
    const r = rack.current;
    if (!r) return;
    const over = r.scrollHeight - r.clientHeight > 2;
    const top = r.scrollTop < 4;
    const end = r.scrollTop >= r.scrollHeight - r.clientHeight - 4;
    r.dataset.s = !over ? '' : top ? 'top' : end ? 'end' : 'mid';
    setRackLabel(!over ? '' : end ? 'End' : 'More ↓');
  };
  useEffect(paintRack, []);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // The callback only runs when a condition matches, so phones need one of their own.
      mm.add({ desktop: DESKTOP, phone: PHONE, reduce: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
        if (conditions!.reduce) return;
        release(root.current!);
        if (conditions!.desktop) {
          hideDossiers(el('.pj-stage'));
          intro.current = archiveIntro(root.current!, true).add(() => {
            openDossier(el(`.pj-dossier[data-i="${openRef.current}"]`));
          }, 0.65);
        } else {
          setRows(list.current!, rowRef.current);
          if (rowRef.current >= 0) hidePanel(el(`.pj-row[data-i="${rowRef.current}"]`));
          intro.current = archiveIntro(root.current!, false).add(() => {
            if (rowRef.current >= 0) openRow(el(`.pj-row[data-i="${rowRef.current}"]`));
          }, 0.65);
        }
      });
    },
    { scope: root },
  );

  /** Desktop: load a file. Sticky: there's always one loaded. */
  const select = contextSafe((i: number) => {
    const prev = openRef.current;
    if (i === prev || i < 0) return;
    intro.current?.progress(1);
    openRef.current = i;
    setOpen(i);
    if (!isDesktop()) return;
    el(`.pj-file[data-i="${i}"]`).scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
    if (reducedMotion()) return;
    closeDossier(el(`.pj-dossier[data-i="${prev}"]`));
    openDossier(el(`.pj-dossier[data-i="${i}"]`));
  });

  /** Phone: open a row, or close it if it's the open one. */
  const toggle = contextSafe((i: number) => {
    const prev = rowRef.current;
    const next = i === prev ? -1 : i;
    intro.current?.progress(1);
    rowRef.current = next;
    setRow(next);
    if (reducedMotion()) return;
    if (prev >= 0) closeRow(el(`.pj-row[data-i="${prev}"]`));
    if (next >= 0) openRow(el(`.pj-row[data-i="${next}"]`));
  });

  /** Clicking the active chip again goes back to All. */
  const pickFilter = contextSafe((k: Filter) => {
    const next = k === filter ? 'all' : k;
    if (next === filter) return;
    intro.current?.progress(1);
    sfx('inactiveFocus');
    if (!reducedMotion()) {
      const items = root.current!.querySelectorAll(isDesktop() ? '.pj-file' : '.pj-row');
      flip.current = { state: Flip.getState(items), height: list.current!.offsetHeight };
    }
    setFilter(next);

    // Never leave a hidden file loaded, or a hidden row open.
    const vis = visible(next);
    if (!vis.includes(openRef.current)) select(vis[0]);
    if (rowRef.current >= 0 && !vis.includes(rowRef.current)) toggle(rowRef.current);
    if (reducedMotion()) requestAnimationFrame(paintRack);
  });

  const onRackKey = (e: React.KeyboardEvent) => {
    const vis = visible();
    const at = Math.max(0, vis.indexOf(openRef.current));
    const keys: Record<string, number> = {
      ArrowLeft: at - 1,
      ArrowRight: at + 1,
      ArrowUp: at - 2,
      ArrowDown: at + 2,
      Home: 0,
      End: vis.length - 1,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const n = vis[Math.min(vis.length - 1, Math.max(0, keys[e.key]))];
    if (n !== openRef.current) {
      sfx('focus');
      select(n);
    }
    el(`.pj-file[data-i="${n}"]`).focus();
    select(n);
  };

  const onTilt = contextSafe((e: React.PointerEvent<HTMLButtonElement>) => {
    if (canHover() && !reducedMotion()) tilt(e.currentTarget, e);
  });
  const onUntilt = contextSafe((e: React.PointerEvent<HTMLButtonElement>) => {
    if (!reducedMotion()) untilt(e.currentTarget);
  });

  useEffect(() => {
    const f = files[open];
    $readout.set(link ? `↗ ${link}` : `F${f.num} → ${f.label}`);
  }, [open, link]);
  useEffect(() => () => $readout.set(null), []);

  const linkProps: LinkProps = (host) => ({
    onPointerEnter: () => {
      setLink(host);
      if (canHover()) sfx('down', 0.15);
    },
    onPointerLeave: () => setLink(null),
    onFocus: () => setLink(host),
    onBlur: () => setLink(null),
    onClick: () => sfx('up', 0.15),
  });
  const phoneLinks: LinkProps = () => ({ onClick: () => sfx('select') });

  useGSAP(
    () => {
      const f = flip.current;
      if (!f) return;
      flip.current = null;
      flipFilter(f.state, isDesktop() ? null : list.current, f.height, paintRack);
    },
    { dependencies: [filter], scope: root },
  );

  return (
    <div ref={root} data-hold className="flex flex-col gap-5.5">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[clamp(30px,4vw,44px)] leading-none font-semibold tracking-[0.02em] uppercase">
            Projects
          </h1>
        </div>
        <div role="group" aria-label="Filter files by clearance" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              data-intro=""
              className="hud-flt"
              style={{ '--c': f.color } as Vars}
              aria-pressed={filter === f.key}
              onClick={() => pickFilter(f.key)}
            >
              <span className="in">
                <span className="hud-lamp" />
                {f.label}
                <b>{f.count}</b>
              </span>
            </button>
          ))}
        </div>
      </header>
      {/* ── Desktop: the rack and the dossier ── */}
      <div className="pj-stage grid grid-cols-[344px_minmax(0,1fr)] grid-rows-[16px_560px] gap-x-6 gap-y-3 max-md:hidden">
        <p aria-hidden="true" className="readout flex justify-between gap-3 overflow-hidden whitespace-nowrap">
          <span>Rack ↑ ↓ ← → to step</span>
          <span>{rackLabel}</span>
        </p>
        <p aria-hidden="true" className="readout flex justify-between gap-3 overflow-hidden whitespace-nowrap">
          <span className="truncate">Dossier</span>
          <span>Click a file to load it</span>
        </p>

        <div
          ref={rack}
          className="pj-rack relative -my-1.5 -mr-3 -ml-1.5 grid h-[calc(100%+12px)] grid-cols-2 content-start gap-2.5 overflow-y-auto overscroll-contain py-1.5 pr-3 pl-1.5"
          onKeyDown={onRackKey}
          onScroll={paintRack}
        >
          {files.map((f) => (
            <FileCard
              key={f.i}
              file={f}
              selected={f.i === open}
              shown={shown(f)}
              onSelect={() => {
                if (f.i !== openRef.current) sfx('btnFocus', 0.1);
                select(f.i);
              }}
              onEnter={() => {
                if (canHover() && f.i !== openRef.current) sfx('bladeOpen');
              }}
              onMove={onTilt}
              onLeave={onUntilt}
            />
          ))}
        </div>

        <div role="region" aria-label="Project dossier" className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)]">
          {files.map((f) => (
            <Dossier key={f.i} file={f} open={f.i === open} linkProps={linkProps} />
          ))}
        </div>
      </div>
      {/* ── Phone: one list, one row open at a time ── */}
      <ul ref={list} aria-label="Project files" className="relative flex flex-col gap-2.5 md:hidden">
        {files.map((f) => (
          <FileRow
            key={f.i}
            file={f}
            open={f.i === row}
            shown={shown(f)}
            onToggle={() => {
              sfx(f.i === rowRef.current ? 'down' : 'select');
              toggle(f.i);
            }}
          >
            <Panel file={f} linkProps={phoneLinks} />
          </FileRow>
        ))}
      </ul>
    </div>
  );
}
