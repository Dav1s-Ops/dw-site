import { LINKS } from '@/data/home';
import { canHover } from '@/lib/motion';
import { $readout } from '@/stores/hud';
import { sfx } from '@/stores/sound';

export function LinkButtons() {
  const show = (host: string) => () => $readout.set(`↗ ${host}`);
  const clear = () => $readout.set(null);

  return (
    <ul className="flex flex-wrap items-center gap-2.5 pt-1 min-[560px]:gap-4">
      {LINKS.map((link) => (
        <li key={link.label}>
          <a
            className="hud-btn [--s:50px] min-[560px]:[--s:56px]"
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.label}
            onPointerEnter={() => { show(link.host)(); if (canHover()) sfx('focus', 0.12); }}
            onPointerLeave={clear}
            onFocus={show(link.host)}
            onBlur={clear}
            onClick={() => sfx('select')}
          >
            <span className="b cut" />
            <span className="f cut">
              <link.Icon size={28} aria-hidden="true" />
            </span>
            <svg className="hud-br" viewBox="0 0 76 76" aria-hidden="true">
              <path className="tl" d="M3 30V17L17 3h13" />
              <path className="br" d="M73 46v13L59 73H46" />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}