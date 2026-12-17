import React, { useEffect, useState, useRef } from "react";
import { useStore } from "@nanostores/react";
import { House, Briefcase, CodeXml, BookOpen, Mail, Volume2, VolumeX, Menu, X } from "lucide-react";
import { gsap, useGSAP, canHover, reducedMotion } from "@/lib/motion";
import { NAV, sectionFor, type NavKey } from "@/lib/nav";
import { $soundEnabled, sfx } from "@/stores/sound";
import { $uplink, $uplinkReady } from "@/stores/hud";

const ICONS: Record<NavKey, typeof House> = { 
    home: House, 
    work: Briefcase,
    projects: CodeXml,
    blog: BookOpen,
    contact: Mail
};
const ROW = 52;
const SOUND_ROW = NAV.length;

type Props = { path: string };

export function DockNav({ path: initialPath }: Props) {
    const [path, setPath] = useState(initialPath);
    useEffect(() => {
        const sync = () => setPath(location.pathname);
        document.addEventListener('astro:page-load', sync);
        return () => document.removeEventListener('astro:page-load', sync);
    }, []);

    const sound = useStore($soundEnabled);
    const uplink = useStore($uplink);
    const [hover, setHover] = useState<number | null>(null);
    const [menuOpen, setMenuOpen] = useState(false);

    const current = uplink ? 'contact' : sectionFor(path);
    const currentIdx = NAV.findIndex((n) => n.key === current);
    const idx = hover ?? currentIdx;
    const top = 8 + idx * ROW + (idx === SOUND_ROW ? 13 : 0) + 8;
    const label = hover === SOUND_ROW ? (sound ? 'Sound on' : 'Sound off') : NAV[idx]?.label;

    const enter = (i: number) => {
        setHover(i);
        if (canHover()) sfx('back', 0.15);
    };

    const toggleSound = () => {
        if (sound) { sfx('down'); $soundEnabled.set(false); }
        else { $soundEnabled.set(true); sfx('notify'); }
    };

    const onNav = (key: NavKey) => (e: React.MouseEvent) => {
        sfx('select', 0.1);
        setMenuOpen(false);
        if (key === 'contact' && $uplinkReady.get()) {
            e.preventDefault();
            $uplink.set('open');
        } else if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
            setPath(NAV.find((n) => n.key === key)!.href);
        }
    };

    // the phone/responsive menu
    const menuRef = useRef<HTMLDivElement>(null);
    const menuBtn = useRef<HTMLButtonElement>(null);
    const tl = useRef<gsap.core.Timeline>(null);

    useGSAP(() => {
        tl.current = gsap
            .timeline({
                paused: true,
                onComplete: () => menuRef.current?.querySelector<HTMLElement>('.hud-mi')?.focus({ preventScroll: true}),
                onReverseComplete: () => gsap.set(menuRef.current, { display: 'none' }),
            })
            .set(menuRef.current, { display: 'flex'})
            .fromTo(menuRef.current, { backgroundColor: 'rgba(0,0,0,0)', backdropFilter: 'blur(0px)'}, { backgroundColor: 'rgba(0,0,0,0.94)', backdropFilter: 'blur(8px)', duration: 0.25})
            .riseIn('[data-menu-item], [data-menu-title]', { stagger: 0.04, y: -12 }, '<0.05' );
    }, { scope: menuRef});

    useEffect(() => {
        const t = tl.current;
        if (!t) return;
        const instant = reducedMotion();
        if (menuOpen) {
            if (instant) {
                t.progress(1, false);
            } else {
                t.timeScale(1).play();
            } 
        } else if (t.progress() > 0) {
            if (instant) {
                t.progress(0);
                gsap.set(menuRef.current, { display: 'none' });
            } else {
                t.timeScale(1.6).reverse(); // close a little faster than it opened
            }
        }
    }, [menuOpen]);

    useEffect(() => {
        if (!menuOpen) return;
        document.documentElement.style.overflow = 'hidden';
        return () => { document.documentElement.style.overflow = ''; };
    }, [menuOpen]);

    // Esc closes the menu wherever focus is
    useEffect(() => {
        if (!menuOpen) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') toggleMenu(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    });

    const toggleMenu = () => {
        sfx(menuOpen ? 'hudClose' : 'hudOpen', 0.2);
        if (menuOpen) {
            menuBtn.current?.focus({ preventScroll: true });
        }
        setMenuOpen(!menuOpen);
    };

    const SoundIcon = sound ? Volume2 : VolumeX;

    return (
        <>
            {/* Desktop dock, >=1280px */}
            <nav aria-label="Main" onPointerLeave={() => setHover(null)} className="fixed top-1/2 left-7 z-40 hidden -translate-y-1/2 flex-col xl:flex">
                <div className="cut bg-gray p-px">
                    <div className="cut relative flex flex-col bg-ink-rise py-2">
                        <span className="hud-ind" aria-hidden="true" style={{ top }}/>
                        {NAV.map((n, i) => {
                            const Icon = ICONS[n.key];
                            return (
                                <a
                                    key={n.key}
                                    href={n.href}
                                    aria-label={n.label}
                                    aria-current={current === n.key ? 'page' : undefined}
                                    className="hud-dk"
                                    onPointerEnter={() => enter(i)}
                                    onMouseDown={() => sfx('focus', 0.1)}
                                    onFocus={() => setHover(i)}
                                    onClick={onNav(n.key)}
                                >
                                    <Icon size={22} strokeWidth={1.8} aria-hidden="true"/>
                                </a>
                            );
                        })}
                        <span aria-hidden="true" className="mx-3 my-1.5 h-px bg-gray" />
                        <button type="button" className="hud-dk" aria-label="Sound" aria-pressed={!!sound} onPointerEnter={() => enter(SOUND_ROW)} onClick={toggleSound}>
                            <SoundIcon size={20} strokeWidth={1.8} aria-hidden="true" />
                        </button>
                    </div>
                </div>
                <span className="hud-dlab" aria-hidden="true" style={{ top: top + 1, opacity: hover == null ? 0 : 1}}>
                    <span className="in">
                        {label}
                    </span>
                </span>
            </nav>
            {/* Small screens: sound + menu buttons, top right */}
            <div className="fixed top-4 right-4 z-40 flex gap-2.5 xl:hidden">
                <button type="button" className="hud-btn" style={{ '--s': '44px' } as React.CSSProperties} aria-label="Sound" aria-pressed={!!sound} onClick={toggleSound}>
                    <span className="b cut" /><span className="f cut"><SoundIcon size={20} strokeWidth={1.8} aria-hidden="true" /></span>
                </button>
                <button ref={menuBtn} type="button" className="hud-btn" style={{ '--s': '44px' } as React.CSSProperties} aria-label="Open menu" aria-expanded={menuOpen} onClick={toggleMenu}>
                    <span className="b cut" /><span className="f cut"><Menu size={20} strokeWidth={2} aria-hidden="true" /></span>
                </button>
            </div>

            <div
                ref={menuRef}
                onClick={(e) => { if (e.target === e.currentTarget) toggleMenu(); }}
                className="fixed inset-0 z-50 hidden flex-col items-center justify-center gap-3 p-6"
            >
                <button data-menu-close type="button" className="hud-btn absolute top-4 right-4" style={{ '--s': '44px' } as React.CSSProperties} aria-label="Close menu" onClick={toggleMenu}>
                    <span className="b cut" /><span className="f cut"><X size={20} strokeWidth={2} aria-hidden="true" /></span>
                </button>
                <p data-menu-title aria-hidden="true" className="readout mb-3">// navigate</p>
                <nav aria-label="Main" className="flex w-[min(100%,420px)] flex-col gap-2.5">
                {NAV.map((n, i) => {
                    const Icon = ICONS[n.key];
                    return (
                        <div key={n.key} data-menu-item>
                            <a 
                                href={n.href} 
                                className="hud-mi cut" 
                                aria-current={current === n.key ? 'page' : undefined}
                                onMouseDown={() => sfx('focus', 0.1)} 
                                onPointerEnter={() => canHover() && sfx('back', 0.15)} 
                                onClick={onNav(n.key)} 
                                tabIndex={menuOpen ? 0 : -1}
                            >
                                <span className="in cut">
                                <span className="font-mono text-[11px] font-bold opacity-60">0{i + 1}</span>
                                    <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                                    {n.label}
                                </span>
                            </a>
                        </div>
                    );
                })}
                </nav>
            </div>
        </>
    );
}
