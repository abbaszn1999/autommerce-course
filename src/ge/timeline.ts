import grid from "./grid.json";
import meta from "../../public/vo/ge/meta.json";
import { fr } from "../os/base";

/** The music's slam (s): pop-track-03's first full downbeat after the intro build. */
export const ANCHOR = 4.481;
export const PERIOD: number = grid.period;
export const B = (n: number) => ANCHOR + n * PERIOD;
export const FB = (n: number) => fr(B(n));
export const HITS: number[] = grid.hits;
/** Frame of the drum hit nearest to `sec`. */
export const onHit = (sec: number) => fr(HITS.reduce((a, b) => (Math.abs(b - sec) < Math.abs(a - sec) ? b : a)));

type Cue = { seconds: number; words: Array<{ w: string; s: number; e: number }> };
const VO = meta as Record<string, Cue>;

/** Each voice line, by the beat it starts on (negative = before the slam). */
const CUES = {
  hook: -7.6,
  traffic: -4,
  meet: 1,
  tag: 5,
  research: 11,
  extract: 18,
  match: 27,
  build: 33,
  content: 40,
  rank: 50,
  money: 60,
  end: 70,
} as const;
export type CueName = keyof typeof CUES;

export const AT = Object.fromEntries(Object.entries(CUES).map(([k, n]) => [k, FB(n)])) as Record<CueName, number>;
/** Global frame `w` (its `nth` occurrence) is spoken in line `cue`. */
export const W = (cue: CueName, w: string, nth = 0) => {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const hits = VO[`ge-${cue}`].words.filter((x) => norm(x.w) === norm(w));
  if (!hits[nth]) throw new Error(`"${w}" not spoken in ge-${cue}`);
  return AT[cue] + fr(hits[nth].s);
};
export const voLen = (cue: CueName) => Math.ceil(VO[`ge-${cue}`].seconds * 30);

export const SLAM = FB(0);
/** The phrase-ending hit the call to action lands on. */
export const FINAL = FB(79);
export const END = fr(50);
export const VO_EVENTS = (Object.keys(CUES) as CueName[]).map((k) => ({ cue: k, id: `ge-${k}`, at: AT[k] }));

/** Brand colours of the Growth Engine on top of the OS palette. */
export const G = {
  green: "#22C55E",
  lime: "#A3E635",
  mint: "#4ADE80",
  teal: "#10B981",
  violet: "#8B5CF6",
  red: "#F43F5E",
};
