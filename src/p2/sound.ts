import { BEAT, BEAT_S, FPS, fr, HIT } from "./base";
import { type Opening, OSAID, OW } from "./openings";
import { AT, CUTS, S, SAID, WD } from "./timeline";

/** Sound design: each effect with the frames from its file start to its peak (`lead`),
 * so an event lands the peak, not the file start, on its frame. */
export const SFX = {
  pop: { file: "sfx/os/pop-whoosh.mp3", lead: 2 },
  sweep: { file: "sfx/os/sweep-fast.mp3", lead: 9 },
  // Transitions: short swishes of soft air, made for this film (qa/p2-swish.py).
  swish: { file: "sfx/p2/swish.wav", lead: 5 },
  swishSoft: { file: "sfx/p2/swish-soft.wav", lead: 4 },
  flick: { file: "sfx/whoosh.wav", lead: 2 },
  impact: { file: "sfx/os/impact-trailer.mp3", lead: 25 },
  vacuum: { file: "sfx/os/vacuum.mp3", lead: 13 },
  slide: { file: "sfx/os/tech-slide.mp3", lead: 4 },
  sparkle: { file: "sfx/os/sparkle.mp3", lead: 14 },
  air: { file: "sfx/os/air-woosh.mp3", lead: 22 },
  riser: { file: "sfx/os/riser-trailer.mp3", lead: 75 },
  glitch: { file: "sfx/os/glitch-small.mp3", lead: 33 },
  typing: { file: "sfx/os/typing-soft.mp3", lead: 0 },
  thump: { file: "sfx/os/thump.wav", lead: 0 },
  subdrop: { file: "sfx/os/subdrop.wav", lead: 1 },
  swell: { file: "sfx/os/swell.wav", lead: 57 },
  click: { file: "sfx/mouse-click.wav", lead: 0 },
  ding: { file: "sfx/ding.wav", lead: 0 },
  shutter: { file: "sfx/shutter-modern.wav", lead: 1 },
  whip: { file: "sfx/whip.wav", lead: 2 },
  tick: { file: "sfx/switch.wav", lead: 0 },
} as const;
export type Sfx = keyof typeof SFX;
/** `len` cuts long beds (typing) to a number of frames. */
export type SfxEvent = { name: Sfx; at: number; volume: number; len?: number };

const many = (name: Sfx, frames: number[], volume: number): SfxEvent[] => frames.map((at) => ({ name, at, volume }));
const every = (start: number, n: number, step: number) => Array.from({ length: n }, (_, i) => start + i * step);

/** The openings, on their own clock from frame 0. */
const lands = [OW("k1", "Enrich"), OW("k1", "Fix"), OW("k1", "Shoot"), OW("k1", "Build"), OW("k1", "Run", 0), OW("k1", "Run", 1)];
export const OPEN_SFX: Record<Opening, SfxEvent[]> = {
  todo: [
    // Six jobs land on the pile, and the notifications keep coming.
    ...many("pop", lands.map((a) => a + 1), 0.26),
    ...many("thump", lands.map((a) => a + 1), 0.22),
    ...many("tick", [1, 2, 4, 5].map((i) => lands[i] + 9), 0.2),
    // The weeks race by, then the pile repeats across the catalog.
    ...many("tick", every(OW("k2", "week") + 2, 8, 3), 0.1),
    { name: "air", at: OW("k2", "SKU") - 2, volume: 0.26 },
    ...many("pop", every(OW("k2", "SKU") + 2, 3, 4), 0.14),
  ],
  live: [
    { name: "pop", at: OW("l1", "live"), volume: 0.24 },
    ...many("ding", [OW("l1", "selling") - 2, OW("l1", "selling") + 4], 0.2),
    // The page check: a scan, and four flags.
    { name: "sweep", at: OW("l2", "every"), volume: 0.2 },
    ...many("tick", every(OW("l2", "every") + 3, 4, 5), 0.16),
    // Four upgrades, each with its tick.
    ...many("pop", [OW("l3", "Fully"), OW("l3", "SEO"), OW("l3", "visually"), OW("l3", "ready")].map((a) => a + 2), 0.26),
    ...many("tick", every(OW("l3", "Fully") + 4, 5, 2), 0.1),
    { name: "shutter", at: OW("l3", "visually") + 4, volume: 0.2 },
    ...many("flick", [OW("l3", "Google"), OW("l3", "Meta")], 0.2),
    { name: "ding", at: OSAID("l3") - 4, volume: 0.26 },
    { name: "air", at: OSAID("l3") - 4, volume: 0.22 },
  ],
};

const upTo = WD("p1", "up");
const sixty = WD("p1", "60");
const enrich = WD("c1", "enriches") - 4;
const enrichDone = enrich + 4 + 6 * 4 + 12;
const need = WD("c1b", "Need");
const typeTo = WD("c1b", "Just") + 6;
const run = WD("c1b", "ask") + 9;
const tile = WD("c2", "builds") - 4;
const landing = WD("c3", "landing");
const jobs = ["Clean", "build", "fix", "write"].map((w) => WD("v1", w));
const anything = WD("v1b", "Anything");
const finds = WD("v2", "finds");
const builds = WD("v2", "builds");
const publish = SAID("v2") + 4;
const study = WD("g1", "studies") - 10;
const plan = [WD("m1", "audits") - 5, WD("m1", "runs") - 3, WD("m1", "tracks") - 3, WD("m1", "plans") - 8];
const designs = WD("m2", "designs");
const generate = WD("m2", "click");
const ab = WD("m2", "a", 1);
const winner = fr(HIT.any2);
const yes = WD("a2", "yes");
const one = fr(HIT.one);
const cta = SAID("e3") + 6;

