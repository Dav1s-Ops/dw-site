// The post page's motion. Reading mode only animates on arrival: nothing moves while you read.
import { gsap, EASE, release } from '@/lib/motion';

const q = (root: Element, sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));

/** The header rows and title fade up. The article itself never animates, so reading doesn't wait for JavaScript. */
export function postIntro(root: Element) {
  q(root, '.reader-top, .reader-head').forEach(release);
  return gsap.from(q(root, '[data-reveal]'), { autoAlpha: 0, y: 8, duration: 0.4, stagger: 0.06, delay: 0.15 });
}

/** The contents rail fades in and its rows slide off the line. (Run by the island, once it has hydrated.) */
export function railIntro(rail: Element) {
  release(rail);
  return gsap
    .timeline()
    .from(rail, { autoAlpha: 0, y: 10, duration: 0.5, ease: 'power2.out' }, 0)
    .from(q(rail, '.ps-toc li'), { autoAlpha: 0, x: -8, duration: 0.3, stagger: 0.05, ease: 'power2.out' }, 0.15);
}

/** The contents accordion (narrow screens). */
export function openPanel(panel: HTMLElement) {
  gsap.killTweensOf(panel);
  return gsap.fromTo(panel, { height: panel.offsetHeight }, { height: 'auto', duration: 0.5, ease: EASE.snap });
}
export function closePanel(panel: HTMLElement) {
  gsap.killTweensOf(panel);
  return gsap.fromTo(panel, { height: panel.offsetHeight }, { height: 0, duration: 0.32, ease: 'power2.inOut' });
}

/** The lightbox's figure switches on like a CRT. */
export function lightboxOn(frame: Element) {
  gsap.killTweensOf(frame);
  return gsap.timeline().crtOn(frame);
}
