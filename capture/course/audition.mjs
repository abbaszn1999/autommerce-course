// One listening file per voice: the given cues in order with a short breath between them.
// Usage: node capture/course/audition.mjs <cue> [cue ...]   -> out/course/review/Voice audition - <voice>.mp3
import { mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const cues = process.argv.slice(2);
const voices = ["cedar", "marin", "ash"];
const outDir = join("out", "course", "review");
mkdirSync(outDir, { recursive: true });

for (const voice of voices) {
  const inputs = cues.flatMap((id) => ["-i", join("public", "vo", "course", voice, `${id}.wav`)]);
  const pads = cues.map((_, i) => `[${i}:a]aresample=48000,apad=pad_dur=0.7[a${i}]`).join(";");
  const filter = `${pads};${cues.map((_, i) => `[a${i}]`).join("")}concat=n=${cues.length}:v=0:a=1,adelay=400[out]`;
  const out = join(outDir, `Voice audition - ${voice}.mp3`);
  const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...inputs, "-filter_complex", filter, "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "192k", out], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${voice}: ${r.stderr.slice(-300)}`);
  const d = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out], { encoding: "utf8" }).stdout.trim();
  console.log(`${out}  ${Number(d).toFixed(1)}s`);
}
