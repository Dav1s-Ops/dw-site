import { gsap } from 'gsap';
import type { Flip as FlipPlugin } from 'gsap/Flip';
import { useGSAP } from '@gsap/react';
import { EASE, DUR } from './tokens';
import './effects';

gsap.defaults({ ease: EASE.out, duration: DUR.base });
export let Flip: typeof FlipPlugin;
export { gsap, useGSAP };
export * from './tokens';

if (typeof window !== 'undefined') {
  const [{ ScrambleTextPlugin }, { TextPlugin }, flip, { DrawSVGPlugin }] = await Promise.all([
    import('gsap/ScrambleTextPlugin'),
    import('gsap/TextPlugin'),
    import('gsap/Flip'),
    import('gsap/DrawSVGPlugin'),
  ]);
  gsap.registerPlugin(useGSAP, ScrambleTextPlugin, TextPlugin, flip.Flip, DrawSVGPlugin);
  Flip = flip.Flip;

  if (import.meta.env.DEV) Object.assign(window, { gsap });
}

/** Lets go of what data-hold was hiding (see hud.css). Call it first thing in an intro, before GSAP reads any styles. */
export const release = (root: Element) => root.removeAttribute('data-hold');

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const canHover = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
