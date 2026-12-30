import { CATEGORIES, CATEGORY_KEYS } from '@/lib/categories';
import type { Entry } from '@/lib/posts';

type Vars = React.CSSProperties & Record<`--${string}`, string>;
export type Channel = 'all' | (typeof CATEGORY_KEYS)[number];

const pad = (n: number) => String(n).padStart(2, '0');

/** All + the six categories: the channel bar's cells, in order. */
export const CHANNELS = [
  { key: 'all' as Channel, label: 'All', color: '#f5f5f5', href: '/blog' },
  ...CATEGORY_KEYS.map((k) => ({
    key: k as Channel,
    label: CATEGORIES[k].label,
    color: CATEGORIES[k].color,
    href: `/blog/category/${k}`,
  })),
];

interface Props {
  entries: Entry[];
  hits: Set<string>; // ids of the entries that match the search and channel
  query: string;
  channel: Channel;
  ghostRef: React.Ref<HTMLSpanElement>;
  onQuery: (q: string) => void;
  onFocus: (focused: boolean) => void;
  onClear: () => void;
  onChannel: (c: Channel, e: React.MouseEvent) => void;
  onHover: () => void;
  showGhost: boolean;
}

/** The log console: title row, search line, channel bar (chips on a phone) and the mix meter. */
export function Console({
  entries,
  hits,
  query,
  channel,
  ghostRef,
  onQuery,
  onFocus,
  onClear,
  onChannel,
  onHover,
  showGhost,
}: Props) {
  const count = (k: Channel) =>
    k === 'all' ? entries.length : entries.filter((e) => (e.categories as string[]).includes(k)).length;
  const current = CHANNELS.find((c) => c.key === channel)!;
  const n = count(channel);
  const sel = channel === 'all' ? '' : 'has-sel';

  return (
    <section data-reveal className="lg-con cut" aria-label="Search and filter the log">
      <div className="lg-con-in cut">
        <div className="readout flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
          <span className="inline-flex items-center gap-2.5 leading-none">
            <span className="lg-beep" />
            <span className="lg-capt">Console // log search</span>
          </span>
          <span className="lg-matchline">
            Match {pad(hits.size)} / {pad(entries.length)}
          </span>
        </div>
        <form role="search" className="lg-q cut-9" onSubmit={(e) => e.preventDefault()}>
          <span className="lg-qi cut-9">
            <span className="lg-prompt text-accent" aria-hidden="true">
              dw@log:~$
            </span>
            <span className="lg-prompt lg-grep text-[#6f6e6d]" aria-hidden="true">
              grep -i
            </span>
            <span className="relative flex h-full min-w-0 flex-1 items-center">
              <label className="sr-only" htmlFor="lg-q">
                Search posts
              </label>
              <input
                id="lg-q"
                type="search"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => onQuery(e.target.value)}
                onFocus={() => onFocus(true)}
                onBlur={() => onFocus(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && query) onClear();
                }}
              />
              <span className="lg-ghost" aria-hidden="true" hidden={!showGhost}>
                “<span ref={ghostRef} />
                <span className="hud-caret" />”
              </span>
            </span>
            <span className="lg-marks" aria-hidden="true" title="One mark per entry, newest first">
              {entries.map((e) => (
                <i key={e.id} className={hits.has(e.id) ? 'on' : ''} style={{ '--c': e.accent } as Vars} />
              ))}
            </span>
            {query && (
              <button className="lg-clear" type="button" onClick={onClear} aria-label="Clear search">
                Esc
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            )}
          </span>
        </form>
        {/* Each cell is a real link to its channel's page; with JavaScript, it filters in place instead. */}
        <nav aria-label="Channels" className={`lg-chb ${sel}`}>
          {CHANNELS.map((c, i) => (
            <a
              key={c.key}
              className="lg-ch"
              href={c.href}
              aria-current={c.key === channel ? 'true' : undefined}
              style={{ '--c': c.color } as Vars}
              onClick={(e) => onChannel(c.key, e)}
              onPointerEnter={onHover}
            >
              <span className="s" aria-hidden="true" />
              <span className="t">
                <span className="k">CH.{pad(i)}</span>
                <span className="l">{c.label}</span>
              </span>
            </a>
          ))}
        </nav>
        <nav aria-label="Channels" className="lg-chips">
          {CHANNELS.map((c) => (
            <a
              key={c.key}
              className="hud-flt"
              href={c.href}
              aria-current={c.key === channel ? 'true' : undefined}
              style={{ '--c': c.color } as Vars}
              onClick={(e) => onChannel(c.key, e)}
            >
              <span className="in">
                <span className="hud-lamp" />
                <span className="lg-capt">{c.label}</span>
              </span>
            </a>
          ))}
        </nav>
        <div className="flex flex-col gap-2">
          <div className={`lg-mix ${sel}`} aria-hidden="true">
            {CATEGORY_KEYS.map((k) => (
              <i
                key={k}
                className={k === channel ? 'on' : ''}
                style={{ '--c': CATEGORIES[k].color, '--w': String(count(k)) } as Vars}
              />
            ))}
          </div>
          <p className="readout flex flex-wrap justify-between gap-x-4 gap-y-1.5" aria-live="polite">
            <span>
              Channel //{' '}
              <span className="text-smoke">{channel === 'all' ? 'All posts' : `${current.label} posts`}</span>
            </span>
            <span>
              {pad(n)} entries · {Math.round((n / entries.length) * 100)}% of the log
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
