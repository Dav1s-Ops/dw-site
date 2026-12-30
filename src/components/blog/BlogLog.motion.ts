import { gsap, EASE } from '@/lib/motion';

const q = (root: Element, sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));

export function logIntro(root: Element) {
  return gsap
    .timeline({ delay: 0.2 })
    .from(q(root, '[data-reveal]'), { autoAlpha: 0, y: -8, duration: 0.4, stagger: 0.07 }, 0)
    .from(q(root, '.lg-ch'), { autoAlpha: 0, y: -14, duration: 0.45, stagger: 0.05, ease: 'back.out(1.6)' }, 0.2)
    .from(q(root, '.lg-mix i'), { scaleX: 0, duration: 0.5, stagger: 0.06, ease: EASE.snap }, 0.45)
    .from(q(root, '.lg-marks i'), { autoAlpha: 0, duration: 0.05, repeat: 3, yoyo: true, stagger: 0.03 }, 0.5)
    .from(
      q(root, '[data-item]'),
      {
        clipPath: 'inset(0% 100% 0% 0%)',
        autoAlpha: 0,
        duration: 0.5,
        stagger: 0.05,
        ease: EASE.snap,
        clearProps: 'clipPath',
      },
      0.45,
    )
    .from(q(root, '.lg-yr'), { autoAlpha: 0, duration: 0.3, stagger: 0.1 }, 0.5);
}

/** After the list changes, the cards that are left slide back in. */
export function rescan(root: Element) {
  return gsap.fromTo(
    q(root, '[data-item]'),
    { autoAlpha: 0, x: -10 },
    { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.03, overwrite: true },
  );
}

/**
 * The frame eases from the height it had before the change to the height it has now, instead of snapping.
 * clip-path: inset(-8px) keeps anything mid-animation from spilling while the height is held.
 */
export function easeHeight(frame: HTMLElement, from: number) {
  gsap.killTweensOf(frame);
  gsap.set(frame, { clearProps: 'height,clipPath' });
  const to = frame.getBoundingClientRect().height;
  if (Math.abs(to - from) < 2) return;
  gsap.fromTo(
    frame,
    { height: from, clipPath: 'inset(-8px)' },
    { height: to, duration: 0.55, ease: EASE.snap, clearProps: 'height,clipPath' },
  );
}

/** Types each example into the console's empty prompt, holds it, erases it, and moves on. Forever, silently. */
export function ghostTyping(el: Element, examples: string[]) {
  const tl = gsap.timeline({ repeat: -1 });
  for (const ex of examples) {
    tl.to(el, { text: ex, duration: ex.length * 0.085, ease: 'none' })
      .to(el, { text: { value: '', rtl: true }, duration: ex.length * 0.04, ease: 'none' }, '+=1.7')
      .to({}, { duration: 0.42 });
  }
  return tl;
}
