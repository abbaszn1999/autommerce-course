import { fr, PERIOD, word } from "./base";

/** The drop: the music's first full downbeat (s). Every cue sits on a beat counted from it. */
export const ANCHOR = 15.975;
export const B = (n: number) => ANCHOR + n * PERIOD;
export const FB = (n: number) => fr(B(n));

/** Each voice line, by the beat it starts on (negative = before the drop). */
const CUES = {
  hook: -24,
  cost: -14,
  bye: -7,
  meet: 1,
  tag: 7,
  hub: 17,
  ci: 28,
  ci2: 38,
  ci3: 56,
  vi: 62,
  vi2: 80,
  vi3: 88,
  ge: 100,
  ge2: 110,
  ge3: 116,
  ag: 136,
  end1: 158,
  end2: 169,
} as const;
export type CueName = keyof typeof CUES;

/** Global frame each line starts on. */
export const AT = Object.fromEntries(Object.entries(CUES).map(([k, n]) => [k, FB(n)])) as Record<CueName, number>;
/** Global frame `w` is spoken in line `cue`. */
export const W = (cue: CueName, w: string, nth = 0) => AT[cue] + word(`os2-${cue}`, w, nth);

export const DROP = FB(0);
export const END = fr(100);
export const VO_EVENTS = (Object.keys(CUES) as CueName[]).map((k) => ({ id: `os2-${k}`, at: AT[k] }));
