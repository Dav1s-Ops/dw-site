import { atom } from 'nanostores';

export const $soundEnabled = atom<boolean | null>(null);

const KEY = 'dw:sound';

if (typeof window !== 'undefined') {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved !== null) $soundEnabled.set(saved === 'true');
  } catch {}
  $soundEnabled.listen((value) => {
    try {
      localStorage.setItem(KEY, String(value));
    } catch {}
  });
}

// HUD sound library
export const SFX = {
  focus: '/sounds/vk_Focus.wav', // link hover
  select: '/sounds/vk_Select.wav', // link / button click
  back: '/sounds/btn_backG.wav', // nav hover
  blade: '/sounds/BladeSwitch_1.wav', // nav click, menu open, uplink open
  up: '/sounds/snd_channelup.wav',
  down: '/sounds/snd_channeldown.wav', // close, sound off, errors
  notify: '/sounds/NotifyPopup.wav', // sound on, message sent

  // Unassigned for now, will update names as they get assigned to jobs
  hudOpen: '/sounds/HUD_open.wav',
  hudClose: '/sounds/HUD_close.wav',
  bladeOpen: '/sounds/BladeOpen.wav',
  blade2: '/sounds/BladeSwitch_2.wav',
  blade3: '/sounds/BladeSwitch_3.wav',
  tab: '/sounds/tab_Switch.wav',
  btnFocus: '/sounds/btn_Focus.wav',
  inactiveFocus: '/sounds/btn_InactiveFocus.wav',
  inactiveSelect: '/sounds/btn_InactiveSelect.wav',
  progress: '/sounds/progress_meter.wav',
  complete: '/sounds/dl_complete.wav',
  up2: '/sounds/snd_channelup2.wav',
  down2: '/sounds/snd_channeldown2.wav',
} as const;
export type Sfx = keyof typeof SFX;

const cache = new Map<string, HTMLAudioElement>();

export function playSound(src: string, volume = 0.2) {
  if (!$soundEnabled.get()) return;
  let audio = cache.get(src);
  if (!audio) {
    audio = new Audio(src);
    cache.set(src, audio);
  }
  audio.volume = volume;
  audio.currentTime = 0;
  audio.play().catch(() => {});
}

// Use: play by name: sfx('blade')
export const sfx = (name: Sfx, volume?: number) => playSound(SFX[name], volume);
