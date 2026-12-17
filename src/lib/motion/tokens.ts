// Sites motion vocabulary for GSAP

export const EASE = {
    out: 'power3.out',
    in: 'power2.in',
    snap: 'expo.out',
    pop: 'back.out(2)',
    spring: 'elastic.out(1, 0.5)',
    hud: 'cubic-bezier(.2,.9,.2,1)'
} as const;

export const DUR = {
    fast: 0.2,
    base: 0.4,
    slow: 0.6,
    decode: 0.55,
} as const;

export const STAGGER = {
    tight: 0.035,
    base: 0.05,
    loose: 0.11,
} as const;