import { useRef, useState, useEffect } from 'react';
import { useGSAP, reducedMotion, canHover } from '@/lib/motion';
import { logIntro, rescan, easeHeight, ghostTyping } from './BlogLog.motion';
import { sfx } from '@/stores/sound';
import type { Entry } from '@/lib/posts';
import { toWords, matches, fullText } from '@/lib/search';
import { Console, CHANNELS, type Channel } from './Console';
import { LatestCard, EntryCard } from './EntryCard';
import { $readout } from '@/stores/hud';
import './log.css';

/** The examples the empty console types into itself. */
const EXAMPLES = ['regex', 'c#', 'tutorial', 'dj shadow', 'overscroll', 'ruby'];

interface Props {
  entries: Entry[]; // every post, newest first
  page: { current: number; last: number; start: number; end: number; prev?: string; next?: string };
  channel?: Channel; // set on /blog/category/<key>
  builtAt: number;
}

type Search = {
  query: string;
  found: Set<string> | null;
};
const NO_SEARCH: Search = { query: '', found: null };

const pad = (n: number) => String(n).padStart(2, '0');

export function BlogLog({ entries, page, channel: preset = 'all', builtAt }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const [channel, setChannel] = useState<Channel>(preset);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [search, setSearch] = useState(NO_SEARCH);
  const [link, setLink] = useState<string | null>(null);
  const [now, setNow] = useState(builtAt);
  useEffect(() => setNow(Date.now()), []);

  // What's showing. With no search and no channel, it's this page of the log; otherwise every match.
  const words = toWords(search.query);
  const filtering = words.length > 0 || channel !== 'all';
  const inChannel = (e: Entry) => channel === 'all' || (e.categories as string[]).includes(channel);
  const hit = (e: Entry) => inChannel(e) && (matches(e, words) || !!search.found?.has(e.href));
  const list = filtering ? entries.filter(hit) : entries.slice(page.start, page.end);
  const latest = filtering || page.current === 1 ? list[0] : undefined;
  const rest = latest ? list.slice(1) : list;
  const years = [...new Set(rest.map((e) => e.year))].map((y) => ({
    year: y,
    entries: rest.filter((e) => e.year === y),
  }));
  const hits = new Set(entries.filter(hit).map((e) => e.id));
  // The panel eases to its new height when the list changes: measure it before, animate after (below).
  const frame = () => root.current!.closest<HTMLElement>('[data-hud-frame]')!;
  const resizeFrom = useRef<number | null>(null);
  /** Call before any state change that changes the list. */
  const measure = () => {
    resizeFrom.current = frame().getBoundingClientRect().height;
  };

  // Search a beat after typing stops. The list keeps its last results until the new ones are complete.
  useEffect(() => {
    if (!toWords(query).length) return;
    let stale = false;
    const t = setTimeout(async () => {
      const urls = await fullText(query).catch(() => null);
      if (!stale) {
        measure();
        setSearch({ query, found: urls && new Set(urls) });
      }
    }, 180);
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [query]);

  // ── Handlers ──────────────────────────────────────────────────────────
  const onQuery = (q: string) => {
    setQuery(q);
    if (!toWords(q).length) {
      measure();
      setSearch(NO_SEARCH);
    }
  };
  const onClear = () => {
    measure();
    setQuery('');
    setSearch(NO_SEARCH);
    sfx('down');
    root.current!.querySelector<HTMLInputElement>('#lg-q')!.focus();
  };
  const onChannel = (c: Channel, e: React.MouseEvent) => {
    e.preventDefault(); // the link is the no-JavaScript fallback; here we filter in place
    const next = c === channel ? 'all' : c; // clicking the selected cell again goes back to All
    sfx('progress');
    if (next === channel) return;
    measure();
    setChannel(next);
  };
  const clearAll = () => {
    measure();
    setQuery('');
    setSearch(NO_SEARCH);
    setChannel('all');
    sfx('down');
  };

  const hover = () => {
    if (canHover()) sfx('inactiveFocus');
  };

  // Corner readout: the channel and how many entries it shows, or the entry under the pointer.
  const ch = CHANNELS.findIndex((c) => c.key === channel);
  useEffect(() => {
    $readout.set(link ? `↗ ${link}` : `CH.${pad(ch)} → ${pad(list.length)} entries`);
  }, [link, ch, list.length]);
  useEffect(() => () => $readout.set(null), []);

  const card = (e: Entry) => ({
    entry: e,
    words,
    now,
    onEnter: () => {
      setLink(`Log ${e.log}`);
      hover();
    },
    onLeave: () => setLink(null),
    onOpen: () => sfx('select'),
  });

  const first = entries.at(-1)?.year;

  // ── Motion ────────────────────────────────────────────────────────────
  useGSAP(
    () => {
      if (reducedMotion()) {
        ghost.current!.textContent = EXAMPLES[0];
        return;
      }
      logIntro(root.current!);
      ghostTyping(ghost.current!, EXAMPLES);
    },
    { scope: root },
  );

  // After a change has rendered: ease the frame to its new height and re-scan the cards.
  useGSAP(
    () => {
      const from = resizeFrom.current;
      resizeFrom.current = null;
      if (from == null || reducedMotion()) return;
      easeHeight(frame(), from);
      rescan(root.current!);
    },
    { dependencies: [channel, search], scope: root },
  );

  return (
    <div ref={root} data-hold className="flex flex-1 flex-col gap-5.5">
      <header data-reveal data-intro="" className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[clamp(30px,4vw,44px)] leading-none font-semibold tracking-[0.02em] uppercase">
            Blog
          </h1>
          <p className="readout">
            Log · {pad(entries.length)} entries · {pad(CHANNELS.length - 1)} channels · {first} → now
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a className="hud-tbtn" href="/blog/tags" onPointerEnter={hover} onClick={() => sfx('select')}>
            <span className="in">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z" />
                <circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" />
              </svg>
              Tag map
            </span>
          </a>
          <a
            className="hud-tbtn"
            href="/blog/rss.xml"
            target="_blank"
            rel="noopener noreferrer"
            onPointerEnter={hover}
            onClick={() => sfx('select')}
          >
            <span className="in">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" />
                <circle cx="5" cy="19" r="1.2" fill="currentColor" />
              </svg>
              RSS feed ↗
            </span>
          </a>
        </div>
      </header>
      <Console
        entries={entries}
        hits={hits}
        query={query}
        channel={channel}
        ghostRef={ghost}
        showGhost={!query && !focused}
        onQuery={onQuery}
        onFocus={setFocused}
        onClear={onClear}
        onChannel={onChannel}
        onHover={hover}
      />

      {/* The motion animates this wrapper: the card has its own clip-path and transform transition. */}
      {latest && (
        <div data-item data-intro="">
          <LatestCard {...card(latest)} />
        </div>
      )}

      {years.map((y) => (
        <section key={y.year} aria-label={String(y.year)} className="relative flex flex-col gap-2.5">
          <h2 data-intro="" className="lg-yr readout">
            <span className="text-smoke">// {y.year}</span>
            <span className="ln" />
            <span>
              {pad(y.entries.length)} {y.entries.length === 1 ? 'entry' : 'entries'}
            </span>
          </h2>
          <ol className="flex flex-col gap-2.5">
            {y.entries.map((e) => (
              <EntryCard key={e.id} {...card(e)} />
            ))}
          </ol>
        </section>
      ))}

      {!list.length && (
        <div data-item data-intro="" className="cut bg-gray p-px">
          <div className="cut flex flex-wrap items-center justify-between gap-x-6 gap-y-3.5 bg-ink-rise px-6 py-6.5">
            <div className="flex flex-col gap-1.5">
              <span className="readout text-electro-red">No signal // 0 entries</span>
              <span className="text-sm/normal text-gray-light">
                Nothing in the log matches that. Try another word or channel.
              </span>
            </div>
            <button className="hud-tbtn" type="button" onClick={clearAll}>
              <span className="in">Clear filters</span>
            </button>
          </div>
        </div>
      )}

      <nav
        aria-label="Pagination"
        className="lg-pg relative mt-auto flex flex-wrap items-center justify-between gap-3 pt-1.5"
      >
        {filtering || !page.prev ? (
          <span className="hud-tbtn" aria-disabled="true">
            <span className="in">← Newer</span>
          </span>
        ) : (
          <a className="hud-tbtn" href={page.prev}>
            <span className="in">← Newer</span>
          </a>
        )}
        <span className="readout whitespace-nowrap">
          Page {pad(filtering ? 1 : page.current)} / {pad(filtering ? 1 : page.last)}
          <span className="lg-pps"> · 10 per page</span>
        </span>
        {filtering || !page.next ? (
          <span className="hud-tbtn" aria-disabled="true">
            <span className="in">Older →</span>
          </span>
        ) : (
          <a className="hud-tbtn" href={page.next}>
            <span className="in">Older →</span>
          </a>
        )}
      </nav>
    </div>
  );
}
