import { useRef, useState, useEffect } from 'react';
import { Chevron } from '@/components/hud/parts';
import { $readout } from '@/stores/hud';
import { useGSAP, reducedMotion } from '@/lib/motion';
import { railIntro, openPanel, closePanel } from './post.motion';
import { sfx } from '@/stores/sound';
import './post.css';

interface Props {
  sections: { slug: string; text: string }[];
  log: string;
}

const pad = (n: number, width = 2) => String(n).padStart(width, '0');
const LINE = 140;

export function PostProgress({ sections, log }: Props) {
  const root = useRef<HTMLElement>(null);
  const [sec, setSec] = useState(0);
  const [read, setRead] = useState(0);
  const [open, setOpen] = useState(false);
  const lock = useRef<number | null>(null);

  const n = pad(sections.length);
  const lit = Math.round((read / 100) * 12);

  // Track the scroll position, at most once per frame.
  useEffect(() => {
    const article = root.current!.closest('article')!;
    const heads = sections.map((s) => document.getElementById(s.slug)).filter((h) => h !== null);
    let frame = 0;

    const track = () => {
      frame = 0;
      const vh = window.innerHeight;
      const doc = document.documentElement;
      const scrolls = doc.scrollHeight > vh + 10;
      const atEnd = scrolls && window.scrollY + vh >= doc.scrollHeight - 4;
      const box = article.getBoundingClientRect();
      let pct = scrolls ? Math.round(Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - vh))) * 100) : 0;
      const line = Math.min(LINE, vh * 0.3);
      let cur = 0;
      heads.forEach((h, i) => {
        if (h.getBoundingClientRect().top <= line) cur = i;
      });
      if (atEnd) {
        pct = 100;
        cur = heads.length - 1;
      }
      if (lock.current != null) cur = lock.current;
      setRead(pct);
      setSec(Math.max(0, cur));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(track);
    };
    const unlock = () => {
      lock.current = null;
    };

    track();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('wheel', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('wheel', unlock);
      window.removeEventListener('touchstart', unlock);
    };
  }, [sections]);

  useEffect(() => {
    $readout.set(`Log ${log} → Sec ${pad(sec + 1)} · Read ${pad(read, 3)}%`);
  }, [sec, read]);
  useEffect(() => () => $readout.set(null), []);

  const { contextSafe } = useGSAP(
    () => {
      if (!reducedMotion()) railIntro(root.current!.querySelector('.ps-rail')!);
    },
    { scope: root },
  );

  const toggle = contextSafe(() => {
    const panel = root.current!.querySelector<HTMLElement>('.ps-panel')!;
    sfx(open ? 'down' : 'select');
    setOpen(!open);
    if (!reducedMotion()) (open ? closePanel : openPanel)(panel);
  });

  const go = (i: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    lock.current = i;
    setSec(i);
    sfx('inactiveFocus');
    document
      .getElementById(sections[i].slug)
      ?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  const toTop = (e: React.MouseEvent) => {
    e.preventDefault();
    sfx('blade3', 0.3);
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };

  // The same list in both places: the rail and the accordion.
  const list = (
    <div className="relative">
      <span className="ps-ind" aria-hidden="true" style={{ top: sec * 36 + 6 }} />
      <ol className="ps-toc">
        {sections.map((s, i) => (
          <li key={s.slug} className={i < sec ? 'done' : i === sec ? 'cur' : ''}>
            <a href={`#${s.slug}`} aria-current={i === sec ? 'location' : undefined} onClick={go(i)}>
              <span className="readout">{pad(i + 1)}</span>
              <span className="ps-car" aria-hidden="true">
                ▸
              </span>
              <span className="ps-label">{s.text}</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <nav ref={root} aria-label="Contents" className="[grid-area:toc]">
      {/* Reading progress, pinned to the top of the screen. No transition: it follows the scroll every frame. */}
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-8 h-0.5 bg-gray/60">
        <div className="h-full bg-(--c) shadow-[0_0_10px_var(--c)]" style={{ width: `${read}%` }} />
      </div>

      {/* Under 1180px: an accordion above the body. */}
      <div className={`ps-acc mb-7.5 bg-gray p-px min-[1180px]:hidden ${open ? 'is-open' : ''}`}>
        <div className="bg-[linear-gradient(0deg,#000,#141414)]">
          <button
            type="button"
            className="flex min-h-12 w-full items-center justify-between gap-3 px-4 text-smoke"
            aria-expanded={open}
            aria-controls="ps-panel"
            onClick={toggle}
          >
            <span className="readout text-gray-light">
              Contents // {n} · now <span className="text-(--c)">{pad(sec + 1)}</span>
            </span>
            <Chevron className="ps-chev" />
          </button>
          <div className="ps-panel" id="ps-panel">
            <div className="mx-4 mb-3.5">{list}</div>
          </div>
        </div>
      </div>

      {/* From 1180px: the rail, sticky beside the article. */}
      <div className="ps-rail sticky top-7 hidden flex-col gap-4 min-[1180px]:flex">
        <svg className="ps-bk -top-3 -left-3" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M1 13V1h12" />
        </svg>
        <svg className="ps-bk -right-3 -bottom-3" viewBox="0 0 14 14" aria-hidden="true">
          <path d="M13 1v12H1" />
        </svg>
        <p className="readout flex items-center justify-between gap-2.5">
          <span className="inline-flex items-center gap-2">
            <span className="ps-tick" aria-hidden="true" />
            Contents
          </span>
          <span className="text-[#5c5b5a]">
            <span className="text-(--c)">{pad(sec + 1)}</span> / {n}
          </span>
        </p>
        {list}
        <div className="flex flex-col gap-2 border-t border-[#262626] pt-3.5">
          <span className="readout flex justify-between">
            <span>Read</span>
            <span className="text-smoke">{pad(read, 3)}%</span>
          </span>
          <span className="hud-segs" aria-hidden="true">
            {Array.from({ length: 12 }, (_, k) => (
              <i key={k} className={k < lit ? 'on' : ''} />
            ))}
          </span>
        </div>
        <a className="hud-tbtn self-start" href="#top" onClick={toTop}>
          <span className="in">↑ Top</span>
        </a>
      </div>
    </nav>
  );
}
