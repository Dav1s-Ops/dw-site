import { gsap, EASE, Flip } from '@/lib/motion';

export const DESKTOP = '(min-width: 820px)';
export const PHONE = '(max-width: 819.98px)';

const q = (root: Element, sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));

export function hideDossiers(stage: Element) {
  gsap.set(q(stage, '.pj-dossier'), { autoAlpha: 0 });
}

export function setRows(list: Element, open: number) {
  q(list, '.pj-row').forEach((row) =>
    gsap.set(row.querySelector('.pj-panel'), { height: Number(row.dataset.i) === open ? 'auto' : 0 }),
  );
}

/** Blanks the open row's panel until openRow reveals it, but keeps its height so the frame doesn't jump. */
export function hidePanel(row: Element) {
  gsap.set(row.querySelector('.pj-panel'), { autoAlpha: 0 });
}

// ── Intro ───────────────────────────────────────────────────────────────

/** Filter chips drop in, then the files (desktop) or rows (phone) arrive. */
export function archiveIntro(root: Element, desktop: boolean) {
  const tl = gsap
    .timeline({ delay: 0.25 })
    .from(q(root, '.hud-flt'), { autoAlpha: 0, y: -8, duration: 0.35, stagger: 0.06 }, 0);
  if (desktop) {
    tl.from(
      q(root, '.pj-file'),
      {
        clipPath: 'inset(0% 100% 0% 0%)',
        autoAlpha: 0,
        duration: 0.45,
        ease: EASE.snap,
        clearProps: 'clipPath',
        stagger: { each: 0.05, grid: 'auto', from: 'start' }, // row by row, left → right
      },
      0.1,
    ).from(q(root, '.pj-file .hud-lamp'), { autoAlpha: 0, duration: 0.06, repeat: 4, yoyo: true, stagger: 0.05 }, 0.3);
  } else {
    tl.from(q(root, '.pj-row'), { autoAlpha: 0, x: -14, duration: 0.35, stagger: 0.05 }, 0.1);
  }
  return tl;
}

// ── The reveal: shared by the desktop dossier and the phone panel ───────

/** Everything inside a file's body, from `at` seconds. Classified files run the declassify sequence. */
export function reveal(body: Element, clearance: string, at = 0) {
  const tl = gsap.timeline();
  const classified = clearance === 'classified';
  const late = classified ? 0.95 : 0.45; // classified files hold the rest until the brief is clear
  const stamp = body.querySelector('.pj-stamp');

  if (classified) {
    const bars = q(body, '.pj-rb');
    tl.set(bars, { scaleX: 1 }, 0).to(bars, { scaleX: 0, duration: 0.16, ease: 'power2.in', stagger: 0.026 }, at + 0.3);
    // The stamp slams down 14° past its resting tilt (-8° in the dossier, -4° in a phone panel; see projects.css).
    const rest = stamp?.closest('.pj-panel') ? -4 : -8;
    if (stamp)
      tl.fromTo(
        stamp,
        { autoAlpha: 0, scale: 2.4, rotation: rest - 14 },
        { autoAlpha: 1, scale: 1, rotation: rest, duration: 0.32, ease: 'back.out(2.2)' },
        at + late,
      );
  } else {
    tl.fromTo(q(body, '.pj-brief'), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35 }, at + 0.2);
    if (stamp)
      tl.fromTo(
        stamp,
        { autoAlpha: 0, scale: 1.8 },
        { autoAlpha: 1, scale: 1, duration: 0.3, ease: EASE.pop },
        at + 0.7,
      );
  }

  const shot = body.querySelector('.pj-shot');
  if (shot) tl.crtOn(shot, {}, at + 0.15);

  const core = body.querySelector('.pj-core');
  const lines = q(body, '.pj-ln');
  if (core) {
    tl.fromTo(
      core,
      { scale: 0, rotation: -90, transformOrigin: '50% 50%' },
      { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(1.8)' },
      at + 0.2,
    )
      .fromTo(lines, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.4, stagger: 0.05, ease: 'power2.out' }, at + 0.3)
      .fromTo(
        q(body, '.pj-nd'),
        { autoAlpha: 0, scale: 0, transformOrigin: '50% 50%' },
        { autoAlpha: 1, scale: 1, duration: 0.3, stagger: 0.05, ease: 'back.out(2.5)' },
        at + 0.4,
      );
  }

  tl.fromTo(
    q(body, '.pj-topics li'),
    { autoAlpha: 0, x: -8 },
    { autoAlpha: 1, x: 0, duration: 0.28, stagger: 0.07, ease: 'power2.out' },
    at + late,
  )
    .fromTo(
      q(body, '.hud-chip'),
      { autoAlpha: 0, x: -8 },
      { autoAlpha: 1, x: 0, duration: 0.25, stagger: 0.035, ease: 'power2.out' },
      at + late + 0.1,
    )
    .fromTo(
      q(body, '.pj-uplink > *'),
      { autoAlpha: 0, x: -10 },
      { autoAlpha: 1, x: 0, duration: 0.3, stagger: 0.06 },
      at + late + 0.2,
    );
  return tl;
}

// ── Desktop: the dossier ────────────────────────────────────────────────

