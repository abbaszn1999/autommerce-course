import { Easing, interpolate, spring } from "remotion";
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadMono } from "@remotion/google-fonts/GeistMono";
import meta from "../../public/vo/p2/meta.json";

const geist = loadGeist("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] });
const mono = loadMono("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });
export const FONT = geist.fontFamily;
export const MONO = mono.fontFamily;

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const fr = (sec: number) => Math.round(sec * FPS);

// ─── Music grid: 117.26 BPM, anchored on the drop ───────────────────────────
/**
 * The film's main clock runs on `track-ext.wav` (qa/p2-music-ext.py): the original track with one extra
 * intro bar in front and two bars repeated after beat 20, so the slower read keeps every late hit.
 * Each opening starts the music as far into this clock as it needs (see openings.ts).
 */
export const MUSIC_FILE = "music/p2/track-ext.wav";
export const BEAT_S = 0.5117;
const DROP_TRACK = 16.463;
const FIRST = DROP_TRACK - 32 * BEAT_S;
const LOOP_AT = DROP_TRACK + 20 * BEAT_S;
/** Original track time → main-clock time, in seconds. */
const film = (trackSeconds: number) => trackSeconds - FIRST + 4 * BEAT_S + (trackSeconds >= LOOP_AT ? 8 * BEAT_S : 0);
export const DROP_S = film(DROP_TRACK);
/** Film time of beat `n` counted from the drop (negative = before it), in seconds. */
export const BEAT_AT = (n: number) => DROP_S + n * BEAT_S;
/** Frame of bar `n` counted from the drop. */
export const BAR = (n: number) => fr(BEAT_AT(n * 4));
/** Frame of beat `n` counted from the drop. */
export const BEAT = (n: number) => fr(BEAT_AT(n));
/** The loudest drum hits late in the track, in film seconds: slams land on these. */
export const HIT = { any1: film(68.132), any2: film(69.153), any3: film(70.175), any4: film(71.591), teams: film(74.285), one: film(76.328), end1: film(80.438), end2: film(81.46) } as const;

// ─── Voice over ─────────────────────────────────────────────────────────────
type Cue = { seconds: number; words: Array<{ w: string; s: number; e: number }> };
const CUES = meta as unknown as Record<string, Cue>;
export const voFile = (id: string) => `vo/p2/${id}.wav`;
export const voLen = (id: string) => Math.ceil(CUES[id].seconds * FPS);
/** Seconds from the start of cue `id` to the end of its last word. */
export const voEnd = (id: string) => CUES[id].words[CUES[id].words.length - 1].e;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** Seconds from the start of cue `id` to the moment `word` (its `nth` occurrence) is spoken. */
export const wordAt = (id: string, w: string, nth = 0) => {
  const hits = CUES[id].words.filter((x) => norm(x.w) === norm(w));
  if (!hits[nth]) throw new Error(`"${w}" not spoken in ${id}`);
  return hits[nth].s;
};

// ─── Colour ─────────────────────────────────────────────────────────────────
export const C = {
  ink: "#09050F",
  night: "#120A1F",
  white: "#FFFFFF",
  mute: "rgba(255,255,255,0.62)",
  faint: "rgba(255,255,255,0.38)",
  hair: "rgba(255,255,255,0.10)",
  // The product UI is light, like the real app.
  paper: "#FFFFFF",
  soft: "#F6F4FA",
  line: "#E9E5F1",
  text: "#15101F",
  sub: "#6F6880",
  dim: "#A49DB3",
  violet: "#4A1D96",
  lilac: "#B286EC",
  amber: "#FFA049",
  orange: "#F76D01",
  red: "#F0413A",
  ok: "#12A66A",
  okSoft: "#E3F7EE",
  okGlow: "#58D6A0",
  bad: "#E5484D",
  badSoft: "#FDECEC",
  // One colour per agent.
  cat: "#FF8A2B",
  vera: "#B286EC",
  google: "#FF5A4E",
  meta: "#D9C2E3",
} as const;
export const GRAD = "linear-gradient(92deg,#FFA049 0%,#F76D01 26%,#F0413A 56%,#B286EC 100%)";

// ─── Motion ─────────────────────────────────────────────────────────────────
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Fast start, long settle: the workhorse entrance. */
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
/** Between two rest positions: cameras and moves. */
export const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
/** Accelerate away: exits. */
export const IN = Easing.bezier(0.5, 0, 0.9, 0.3);
/** 0 → 1 between frames `a` and `b`. */
export const seg = (f: number, a: number, b: number, ease: (t: number) => number = OUT) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });
export const mix = (p: number, a: number, b: number) => a + (b - a) * p;
/** A settle with at most a hint of overshoot. */
export const spr = (f: number, at: number, cfg: { damping?: number; stiffness?: number; mass?: number } = {}) =>
  spring({ frame: f - at, fps: FPS, config: { damping: 22, stiffness: 190, mass: 0.8, ...cfg } });
/** Deterministic pseudo-random in [0, 1). */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
