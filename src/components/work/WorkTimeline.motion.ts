import { gsap, EASE, release } from '@/lib/motion';

export const DESKTOP = '(min-width: 820px)';
export const PHONE = '(max-width: 819.98px)';

const q = (root: Element, sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));

export function hideCards(stage: Element) {
  release(stage);
  gsap.set(q(stage, '.wk-cw'), { autoAlpha: 0 });
  gsap.set(q(stage, '.wk-lead'), { scaleY: 0 });
}

export function stageIntro(stage: Element) {
  return gsap
    .timeline({ delay: 0.25 })
    .from(q(stage, '.wk-trace'), { scaleX: 0, duration: 1.3, ease: 'power2.inOut' }, 0)
    .from(
      q(stage, '.wk-node'),
      { scale: 0, autoAlpha: 0, duration: 0.4, stagger: { amount: 1 }, ease: 'back.out(2.4)' },
      0.1,
    )
    .from(q(stage, '.wk-year'), { autoAlpha: 0, y: 6, duration: 0.3, stagger: { amount: 1 } }, 0.25)
    .from(q(stage, '.wk-span'), { scaleX: 0, transformOrigin: '0 50%', duration: 0.5, stagger: 0.06 }, 0.5)
    .from(q(stage, '.wk-era'), { autoAlpha: 0, duration: 0.4, stagger: 0.3 }, 0.6)
    .from(q(stage, '.wk-ghost'), { autoAlpha: 0, y: 24, duration: 0.6, ease: EASE.snap }, 1.1);
}

/** A node's card opens upward: node pulses, leader line grows, card wipes up behind a scan line. */
export function openCard(nd: Element) {
  const card = nd.querySelector('.wk-cw')!;
  const parts = q(card, '[data-reveal]');
  const title = card.querySelector('[data-text]')!;
  const skills = q(card, '.wk-skill');
  const months = q(card, '.wk-months i');
  const brackets = q(card, '.hud-brk');
  const scan = card.querySelector('.wk-scan');
  const lead = nd.querySelector('.wk-lead');
  gsap.killTweensOf([card, lead, scan, title, ...parts, ...skills, ...months, ...brackets]);

  const h = (card as HTMLElement).offsetHeight;
  return (
    gsap
      .timeline()
      .fromTo(
        nd.querySelector('.wk-dot'),
        { scale: 1 },
        { scale: 1.45, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' },
        0,
      )
      .fromTo(
        nd.querySelector('.wk-ring'),
        { scale: 0.6, autoAlpha: 0.9 },
        { scale: 2.6, autoAlpha: 0, duration: 0.7, ease: EASE.snap },
        0,
      )
      .fromTo(lead, { scaleY: 0 }, { scaleY: 1, duration: 0.2, ease: 'power2.out' }, 0.04)
      .set(card, { autoAlpha: 1 }, 0.18)
      .fromTo(
        card,
        { clipPath: `inset(${h}px -12px -12px -12px)` },
        { clipPath: 'inset(0px -12px -12px -12px)', duration: 0.45, ease: EASE.out, clearProps: 'clipPath' },
        0.18,
      )
      // Same distance, duration and ease as the wipe, so the line stays on its edge the whole way up.
      .fromTo(scan, { y: h, autoAlpha: 1 }, { y: 0, duration: 0.45, ease: EASE.out }, 0.18)
      .to(scan, { autoAlpha: 0, duration: 0.35 }, 0.68)
      .fromTo(
        brackets,
        { autoAlpha: 0, scale: 1.8 },
        { autoAlpha: 1, scale: 1, duration: 0.4, ease: EASE.pop, stagger: 0.06 },
        0.6,
      )
      .fromTo(parts, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.32, stagger: 0.05 }, 0.3)
      .decode(title, {}, 0.3)
      .fromTo(months, { opacity: 0.15 }, { opacity: 1, duration: 0.06, stagger: { amount: 0.4 } }, 0.48)
      .fromTo(
        skills,
        { autoAlpha: 0, x: -8 },
        { autoAlpha: 1, x: 0, duration: 0.25, stagger: 0.035, ease: 'power2.out' },
        0.52,
      )
  );
}

/** The reverse, but quicker: wipe down, hide, retract the leader line. */
export function closeCard(nd: Element) {
  const card = nd.querySelector<HTMLElement>('.wk-cw')!;
  const lead = nd.querySelector('.wk-lead');
  gsap.killTweensOf([card, lead]);
  return gsap
    .timeline()
    .fromTo(
      card,
      { clipPath: 'inset(-12px -12px -12px -12px)' },
      { clipPath: `inset(${card.offsetHeight + 12}px -12px -12px -12px)`, duration: 0.2, ease: EASE.in },
      0,
    )
    .set(card, { autoAlpha: 0, clearProps: 'clipPath' })
    .to(lead, { scaleY: 0, duration: 0.15, ease: EASE.in }, 0.12);
}

/** The big outlined number behind the stage rises into place when it changes. */
export function ghostIn(ghost: Element) {
  return gsap.fromTo(ghost, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: EASE.snap });
}

// ── Phone ───────────────────────────────────────────────────────────────

/** Resting state for the accordion: only the open row's panel has height. */
export function setRows(list: Element, open: number) {
  q(list, '.wk-row').forEach((row) =>
    gsap.set(row.querySelector('.wk-panel'), { height: Number(row.dataset.i) === open ? 'auto' : 0 }),
  );
}

/** Rows slide in from the rail, one after another. */
export function listIntro(list: Element) {
  release(list);
  return gsap.from(q(list, '.wk-row'), { autoAlpha: 0, x: -14, duration: 0.35, stagger: 0.06, delay: 0.1 });
}

/** A row's panel grows to its natural height, then its contents rise in. */
export function openRow(row: Element) {
  const panel = row.querySelector<HTMLElement>('.wk-panel')!;
  gsap.killTweensOf(panel);
  return gsap
    .timeline()
    .fromTo(panel, { height: panel.offsetHeight }, { height: 'auto', duration: 0.5, ease: EASE.snap }, 0)
    .fromTo(
      panel.firstElementChild!.children,
      { autoAlpha: 0, y: 8 },
      { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.05 },
      0.08,
    )
    .fromTo(q(panel, '.wk-months i'), { opacity: 0.15 }, { opacity: 1, duration: 0.06, stagger: { amount: 0.4 } }, 0.2);
}

export function closeRow(row: Element) {
  const panel = row.querySelector('.wk-panel')!;
  gsap.killTweensOf(panel);
  return gsap.to(panel, { height: 0, duration: 0.32, ease: 'power2.inOut' });
}