/** The clearance band: decrypt counter for classified, a shimmer for in-dev, a quick sweep otherwise. */
function band(dossier: Element, clearance: string) {
  const segs = q(dossier, '.pj-band .hud-segs i');
  const status = dossier.querySelector<HTMLElement>('.pj-status')!;
  const tl = gsap.timeline();
  if (clearance === 'classified') {
    const done = status.dataset.status!; // the word the counter ends on, e.g. Decrypted
    const p = { v: 0 };
    tl.fromTo(segs, { opacity: 0.12 }, { opacity: 1, duration: 0.04, stagger: 0.07 }, 0).to(
      p,
      {
        v: 100,
        duration: 0.85,
        ease: 'none',
        onUpdate: () => {
          status.textContent = `Decrypt ${String(Math.round(p.v)).padStart(3, '0')}%`;
        },
        onComplete: () => {
          status.textContent = done;
        },
      },
      0,
    );
  } else if (clearance === 'dev') {
    tl.fromTo(
      segs,
      { opacity: 0.12 },
      { opacity: 1, duration: 0.25, stagger: { each: 0.08, repeat: -1, yoyo: true } },
      0.05,
    );
  } else {
    tl.fromTo(segs, { opacity: 0.12 }, { opacity: 1, duration: 0.04, stagger: 0.02 }, 0.05);
  }
  return tl;
}

/** The new dossier wipes in left → right on top of the old one. */
export function openDossier(dossier: HTMLElement) {
  const clearance = dossier.dataset.cl!;
  gsap.killTweensOf(dossier);
  return gsap
    .timeline()
    .set(dossier, { autoAlpha: 1, zIndex: 2 }, 0)
    .fromTo(
      dossier,
      { clipPath: 'inset(0% 100% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.5, ease: EASE.snap, clearProps: 'clipPath' },
      0,
    )
    .fromTo(
      q(dossier, '[data-reveal]'),
      { autoAlpha: 0, y: 8 },
      { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.05 },
      0.12,
    )
    .add(band(dossier, clearance), 0.15)
    .bracketsIn(q(dossier, '.hud-brk'), {}, 0.2)
    .decode(dossier.querySelector('[data-text]')!, {}, 0.2)
    .add(reveal(dossier, clearance, 0), 0);
}

/** The old dossier wipes out to the right, underneath the new one. */
export function closeDossier(dossier: HTMLElement) {
  gsap.killTweensOf(dossier);
  gsap.killTweensOf(q(dossier, '.pj-band .hud-segs i')); // stops an in-dev shimmer
  return gsap
    .timeline()
    .set(dossier, { zIndex: 1 })
    .to(dossier, { clipPath: 'inset(0% 0% 0% 100%)', duration: 0.24, ease: 'power2.in' })
    .set(dossier, { autoAlpha: 0, clearProps: 'clipPath' });
}

// ── Phone: rows ─────────────────────────────────────────────────────────

export function openRow(row: HTMLElement) {
  const panel = row.querySelector<HTMLElement>('.pj-panel')!;
  gsap.killTweensOf(panel);
  gsap.set(panel, { autoAlpha: 1 });
  return gsap
    .timeline()
    .fromTo(panel, { height: panel.offsetHeight }, { height: 'auto', duration: 0.5, ease: EASE.snap }, 0)
    .add(reveal(panel, row.dataset.cl!, 0.05), 0);
}

export function closeRow(row: HTMLElement) {
  const panel = row.querySelector('.pj-panel')!;
  gsap.killTweensOf(panel);
  return gsap.to(panel, { height: 0, duration: 0.32, ease: 'power2.inOut' });
}

// ── Filtering ───────────────────────────────────────────────────────────

export type FlipState = ReturnType<typeof Flip.getState>;

export function flipFilter(state: FlipState, list: HTMLElement | null, fromHeight: number, onDone: () => void) {
  if (list) gsap.fromTo(list, { height: fromHeight }, { height: list.offsetHeight, duration: 0.6, ease: 'expo.inOut' });
  return Flip.from(state, {
    duration: 0.75,
    ease: 'expo.inOut',
    absolute: true,
    stagger: 0.02,
    nested: true,
    onEnter: (els) =>
      gsap.fromTo(
        els,
        { autoAlpha: 0, scale: 0.85 },
        { autoAlpha: 1, scale: 1, duration: 0.6, delay: 0.1, ease: 'back.out(1.4)' },
      ),
    onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.85, duration: 0.4, ease: 'power2.in' }),
    // Only now are the rows back in the flow, so only now can the list go back to its natural height.
    onComplete: () => {
      if (list) gsap.set(list, { clearProps: 'height' });
      onDone();
    },
  });
}

// ── Tilt ────────────────────────────────────────────────────────────────

/** Leans a file card toward the pointer, up to 8° each way. */
export function tilt(card: Element, e: { clientX: number; clientY: number }) {
  const r = card.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5; // -0.5 … 0.5
  const y = (e.clientY - r.top) / r.height - 0.5;
  gsap.to(card, {
    rotationY: x * 16,
    rotationX: -y * 16,
    transformPerspective: 600,
    duration: 0.4,
    ease: 'power2.out',
    overwrite: 'auto',
  });
}

export function untilt(card: Element) {
  gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.7, ease: EASE.spring, overwrite: 'auto' });
}