export const P2_SFX: SfxEvent[] = [
  // Every cut: a soft swish, a little fuller when the chapter changes.
  ...CUTS.map((c): SfxEvent => ({ name: c.chapter ? "swish" : "swishSoft", at: c.at, volume: c.chapter ? 0.26 : 0.18 })),

  // Four teams and their bill.
  ...many("sweep", every(S.teams[0] + 5, 4, 4), 0.16),
  ...many("tick", [0, 1, 2, 3].map((i) => Math.round(upTo - 4 + (i / 3) * (sixty + 8 - upTo))), 0.28),
  { name: "thump", at: sixty + 6, volume: 0.42 },
  { name: "vacuum", at: AT.t1 + 4, volume: 0.4 },
  { name: "riser", at: S.turn[0], volume: 0.3 },
  { name: "swell", at: S.turn[0], volume: 0.3 },
  // The drop.
  { name: "impact", at: S.turn[0], volume: 0.42 },
  { name: "subdrop", at: S.turn[0], volume: 0.36 },
  { name: "sparkle", at: S.turn[0] + 20, volume: 0.2 },
  ...many("pop", every(BEAT(4), 4, BEAT(5) - BEAT(4)), 0.3),

  // Catalog Intelligence: enrich, then a column that was never in the file.
  { name: "pop", at: WD("c1", "takes"), volume: 0.26 },
  { name: "slide", at: enrich, volume: 0.26 },
  ...many("tick", every(enrich + 4, 7, 4), 0.14),
  { name: "ding", at: enrichDone, volume: 0.22 },
  { name: "click", at: need - 2, volume: 0.5 },
  { name: "typing", at: need + 5, volume: 0.3, len: typeTo - need - 5 },
  { name: "click", at: run, volume: 0.5 },
  { name: "sparkle", at: run + 4, volume: 0.2 },
  ...many("tick", every(run + 3, 4, 4), 0.12),
  { name: "ding", at: WD("c1b", "done"), volume: 0.24 },
  // Gallery.
  ...many("shutter", every(tile, 6, 4), 0.22),
  { name: "ding", at: WD("c2", "ready"), volume: 0.22 },
  { name: "pop", at: WD("c2", "every") - 4, volume: 0.22 },
  // Visualizer: scroll, then two swipes.
  { name: "slide", at: WD("c3", "product"), volume: 0.16 },
  ...many("pop", every(landing + 4, 3, 4), 0.2),
  ...many("flick", [landing + 10, SAID("c3") + 14], 0.24),

  // Vera.
  ...many("pop", jobs.map((j) => j - 4), 0.24),
  ...many("tick", jobs.map((j) => j + 12), 0.26),
  { name: "sparkle", at: anything, volume: 0.2 },
  ...many("tick", every(anything + 2, 8, 4), 0.12),
  { name: "ding", at: WD("v1b", "minutes"), volume: 0.26 },
  { name: "sparkle", at: WD("v2", "growth"), volume: 0.18 },
  ...many("pop", every(finds - 6, 5, 4), 0.16),
  { name: "slide", at: builds, volume: 0.26 },
  { name: "click", at: publish, volume: 0.55 },
  { name: "ding", at: publish + 2, volume: 0.28 },

  // Google Ads.
  ...many("pop", [study, WD("g1", "builds") - 2, WD("g1", "optimizes") - 2], 0.28),
  ...many("tick", every(study + 8, 3, 6), 0.18),
  { name: "slide", at: WD("g1", "optimizes"), volume: 0.2 },
  // Meta Ads: the strategy, then the month.
  ...many("pop", plan, 0.28),
  ...many("tick", every(plan[1] + 5, 4, 4), 0.16),
  ...many("sweep", every(S.metaCal[0] + 3, 3, 5), 0.14),
  ...many("tick", every(S.metaCal[0] + 6, 8, 4), 0.12),
  { name: "air", at: designs - 2, volume: 0.24 },
  { name: "click", at: generate, volume: 0.55 },
  { name: "sparkle", at: generate + 6, volume: 0.26 },
  ...many("shutter", every(generate + 4, 3, 4), 0.18),
  { name: "pop", at: ab, volume: 0.26 },
  { name: "thump", at: winner, volume: 0.36 },
  { name: "ding", at: winner + 2, volume: 0.28 },

  // Any store, any industry.
  { name: "thump", at: fr(HIT.any3), volume: 0.4 },
  ...many("pop", [fr(HIT.any3) + 5, fr(HIT.any3) + 10], 0.2),
  { name: "thump", at: fr(HIT.any4), volume: 0.36 },
  { name: "click", at: yes, volume: 0.55 },
  ...many("tick", every(yes + 2, 6, 2), 0.16),
  { name: "ding", at: yes + 4, volume: 0.3 },
  // The price.
  { name: "thump", at: S.money[0], volume: 0.4 },
  { name: "whip", at: one - 6, volume: 0.36 },
  { name: "impact", at: one, volume: 0.3 },
  { name: "subdrop", at: one, volume: 0.24 },
  ...many("pop", [1, 2, 3, 4].map((i) => one + Math.round(i * 0.5 * BEAT_S * FPS) + 8), 0.2),
  // End card.
  { name: "sparkle", at: S.end[0] + 12, volume: 0.22 },
  ...many("thump", [fr(HIT.end1), fr(HIT.end2)], 0.3),
  { name: "pop", at: AT.e3, volume: 0.3 },
  { name: "click", at: cta, volume: 0.55 },
  { name: "sparkle", at: cta + 6, volume: 0.28 },
];
