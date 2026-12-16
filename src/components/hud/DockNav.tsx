import React, { useEffect, useState } from "react";
import { useStore } from "@nanostores/react";
import { House, Briefcase, CodeXml, BookOpen, Mail, Volume2, VolumeX } from "lucide-react";
import { canHover } from "@/lib/motion";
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
        sfx('blade');
        if (key === 'contact' && $uplinkReady.get()) {
            e.preventDefault();
            $uplink.set('open');
        }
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
        </>
    );
}
