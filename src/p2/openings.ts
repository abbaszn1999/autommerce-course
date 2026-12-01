import { BEAT_S, fr, voEnd, voLen, wordAt } from "./base";
import { S } from "./timeline";

/**
 * Two openings for the same film. Each one plays on its own clock from frame 0, and the main film
 * (teams onwards) is slid in right behind it: `offset` frames earlier than its own clock (never later),
 * with the music started as far into the track to stay on the beat.
 */
export type Opening = "todo" | "live";

const after = (cue: string, start: number, gap: number) => start + voEnd(`p2-${cue}`) + gap;

// "Enrich the catalog… Run Meta." and then the weight of it: "Every week. For every SKU."
const k1 = 0.75;
const k2 = after("k1", k1, 0.34);
// "Your store is live…" "But every page could sell more." and the four upgrades.
const l1 = 0.3;
const l2 = after("l1", l1, 0.3);
const l3 = after("l2", l2, 0.28);

const CUES = { todo: { k1, k2 }, live: { l1, l2, l3 } } as const;
const LEN = { todo: after("k2", k2, 0.42), live: after("l3", l3, 0.5) } as const;

/** Frames the opening lasts: the main film's teams shot starts here. */
export const OPEN_LEN = { todo: fr(LEN.todo), live: fr(LEN.live) } as const;
/** Where the main clock sits on the film: main frame = film frame - offset. */
export const OFFSET = { todo: OPEN_LEN.todo - S.hook[1], live: OPEN_LEN.live - S.hook[1] } as const;

type OpenCue = "k1" | "k2" | "l1" | "l2" | "l3";
const START: Record<OpenCue, number> = { ...CUES.todo, ...CUES.live };
/** Frame `w` (its `nth` time) is spoken in an opening's line. */
export const OW = (cue: OpenCue, w: string, nth = 0) => fr(START[cue] + wordAt(`p2-${cue}`, w, nth));
/** Frame an opening's line starts on. */
export const OAT = (cue: OpenCue) => fr(START[cue]);
/** Frame the last word of an opening's line ends. */
export const OSAID = (cue: OpenCue) => fr(START[cue] + voEnd(`p2-${cue}`));
/** Film frame of beat `n` counted from the drop, inside an opening (its beats run on the music too). */
export const OBEAT = (o: Opening, n: number) => fr(OPEN_LEN[o] / 30 + (n + 11) * BEAT_S);

export const OPEN_VO = (o: Opening) =>
  Object.entries(CUES[o]).map(([k, s]) => ({ id: `p2-${k}`, at: fr(s), len: voLen(`p2-${k}`) }));
