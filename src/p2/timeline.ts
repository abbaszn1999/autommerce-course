import { BEAT, BEAT_AT, BEAT_S, DROP_S, FPS, fr, HIT, voEnd, voLen, wordAt } from "./base";

/**
 * The edit is driven by the voice: every shot is cut on the first beat after its line ends (plus the
 * breath the shot needs to finish), and the next line starts on the cut. Nothing waits on a finished sentence.
 * Times here run on the main clock; each opening sits in front of it (openings.ts).
 */
const after = (cue: string, start: number, gap: number) => start + voEnd(`p2-${cue}`) + gap;
/** Beats after the drop of the first beat at least `gap` seconds after `t`. */
const beatAfter = (t: number, gap: number) => Math.ceil((t + gap - DROP_S) / BEAT_S - 1e-6);

const hookCut = BEAT_AT(-11);
const p1 = hookCut + 0.2;
// "Or, one platform." ends a breath before the drop.
const t1 = DROP_S - 0.5 - voEnd("p2-t1");
const t2 = DROP_S + 0.15;

const enrich = beatAfter(after("t2", t2, 0), 0.3);
const c1 = BEAT_AT(enrich) + 0.1;
const c1b = after("c1", c1, 0.3);
const gallery = beatAfter(after("c1b", c1b, 0), 0.3);
const c2 = BEAT_AT(gallery) + 0.06;
const viz = beatAfter(after("c2", c2, 0), 0.3);
const c3 = BEAT_AT(viz) + 0.06;
// The landing page gets its swipe after the line: the one designed pause in the film.
const chat = beatAfter(after("c3", c3, 0), 1.1);
const v1 = BEAT_AT(chat) + 0.06;
const v1b = after("v1", v1, 0.4);
const growth = beatAfter(after("v1b", v1b, 0), 0.45);
const v2 = BEAT_AT(growth) + 0.06;
const google = beatAfter(after("v2", v2, 0), 0.45);
const g1 = BEAT_AT(google) + 0.06;
const metaPlan = beatAfter(after("g1", g1, 0), 0.3);
const m1 = BEAT_AT(metaPlan) + 0.12;
// "In a click" lands on a drum hit, and so does the A/B winner after it.
const m2 = HIT.any1 - wordAt("p2-m2", "click");
const metaCal = Math.floor((m2 - 0.1 - DROP_S) / BEAT_S);
const CUT = { enrich, gallery, viz, chat, growth, google, metaPlan, metaCal } as const;
// The second "Any" and "yes" land on hits.
const a1 = HIT.any4 - wordAt("p2-a1", "Any", 1);
const a2 = HIT.teams - wordAt("p2-a2", "yes");
// "One subscription" lands on the music's big hit, "as software" on its last.
const e1 = HIT.one - wordAt("p2-e1", "one") - 0.04;
const e2 = HIT.end2 - wordAt("p2-e2", "as");
const e3 = after("e2", e2, 0.32);

const CUE_S = { p1, t1, t2, c1, c1b, c2, c3, v1, v1b, v2, g1, m1, m2, a1, a2, e1, e2, e3 } as const;
export type CueName = keyof typeof CUE_S;

/** Frame each line starts on. */
export const AT = Object.fromEntries(Object.entries(CUE_S).map(([k, s]) => [k, fr(s)])) as Record<CueName, number>;
/** Frame `w` is spoken in line `cue`. */
export const WD = (cue: CueName, w: string, nth = 0) => fr(CUE_S[cue] + wordAt(`p2-${cue}`, w, nth));
/** Frame the last word of line `cue` ends. */
export const SAID = (cue: CueName) => fr(CUE_S[cue] + voEnd(`p2-${cue}`));
export const VO_EVENTS = (Object.keys(CUE_S) as CueName[]).map((k) => ({ id: `p2-${k}`, at: AT[k], len: voLen(`p2-${k}`) }));

const anyCut = fr(HIT.any3) - 4;
const moneyCut = fr(a2 + voEnd("p2-a2") + 0.34);
const endCut = fr(e2) - 2;
export const END = fr(e3 + voEnd("p2-e3")) + Math.round(1.7 * FPS);

/** Shot windows, in frames. `hook` is the slot the opening fills. */
export const S = {
  hook: [0, fr(hookCut)],
  teams: [fr(hookCut), BEAT(0)],
  turn: [BEAT(0), BEAT(CUT.enrich)],
  enrich: [BEAT(CUT.enrich), BEAT(CUT.gallery)],
  gallery: [BEAT(CUT.gallery), BEAT(CUT.viz)],
  viz: [BEAT(CUT.viz), BEAT(CUT.chat)],
  chat: [BEAT(CUT.chat), BEAT(CUT.growth)],
  growth: [BEAT(CUT.growth), BEAT(CUT.google)],
  google: [BEAT(CUT.google), BEAT(CUT.metaPlan)],
  metaPlan: [BEAT(CUT.metaPlan), BEAT(CUT.metaCal)],
  metaCal: [BEAT(CUT.metaCal), anyCut],
  any: [anyCut, moneyCut],
  money: [moneyCut, endCut],
  end: [endCut, END],
} as const;

/** Every cut between shots, for the transition sound. `chapter` marks a change of agent or act. */
export const CUTS = [
  { at: S.teams[0], chapter: true },
  { at: S.enrich[0], chapter: true },
  { at: S.gallery[0], chapter: false },
  { at: S.viz[0], chapter: false },
  { at: S.chat[0], chapter: true },
  { at: S.growth[0], chapter: false },
  { at: S.google[0], chapter: true },
  { at: S.metaPlan[0], chapter: true },
  { at: S.metaCal[0], chapter: false },
  { at: S.any[0], chapter: true },
  { at: S.end[0], chapter: true },
] as const;
