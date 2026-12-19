// Declare effects registered in effects.ts so they type-check
// Merges customs types with gsap.core namespace

declare namespace gsap.core {
  interface Timeline {
    crtOn(targets: gsap.TweenTarget, config?: object, position?: gsap.Position): Timeline;
    crtOff(targets: gsap.TweenTarget, config?: object, position?: gsap.Position): Timeline;
    decode(
      targets: gsap.TweenTarget,
      config?: { duration?: number; text?: string },
      position?: gsap.Position,
    ): Timeline;
    bracketsIn(targets: gsap.TweenTarget, config?: { stagger?: number }, position?: gsap.Position): Timeline;
    riseIn(targets: gsap.TweenTarget, config?: { stagger?: number; y?: number }, position?: gsap.Position): Timeline;
  }
}
