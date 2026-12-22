import { atom } from 'nanostores';

export const $readout = atom<string | null>(null);
export const $uplink = atom<null | 'open' | 'tx' | 'ack'>(null);

// Set to tru by the uplink once it has mounted so the nav knows Contact can open it in place
export const $uplinkReady = atom(false);
