import { useRef, useState } from 'react';
import type { Filter, FilterChip, ProjectFile } from '@/lib/projects';
import { FileCard, FileRow } from './FileCard';
import { Dossier, Panel } from './Dossier';
import './projects.css';

type Vars = React.CSSProperties & Record<`--${string}`, string>;

interface Props {
  files: ProjectFile[];
  filters: FilterChip[];
  index: string;
}

export function ProjectArchive({ files, filters, index }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(0);
  const [row, setRow] = useState(0);
  const openRef = useRef(0);
  const rowRef = useRef(0);
  const [filter, setFilter] = useState<Filter>('all');

  const shown = (f: ProjectFile, k = filter) => k === 'all' || f.clearance === k;
  const select = (i: number) => {
    if (i === openRef.current || i < 0) return;
    openRef.current = i;
    setOpen(i);
  };

  const toggle = (i: number) => {
    const next = i === rowRef.current ? -1 : i;
    rowRef.current = next;
    setRow(next);
  };

  const cur = files[open];

  return (
    <div ref={root} className="flex flex-col gap-5.5">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[clamp(30px,4vw,44px)] leading-none font-semibold tracking-[0.02em] uppercase">
            Projects
          </h1>
          <p className="readout">{index}</p>
        </div>
        <div role="group" aria-label="Filter files by clearance" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              className="hud-flt"
              style={{ '--c': f.color } as Vars}
              aria-pressed={filter === f.key}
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
      <div className="pj-stage grid grid-cols-[344px_minmax(0,1fr)] grid-rows-[16px_560px] gap-x-6 gap-y-2.5 max-md:hidden">
        <p aria-hidden="true" className="readout flex justify-between gap-3 overflow-hidden whitespace-nowrap">
          <span>Rack // ↑ ↓ ← → to step</span>
        </p>
        <p aria-hidden="true" className="readout flex justify-between gap-3 overflow-hidden whitespace-nowrap">
          <span className="truncate">
            Dossier // F{cur.num} · {cur.code}
          </span>
          <span>Click a file to load it</span>
        </p>

        <div className="pj-rack relative -my-1.5 -mr-3 -ml-1.5 grid h-[calc(100%+12px)] grid-cols-2 content-start gap-2.5 overflow-y-auto overscroll-contain py-1.5 pr-3 pl-1.5">
          {files.map((f) => (
            <FileCard key={f.i} file={f} selected={f.i === open} shown={shown(f)} onSelect={() => select(f.i)} />
          ))}
        </div>

        <div role="region" aria-label="Project dossier" className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)]">
          {files.map((f) => (
            <Dossier key={f.i} file={f} open={f.i === open} />
          ))}
        </div>
      </div>
      {/* ── Phone: one list, one row open at a time ── */}
      <ul ref={list} aria-label="Project files" className="relative flex flex-col gap-2.5 md:hidden">
        {files.map((f) => (
          <FileRow key={f.i} file={f} open={f.i === row} shown={shown(f)} onToggle={() => toggle(f.i)}>
            <Panel file={f} />
          </FileRow>
        ))}
      </ul>
    </div>
  );
}
