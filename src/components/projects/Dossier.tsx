import { Fragment } from 'react';
import type { ProjectFile } from '@/lib/projects';
import { StackChips, Arrow } from '@/components/hud/parts';

type Vars = React.CSSProperties & Record<`--${string}`, string>;
export type LinkProps = (host: string) => React.AnchorHTMLAttributes<HTMLAnchorElement>;
const noProps: LinkProps = () => ({});

export function StackDiagram({ file }: { file: ProjectFile }) {
  return (
    <svg className="pj-sc block size-full" viewBox="0 0 600 140" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <ellipse cx="300" cy="70" rx="170" ry="46" fill="none" stroke="#363636" strokeDasharray="2 5" />
      {file.nodes.map((n) => (
        <line key={n.label} className="pj-ln" x1="300" y1="70" x2={n.x} y2={n.y} strokeWidth="1" opacity="0.6" />
      ))}
      {file.nodes.map((n) => (
        <g key={n.label} className="pj-nd">
          <path d={n.d} fill="#0a0a0a" strokeWidth="1.5" />
          <text x={n.lx} y={n.ly} textAnchor={n.anchor}>
            {n.label}
          </text>
        </g>
      ))}
      <g className="pj-core">
        <path d="M300 50L320 70L300 90L280 70Z" />
        <text x="300" y="74" textAnchor="middle" style={{ fill: '#000', fontWeight: 700 }}>
          {file.initials}
        </text>
      </g>
    </svg>
  );
}

export function Brief({ text }: { text: string }) {
  return (
    <p className="pj-brief text-[13px]/[1.6] text-gray-light">
      {text.split(' ').map((word, k) => (
        <Fragment key={k}>
          <span className="pj-w">
            {word}
            <i className="pj-rb" aria-hidden="true" />
          </span>{' '}
        </Fragment>
      ))}
    </p>
  );
}

export function Details({ file, className = '' }: { file: ProjectFile; className?: string }) {
  const classified = file.clearance === 'classified';
  const field = (label: string, value: React.ReactNode) => (
    <div>
      <dt className="readout">{label}</dt>
      <dd className="text-xs/[1.35] font-semibold text-smoke">{value}</dd>
    </div>
  );
  return (
    <dl data-reveal className={`pj-meta grid gap-3 ${className}`}>
      {field('Origin', file.origin)}
      {field('Role', file.role)}
      {field('Status', file.status)}
      {classified
        ? field(
            'Codename',
            <>
              <span className="pj-redx" title="Redacted under NDA" />
              <span className="sr-only">Redacted</span>
            </>,
          )
        : field('Source', file.source)}
    </dl>
  );
}

export function Topics({ topics }: { topics: string[] }) {
  if (!topics.length) return null;
  return (
    <div className="pj-topics flex flex-col gap-1.5">
      <span className="readout">Briefing // ask me about</span>
      <ul className="flex flex-col gap-0.75">
        {topics.map((t) => (
          <li key={t} className="text-[13px]/normal text-gray-light">
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Uplink({ file, linkProps = noProps }: { file: ProjectFile; linkProps?: LinkProps }) {
  return (
    <div className="pj-uplink mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-2">
      {file.links.map((l) => (
        <a
          key={l.href}
          className="hud-tbtn"
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          {...linkProps(l.host)}
        >
          <span className="in">
            {l.label}
            <Arrow />
          </span>
        </a>
      ))}
      {file.lock && (
        <span className="readout inline-flex items-center gap-2">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <rect x="4" y="11" width="16" height="10" rx="1" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          {file.lock}
        </span>
      )}
    </div>
  );
}

/** Phone: the same file as an accordion panel. Screenshots only; no diagram, band or title (the row has it). */
export function Panel({ file, linkProps }: { file: ProjectFile; linkProps?: LinkProps }) {
  return (
    <div className="pj-panel" id={`pj-panel-${file.i}`}>
      <div className="relative flex flex-col gap-3 px-3.5 pt-0.5 pb-4.5">
        {file.image && (
          <div className="pj-media">
            <img className="pj-shot" src={file.image} alt={`Screenshot of ${file.title}`} />
            <span className="pj-mscan" />
          </div>
        )}
        {file.stamp && <span className="pj-stamp">{file.stamp}</span>}
        <Brief text={file.brief} />
        <Details file={file} className="grid-cols-2" />
        <Topics topics={file.topics} />
        <StackChips items={file.stack} />
        <Uplink file={file} linkProps={linkProps} />
      </div>
    </div>
  );
}

export function Dossier({ file, open, linkProps }: { file: ProjectFile; open: boolean; linkProps?: LinkProps }) {
  return (
    <article
      id={`pj-dossier-${file.i}`}
      data-i={file.i}
      data-cl={file.clearance}
      data-intro=""
      className={`pj-dossier ${open ? 'is-open' : ''}`}
      style={{ '--c': file.color } as Vars}
    >
      <div className="cut h-full bg-gray p-px">
        <div className="pj-dbody cut flex h-full flex-col gap-2 overflow-y-auto bg-ink-rise px-4.5 pt-3.5 pb-4">
          <div data-reveal className="pj-band readout flex items-center gap-2.5 whitespace-nowrap">
            <span className="pj-hz" />
            <span className="min-w-0 truncate">Clearance // {file.band}</span>
            <span className="pj-status ml-auto text-(--c)" data-status={file.signal}>
              {file.signal}
            </span>
            <span className="hud-segs">
              {Array.from({ length: 12 }, (_, k) => (
                <i key={k} className="on" />
              ))}
            </span>
          </div>

          <div className="pj-media">
            {file.image ? (
              <img className="pj-shot" src={file.image} alt={`Screenshot of ${file.title}`} />
            ) : (
              <StackDiagram file={file} />
            )}
            <span className="pj-mscan" />
            <svg className="pj-vf top-1.5 left-1.5" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M1 15V1h14" />
            </svg>
            <svg className="pj-vf top-1.5 right-1.5" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M1 1h14v14" />
            </svg>
            <svg className="pj-vf bottom-1.5 left-1.5" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M1 1v14h14" />
            </svg>
            <svg className="pj-vf right-1.5 bottom-1.5" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M15 1v14H1" />
            </svg>
            <span className="pj-cap readout">{file.caption}</span>
            {file.stamp && <span className="pj-stamp">{file.stamp}</span>}
          </div>

          <div data-reveal className="readout flex justify-between gap-2.5">
            <span>
              F{file.num} // {file.code}
            </span>
            <span>
              File {file.num} / {file.total}
            </span>
          </div>
          <h2 className="relative font-display text-[19px]/tight font-medium text-smoke">
            <span className="opacity-0">{file.title}</span>
            <span data-text={file.title} aria-hidden="true" className="absolute inset-0 overflow-hidden">
              {file.title}
            </span>
          </h2>
          <Brief text={file.brief} />
          <Details file={file} className="grid-cols-2 min-[1100px]:grid-cols-4" />
          <Topics topics={file.topics} />
          <StackChips items={file.stack} />
          <Uplink file={file} linkProps={linkProps} />
        </div>
      </div>
      <svg className="hud-brk tl" viewBox="0 0 34 34" aria-hidden="true">
        <path d="M2 26V14L14 2h12" />
      </svg>
      <svg className="hud-brk br" viewBox="0 0 34 34" aria-hidden="true">
        <path d="M32 8v12L20 32H8" />
      </svg>
    </article>
  );
}
