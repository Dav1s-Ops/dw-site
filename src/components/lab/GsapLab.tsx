import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/motion";

const box = 'size-12 bg-electro-green';

export function GsapLab() {
    const scope = useRef<HTMLDivElement>(null);
    const [runs, setRuns] = useState(0);

    // 1. A tween: one element, one set of properties, one duration.
    useGSAP(() => {
        gsap.to('.lab-tween', { x: 240, rotation: 45, duration: 1.2, ease: 'power3.out', repeat: -1, yoyo: true });
    }, { scope });

    // 2. A timeline: tweens in q sequence, placed with the position parameter. 
    const tl = useRef<gsap.core.Timeline>(null);
    useGSAP(() => {
        tl.current = gsap.timeline({ paused: true })
            .from('.lab-tl .a', { x: -40, autoAlpha: 0, duration: 0.4 })
            .from('.lab-tl .b', { x: -40, autoAlpha: 0, duration: 0.4 }, '-=0.2')
            .from('.lab-tl .c', { scale: 0, duration: 0.5, ease: 'back.out(2)' }, '<')
            .addLabel('done')
            .to('.lab-tl .c', { backgroundColor: '#30c2f6', duration: 0.3 }, 'done+=0.1');
    }, { scope });

    // 3. contextSafe: animations made in ecent handlers get cleaned up too.
    const { contextSafe } = useGSAP({ scope, dependencies: [runs] });
    const pulse = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
        gsap.fromTo(e.currentTarget, { scale: 0.9 }, { scale: 1, duration: 2.5, ease: 'elastic.out(1, 0.4)' });
    });

    // 4. Stagger + matchMedia: the same list, animated only when motion is welcome.
    useGSAP(() => {
        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
            gsap.from('.lab-stagger li', { y: 16, autoAlpha: 0, stagger: 0.08, duration: 0.5 });
        });
    }, { scope, dependencies: [runs], revertOnUpdate: true });

      // 5. A plugin: ScrambleText decodes a string from random glyphs.
    useGSAP(() => {
        gsap.to('.lab-scramble', { duration: 1, scrambleText: { text: 'SIGNAL ACQUIRED', chars: 'upperCase', speed: 0.6 } });
    }, { scope, dependencies: [runs], revertOnUpdate: true });

    // 6. Effects: the site's named motions, used like the built=in timeline methods
    const playEffects = contextSafe(() => {
        gsap.timeline()
            .crtOn('.lab-fx .screen')
            .decode('.lab-fx .title', { text: 'CRT SWITCH-ON' }, '<0.2')
            .bracketsIn('.lab-fx .brk', {}, '<');
    });


    return (
        <div ref={scope} className="flex w-full flex-col gap-8">
            <section className="flex flex-col gap-3">
                <h2 className="font-display text-lg">1 · Tween</h2>
                <div className={`lab-tween ${box}`} />
            </section>
            <section className="lab-tl flex flex-col gap-3">
                <h2 className="font-display text-lg">2 · Timeline</h2>
                <div className="flex gap-3">
                    <div className={`a ${box}`} />
                    <div className={`b ${box}`} />
                    <div className={`c ${box}`} />
                </div>
                <div className="flex gap-2">
                    <button className="h-11 border border-gray px-4" onClick={() => tl.current?.restart()}>Play</button>
                    <button className="h-11 border border-gray px-4" onClick={() => tl.current?.reverse()}>Reverse</button>
                    <button className="h-11 border border-gray px-4" onClick={() => tl.current?.timeScale(0.25).restart()}>Slow-mo</button>
                </div>
            </section>
            <section className="flex flex-col gap-3">
                <h2 className="font-display text-lg">3 · contextSafe</h2>
                <button className="h-11 w-40 border border-gray" onClick={pulse}>Click me</button>
            </section>
            <section className="flex flex-col gap-3">
                <h2 className="font-display text-lg">4 · Stagger + matchMedia</h2>
                <ul className="lab-stagger flex gap-2">
                {['Home', 'Work', 'Projects', 'Blog', 'Contact'].map((n) => <li key={n} className="border border-gray px-3 py-2 font-mono text-xs">{n}</li>)}
                </ul>
                <button className="h-11 w-40 border border-gray" onClick={() => setRuns((r) => r + 1)}>Replay ({runs})</button>
            </section>
            <section className="flex flex-col gap-3">
                <h2 className="font-display text-lg">5 · ScrambleText</h2>
                <p className="lab-scramble font-mono text-electro-green">NO CARRIER</p>
            </section>
            <section className="lab-fx flex flex-col gap-3">
                <h2 className="font-display text-lg">6 · Effects</h2>
                <div className="relative w-72">
                <div className="screen cut flex h-32 items-center justify-center bg-ink-2">
                    <p className="title readout text-smoke">STANDBY</p>
                </div>
                <svg className="brk absolute -top-1.5 -left-1.5 size-6 fill-none stroke-electro-green stroke-2" viewBox="0 0 22 22"><path d="M1 15V8L8 1h7" /></svg>
                <svg className="brk absolute -right-1.5 -bottom-1.5 size-6 fill-none stroke-electro-green stroke-2" viewBox="0 0 22 22"><path d="M21 7v7l-7 7H7" /></svg>
                </div>
                <button className="h-11 w-40 border border-gray" onClick={playEffects}>Switch on</button>
            </section>
        </div>
    )
}