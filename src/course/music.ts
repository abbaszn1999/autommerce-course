import { T, type Bed, type Part } from "./engine/assemble";

const TRACKS = ["music/norm/focus-on-yourself.mp3", "music/norm/deep-urban.mp3"];
/** Longest stretch one bed may run (the tracks are about 285 s long). */
const MAX = 270 * 30;

/**
 * Music under a whole lesson: the beds change only on chapter cards, each runs at most MAX frames,
 * and the tracks alternate. `first` beds (e.g. the logo sting) come before.
 */
export function lessonBeds(parts: Part[], from: string, first: Bed[] = []): Bed[] {
  const starts = parts.reduce<number[]>((acc, part, i) => [...acc, i === 0 ? 0 : acc[i - 1] + parts[i - 1].dur - T], []);
  const end = starts[starts.length - 1] + parts[parts.length - 1].dur;
  const startOf = (name: string) => starts[parts.findIndex((p) => p.name === name)];
  const cards = parts.filter((p, i) => starts[i] > startOf(from) && p.name.startsWith("ch")).map((p) => p.name);
  const beds: Bed[] = [...first];
  let bedFrom = from;
  let track = 0;
  while (true) {
    const fits = cards.filter((c) => startOf(c) > startOf(bedFrom) && startOf(c) - startOf(bedFrom) <= MAX);
    if (end - startOf(bedFrom) <= MAX || fits.length === 0) {
      beds.push({ file: TRACKS[track % TRACKS.length], from: bedFrom, to: "end", level: 0.36, fadeIn: 50, fadeOut: 45 });
      return beds;
    }
    const to = fits[fits.length - 1];
    beds.push({ file: TRACKS[track % TRACKS.length], from: bedFrom, to, level: 0.36, fadeIn: 50, fadeOut: 45 });
    bedFrom = to;
    track += 1;
  }
}
