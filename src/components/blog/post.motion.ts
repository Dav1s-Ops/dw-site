// The post page's motion. Reading mode only animates on arrival: nothing moves while you read.
import { gsap, EASE } from '@/lib/motion';

const q = (root: Element, sel: string) => Array.from(root.querySelectorAll<HTMLElement>(sel));

/** Header rows fade up, the title decodes, then the body and footer settle in. (Astro-rendered parts only.) */
export function postIntro(root: Element) {
  return gsap
    .timeline({ delay: 0.15 })
    .from(q(root, '[data-reveal]'), { autoAlpha: 0, y: 8, duration: 0.4, stagger: 0.06 }, 0)
    .decode(root.querySelector('h1 [data-text]')!, { duration: 0.6 }, 0.1)
    .from(q(root, '.post-body, .reader-foot'), { autoAlpha: 0, y: 10, duration: 0.5, ease: 'power2.out' }, 0.45);
}

/** The contents rail fades in and its rows slide off the dashed line. (Run by the island, once it has hydrated.) */
export function railIntro(rail: Element) {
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
