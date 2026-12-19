import { useState } from 'react';
import { useStore } from '@nanostores/react';
import { $soundEnabled, SFX, sfx, type Sfx } from '@/stores/sound';

const names = Object.keys(SFX) as Sfx[];
const file = (name: Sfx) => SFX[name].replace('/sounds/', '');

// The moments to audition sounds against, each starting on what SFX assigns today.
const slots = { hover: 'focus', click: 'select', open: 'blade', close: 'down' } satisfies Record<string, Sfx>;
type Slot = keyof typeof slots;

const btn = 'border border-gray px-4 h-11 hover:border-electro-green';

export function SoundBoard() {
  const enabled = useStore($soundEnabled);
  const [volume, setVolume] = useState(0.2);
  const [pick, setPick] = useState<Record<Slot, Sfx>>(slots);
  const [open, setOpen] = useState(false);
  const play = (name: Sfx) => sfx(name, volume);

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className={btn} aria-pressed={!!enabled} onClick={() => $soundEnabled.set(!enabled)}>
          Sound {enabled ? 'on' : 'off'}
        </button>
        <label className="flex h-11 items-center gap-3 font-mono text-xs">
          Volume
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
          />
          {Math.round(volume * 100)}%
        </label>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-lg">All sounds</h2>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {names.map((name) => (
            <button
              key={name}
              type="button"
              className="flex flex-col items-start border border-gray p-3 text-left hover:border-electro-green"
              onClick={() => play(name)}
            >
              <span className="font-mono text-sm">{name}</span>
              <span className="font-mono text-[10px] break-all opacity-60">{file(name)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-lg">Try a combination</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {(Object.keys(slots) as Slot[]).map((slot) => (
            <label key={slot} className="flex flex-col gap-1 font-mono text-xs uppercase">
              {slot}
              <select
                className="h-11 border border-gray bg-ink-2 px-2 normal-case"
                value={pick[slot]}
                onChange={(e) => {
                  const name = e.target.value as Sfx;
                  setPick({ ...pick, [slot]: name });
                  play(name);
                }}
              >
                {names.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="flex flex-col items-start gap-3">
          <button
            type="button"
            className={btn}
            onPointerEnter={() => play(pick.hover)}
            onClick={() => {
              play(open ? pick.close : pick.open);
              setOpen(!open);
            }}
          >
            {open ? 'Close panel' : 'Open panel'}
          </button>
          <button
            type="button"
            className={btn}
            onPointerEnter={() => play(pick.hover)}
            onClick={() => play(pick.click)}
          >
            Plain button
          </button>
          {open && <div className="w-72 border border-electro-green p-6 font-mono text-xs">PANEL OPEN</div>}
        </div>
      </section>
    </div>
  );
}
