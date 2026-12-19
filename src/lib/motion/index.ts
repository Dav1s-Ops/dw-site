import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { EASE, DUR } from './tokens';
import './effects';

gsap.defaults({ ease: EASE.out, duration: DUR.base });

if (typeof window !== 'undefined') {
  const { ScrambleTextPlugin } = await import('gsap/ScrambleTextPlugin');
  gsap.registerPlugin(useGSAP, ScrambleTextPlugin);

  if (import.meta.env.DEV) Object.assign(window, { gsap });
}

export { gsap, useGSAP };
export * from './tokens';

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const canHover = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const [{ ScrambleTextPlugin }, { TextPlugin }] = await Promise.all([
  import('gsap/ScrambleTextPlugin'),
  import('gsap/TextPlugin'),
]);
gsap.registerPlugin(useGSAP, ScrambleTextPlugin, TextPlugin);
