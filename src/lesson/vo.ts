import durations from "../../public/vo/final/durations.json";
import script from "./vo-script.json";
import { VIDEO } from "../brand/tokens";

export type CueId = (typeof script.cues)[number]["id"];

const SECONDS = durations as Record<string, number>;
const TEXT = Object.fromEntries(script.cues.map((cue) => [cue.id, cue.text])) as Record<string, string>;

export const voFile = (id: string) => `vo/final/${id}.wav`;

/** Length of a narration cue in frames. */
export function voFrames(id: string): number {
  const seconds = SECONDS[id];
  if (seconds === undefined) throw new Error(`No narration for cue "${id}"`);
  return Math.ceil(seconds * VIDEO.fps);
}

/**
 * Roughly when `phrase` is spoken inside cue `id`, in frames from the cue's
 * start, by its position in the text. Good enough to land a visual on a word.
 */
export function voAt(id: string, phrase: string): number {
  const text = TEXT[id];
  const index = text?.indexOf(phrase) ?? -1;
  if (!text || index < 0) throw new Error(`Phrase "${phrase}" not in cue "${id}"`);
  return Math.round((index / text.length) * voFrames(id));
}
