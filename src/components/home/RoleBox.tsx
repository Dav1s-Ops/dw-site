import { CATEGORIES } from '@/lib/categories';
import { ROLES } from '@/data/home';

const roles = ROLES.map((r) => ({
  title: r.title,
  label: CATEGORIES[r.category].label,
  color: CATEGORIES[r.category].color,
  ink: r.category === 'music' ? '#fff' : '#000', // black on bright colors, else white on violet
}));

export function RoleBox() {
  const first = roles[0];

  return (
    <div
      className="cut w-[min(100%,580px)] bg-gray p-px"
      style={{ '--c': first.color, '--ink': first.ink } as React.CSSProperties}
    >
      <div className="cut flex min-h-15 items-center gap-3.5 bg-ink-rise px-4 font-mono min-[560px]:px-5.5">
        <span aria-hidden="true" className="readout max-[559px]:hidden">
          Role ▸
        </span>
        <span aria-hidden="true" className="size-2 flex-none bg-(--c) shadow-[0_0_10px_var(--c)]" />
        <span aria-hidden="true" className="text-[clamp(18px,2.3vw,24px)] whitespace-pre">
          <span>{first.title}</span>
          <span className="hud-caret" />
          <span className="sr-only">{roles.map((r) => r.title).join(', ')}</span>
        </span>
        <span
          aria-hidden="true"
          className="ml-auto bg-(--c) px-2 py-1 text-[11px] font-bold tracking-[0.12em] text-(--ink) uppercase max-[559px]:hidden"
        >
          {first.label}
        </span>
      </div>
    </div>
  );
}
