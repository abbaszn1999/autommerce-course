import cedar from "../../public/vo/course/cedar/meta.json";
import script from "./vo-course.json";
import { VIDEO } from "../brand/tokens";

/** The course voice (chosen by the owner from the cedar / marin / ash auditions). */
export const VOICES = ["cedar"] as const;
export type Voice = (typeof VOICES)[number];

type Meta = Record<string, { seconds: number; words: Array<{ w: string; s: number; e: number }> }>;
const META: Record<Voice, Meta> = { cedar };
const TEXT = Object.fromEntries(script.cues.map((c) => [c.id, c.text])) as Record<string, string>;

const tokens = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9' ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);

export type Vo = {
  voice: Voice;
  file: (id: string) => string;
  /** Length of a cue in frames. */
  frames: (id: string) => number;
  /** Frames from the start of cue `id` to where `phrase` is spoken (Whisper word timings, else by text position). */
  at: (id: string, phrase: string) => number;
};

export function vo(voice: Voice): Vo {
  const meta = META[voice];
  const get = (id: string) => {
    const m = meta[id];
    if (!m) throw new Error(`No ${voice} narration for cue "${id}"; run: node capture/course/voice.mjs ${voice} ${id}`);
    return m;
  };
  const frames = (id: string) => Math.ceil(get(id).seconds * VIDEO.fps);
  const at = (id: string, phrase: string) => {
    const words = get(id).words.map((w) => ({ ...w, t: tokens(w.w).join(" ") }));
    const want = tokens(phrase);
    for (const k of [Math.min(3, want.length), 1]) {
      const i = words.findIndex((_, j) => want.slice(0, k).every((tok, n) => words[j + n]?.t === tok));
      if (i >= 0) return Math.round(words[i].s * VIDEO.fps);
    }
    const text = TEXT[id] ?? "";
    const index = text.indexOf(phrase);
    if (index < 0) throw new Error(`Phrase "${phrase}" not in cue "${id}"`);
    return Math.round((index / text.length) * frames(id));
  };
  return { voice, file: (id) => `vo/course/${voice}/${id}.wav`, frames, at };
}
