import { gsap } from "gsap";
import { DUR, EASE } from "./tokens";

// Custom named motions. Registerd once, usable two ways:
//      gsap.effects.crtOn(el)
//      tl.crtOn(el, {}, '0.1')

// **CRT switch-on
gsap.registerEffect({
    name: "crtOn",
    extendedTimeline: true,
    defaults: {},
    effect: (targets: gsap.TweenTarget) =>
        gsap
            .timeline()
            .fromTo(targets, { 
                autoAlpha: 0, 
                scaleX: 0.4, 
                scaleY: 0.012, 
                filter: 'brightness(4)' 
            }, { 
                autoAlpha: 1,
                scaleX: 1,
                duration: 0.18,
                ease: 'power2.out'
            })
            .to(targets, {
                scaleY: 1,
                filter: 'brightness(1)',
                duration: 0.4,
                ease: EASE.snap,
                clearProps: 'transform,filter'
            }),
});

// ** CRT switch-off
gsap.registerEffect({
    name: 'crtOff',
    extendedTimeline: true,
    defaults: {},
    effects: (targets: gsap.TweenTarget) =>
        gsap
            .timeline()
            .to(targets, {
                scaleY: 0.012,
                filter: 'brightness(3)',
                duration: 0.16,
                ease: EASE.in
            })
            .to(targets, {
                scaleX: 0,
                autoAlpha: 0,
                duration: 0.12,
                ease: EASE.in
            }),
});

// ** Decode text
gsap.registerEffect({
    name: 'decode',
    extendedTimeline: true,
    defaults: { duration: DUR.decode },
    effect: (targets: gsap.TweenTarget, config: { duration: number, text?: string }) => {
        const els = gsap.utils.toArray<HTMLElement>(targets);
        return gsap.timeline().add(
            els.map((el) =>
                gsap.to(el, {
                    duration: config.duration,
                    ease: 'none',
                    scrambleText: { 
                        text: config.text ?? el.dataset.text ?? el.textContent ?? '', 
                        chars: '!<>-_\\/[]{}=+*^?#ABCDEFGHJKLMNPQRSTUVWXYZ0123456789', 
                        speed: 1 
                    },
                }),
            ),
        );
    },
});

// ** Bracket stroke snap-in
gsap.registerEffect({
    name: 'bracketsIn',
    extendedTimeline: true,
    defaults: { stagger: 0.06 },
    effect: (targets: gsap.TweenTarget, config: { stagger: number }) =>
        gsap.from(targets, {
            autoAlpha: 0,
            scale: 2.2,
            duration: 0.45,
            ease: EASE.pop,
            stagger: config.stagger
        }),
});

// ** Rows fading into place
gsap.registerEffect({
    name: 'riseIn',
    extendedTimeline: true,
    defaults: { stagger: 0.05, y: 8 },
    effect: (targets: gsap.TweenTarget, config: { stagger: number; y: number }) =>
        gsap.from(targets, { autoAlpha: 0, y: config.y, duration: DUR.base, ease: EASE.out, stagger: config.stagger }),
});