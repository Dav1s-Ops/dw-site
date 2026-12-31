import type { ProjectFile } from '@/lib/projects';
import { Chevron } from '@/components/hud/parts';

type Vars = React.CSSProperties & Record<`--${string}`, string>;

interface CardProps {
  file: ProjectFile;
  selected: boolean;
  shown: boolean;
  onSelect: () => void;
  onEnter?: () => void;
  onMove?: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onLeave?: (e: React.PointerEvent<HTMLButtonElement>) => void;
}

/** Desktop: a folder-shaped file in the rack. */
export function FileCard({ file, selected, shown, onSelect, onEnter, onMove, onLeave }: CardProps) {
  return (
    <button
      type="button"
      data-i={file.i}
      data-cl={file.clearance}
      data-intro=""
      className={`pj-file ${selected ? 'is-sel' : ''}`}
      style={{ '--c': file.color, display: shown ? undefined : 'none' } as Vars}
      aria-pressed={selected}
      aria-controls={`pj-dossier-${file.i}`}
      aria-label={file.aria}
      onClick={onSelect}
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <span className="pj-frame">
        <span className="pj-face">
          {file.image && <img className="pj-thumb" src={file.image} alt="" />}
          <span className="pj-tab readout">
            <span className="hud-lamp pj-blink" />
            <span className="pj-fnum">F{file.num}</span>
          </span>
          <span className="pj-ftitle">{file.title}</span>
          <span className="pj-ftag readout">{file.tag}</span>
        </span>
      </span>
      <span className="pj-tri" aria-hidden="true" />
    </button>
  );
}

/** Phone: the row's always-visible header. The panel goes underneath it. */
export function FileRow({
  file,
  open,
  shown,
  onToggle,
  children,
}: {
  file: ProjectFile;
  open: boolean;
  shown: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <li
      data-i={file.i}
      data-cl={file.clearance}
      data-intro=""
      className={`pj-row ${open ? 'is-open' : ''}`}
      style={{ '--c': file.color, display: shown ? undefined : 'none' } as Vars}
    >
      <div className="pj-frame">
        <div className="pj-face">
          <button
            type="button"
            className="pj-rowbtn relative grid min-h-17 w-full grid-cols-[14px_minmax(0,1fr)_18px] items-center gap-3 px-3.5 py-2.5 text-left text-smoke"
            aria-expanded={open}
            aria-controls={`pj-panel-${file.i}`}
            onClick={onToggle}
          >
            <span className="hud-lamp pj-blink" aria-hidden="true" />
            <span className="relative flex min-w-0 flex-col gap-1">
              <span className="readout">
                F{file.num} · {file.label}
              </span>
              <span className="font-display text-[15px]/[1.3] font-medium">{file.title}</span>
            </span>
            <Chevron className="pj-chev" />
          </button>
          {children}
        </div>
      </div>
    </li>
  );
}
