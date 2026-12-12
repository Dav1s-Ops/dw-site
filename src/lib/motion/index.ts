import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

if (typeof window !== 'undefined') {
    const { ScrambleTextPlugin } = await import('gsap/ScrambleTextPlugin');
    gsap.registerPlugin(useGSAP, ScrambleTextPlugin);

    if (import.meta.env.DEV) Object.assign(window, { gsap });
}

export { gsap, useGSAP };

export const reducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce').matches;

export const canHover = () =>
    typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;