import { CATEGORIES } from '@/lib/categories';
import { highlight } from '@/lib/search';
import type { Entry } from '@/lib/posts';

type Vars = React.CSSProperties & Record<`--${string}`, string>;

const pad = (n: number) => String(n).padStart(2, '0');
const DAY = 86_400_000;

/** Text with the search's words marked. */
function Marked({ text, words }: { text: string; words: string[] }) {
  return (
    <>
      {highlight(text, words).map((r, k) =>
        r.hit ? (
          <mark key={k} className="lg-mark">
            {r.text}
          </mark>
        ) : (
          r.text
        ),
      )}
    </>
  );
}

export function Cats({ entry }: { entry: Entry }) {
  return (
    <span className="flex flex-wrap gap-x-3.5 gap-y-1.5">
      {entry.categories.map((c) => (
        <span key={c} className="lg-cat" style={{ '--c': CATEGORIES[c].color } as Vars}>
          <span className="hud-lamp" />
          {CATEGORIES[c].label}
        </span>
      ))}
    </span>
  );
}

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

interface CardProps {
  entry: Entry;
  words: string[];
  now: number;
  onEnter: () => void;
  onLeave: () => void;
  onOpen: () => void;
}

/** The newest matching entry, big. */
export function LatestCard({ entry: e, words, onEnter, onLeave, onOpen }: CardProps) {
  return (
    <a
      data-item
      className="lg-feat cut"
      href={e.href}
      style={{ '--c': e.accent } as Vars}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onClick={onOpen}
    >
      <span className="lg-feat-in cut">
        <span className="lg-ghostnum" aria-hidden="true">
          {e.log}
        </span>
        <span className="readout relative flex flex-wrap gap-x-3.5 gap-y-1.5">
          <span className="text-(--c)">Log {e.log} // latest</span>
          <span>{e.date}</span>
          <span>Read {e.minutes} min</span>
          <span>Code ×{e.codeBlocks}</span>
        </span>
        <h2 className="relative max-w-170 font-display text-[26px]/[1.25] font-medium text-smoke">
          <Marked text={e.title} words={words} />
        </h2>
        <span className="relative max-w-155 text-[15px]/[1.6] text-gray-light">
          <Marked text={e.description} words={words} />
        </span>
        <span className="relative mt-1 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <span className="flex flex-wrap items-center gap-x-4.5 gap-y-2.5">
            <Cats entry={e} />
            <ul aria-label="Tags" className="lg-tags">
              {e.tags.map((t) => (
                <li key={t}>#{t}</li>
              ))}
            </ul>
          </span>
          <span className="readout inline-flex items-center gap-2 text-smoke">
            Read entry
            <Arrow />
          </span>
        </span>
      </span>
    </a>
  );
}

/** One log entry: spine, number, title and description, then length, code and age. */
export function EntryCard({ entry: e, words, now, onEnter, onLeave, onOpen }: CardProps) {
  const shown = e.tags.slice(0, 4);
  const lit = Math.min(8, Number(e.minutes));
  return (
    <li data-item>
      <a
        className="lg-en"
        href={e.href}
        style={{ '--c': e.accent } as Vars}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        onClick={onOpen}
      >
        <span className="w cut">
          <span className="in cut">
            <span className="lg-spine" aria-hidden="true">
              {e.categories.map((c) => (
                <i key={c} style={{ '--c': CATEGORIES[c].color } as Vars} />
              ))}
            </span>
            <span className="lg-sweep" aria-hidden="true" />
            <span className="lg-nb">
              <span className="lg-num">Log {e.log}</span>
              <span className="readout text-gray-light">{e.date.slice(5)}</span>
            </span>
            <span className="lg-mn">
              <span className="readout flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
                <span className="lg-plog">Log {e.log}</span>
                <Cats entry={e} />
                <span>{e.date}</span>
              </span>
              <span className="lg-title">
                <Marked text={e.title} words={words} />
              </span>
              <span className="lg-desc">
                <Marked text={e.description} words={words} />
              </span>
              <ul aria-label="Tags" className="lg-tags">
                {shown.map((t) => (
                  <li key={t}>#{t}</li>
                ))}
                {e.tags.length > shown.length && <li className="border-dashed">+{e.tags.length - shown.length}</li>}
              </ul>
            </span>
            <span className="lg-mt readout">
              <span className="r">
                <span>Len</span>
                <span className="lg-len" aria-hidden="true">
                  {Array.from({ length: 8 }, (_, k) => (
                    <i key={k} className={k < lit ? 'on' : ''} style={{ transitionDelay: `${k * 0.04}s` }} />
                  ))}
                </span>
                <span className="v">{e.minutes} min</span>
              </span>
              <span className="r">
                <span>Code</span>
                <span className="v">{pad(e.codeBlocks)} blocks</span>
              </span>
              <span className="r">
                <span>Age</span>
                <span className="v">{pad(Math.floor((now - e.time) / DAY))} d</span>
              </span>
              <span className="r justify-end">
                <span className="lg-go">
                  Open entry
                  <Arrow />
                </span>
              </span>
            </span>
          </span>
        </span>
        <svg className="lg-bk a" viewBox="0 0 22 22" aria-hidden="true">
          <path d="M1 15V8L8 1h7" />
        </svg>
        <svg className="lg-bk b" viewBox="0 0 22 22" aria-hidden="true">
          <path d="M21 7v7l-7 7H7" />
        </svg>
      </a>
    </li>
  );
}
