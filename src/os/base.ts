import { loadFont } from "@remotion/google-fonts/Outfit";
import grid from "./grid.json";
import meta from "../../public/vo/os/meta.json";

const outfit = loadFont("normal", { weights: ["300", "400", "500", "600", "700", "800", "900"], subsets: ["latin"] });
export const FONT = outfit.fontFamily;

export const FPS = 30;
export const fr = (sec: number) => Math.round(sec * FPS);

/** The music's beat grid (134.06 BPM, anchored on the drop at 15.975 s), in seconds. */
export const BEATS: number[] = grid.beats;
/** Every drum hit the music actually plays, in seconds. */
export const HITS: number[] = grid.hits;
export const PERIOD: number = grid.period;
/** Frame of the beat nearest to `sec`. */
export const onBeat = (sec: number) => fr(BEATS.reduce((a, b) => (Math.abs(b - sec) < Math.abs(a - sec) ? b : a)));
/** Frame of the drum hit nearest to `sec`. */
export const onHit = (sec: number) => fr(HITS.reduce((a, b) => (Math.abs(b - sec) < Math.abs(a - sec) ? b : a)));

type Cue = { seconds: number; words: Array<{ w: string; s: number; e: number }> };
const CUES = meta as Record<string, Cue>;
export const voFile = (id: string) => `vo/os/${id}.wav`;
export const voLen = (id: string) => Math.ceil(CUES[id].seconds * FPS);
/** Frames from the start of cue `id` to the moment `word` (its `nth` occurrence) is spoken. */
export const word = (id: string, w: string, nth = 0) => {
  const hits = CUES[id].words.filter((x) => x.w.toLowerCase().replace(/[^a-z0-9]/g, "") === w.toLowerCase().replace(/[^a-z0-9]/g, ""));
  if (!hits[nth]) throw new Error(`"${w}" not spoken in ${id}`);
  return fr(hits[nth].s);
};

export const P = {
  void: "#05030A",
  deep: "#0B0716",
  night: "#140B26",
  orange: "#F76D01",
  red: "#C40000",
  maroon: "#79081D",
  violet: "#400095",
  purple: "#6B358D",
  lavender: "#C8A8D2",
  paper: "#F7F5FA",
  ink: "#120F1A",
  white: "#FFFFFF",
  mute: "rgba(255,255,255,0.62)",
} as const;
export const FIRE = `linear-gradient(100deg, ${P.orange} 0%, #FF3D2E 55%, ${P.red} 100%)`;
export const ARC = `linear-gradient(90deg, ${P.lavender} 0%, #9B6BD6 50%, #6B2BD9 100%)`;
/** Growth Engine accent: fresh green into teal. */
export const GROW = "linear-gradient(100deg, #BEF264 0%, #4ADE80 45%, #10B981 100%)";

/** Deterministic pseudo-random in [0, 1) for a seed. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
