// Finishes the raw narration for the video: trims silence at both ends, speeds
// it to 1.06× (pitch kept), sets it to -16 LUFS with a measured gain (loudnorm
// leaves clips under ~3 s several dB quiet), 48 kHz mono 16-bit.
// Only cues whose raw take is newer than the finished file are processed.
// Usage: node capture/process-voiceover.mjs [--all | cueId ...]   (forces a redo)
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const script = JSON.parse(readFileSync(join(root, "src", "lesson", "vo-script.json"), "utf8"));
const rawDir = join(root, "public", "vo");
const outDir = join(rawDir, "final");
mkdirSync(outDir, { recursive: true });

const TRIM = "silenceremove=start_periods=1:start_duration=0:start_threshold=-50dB:start_silence=0.04";
const SHAPE = `${TRIM},areverse,${TRIM},areverse,atempo=1.06`;
const TARGET_LUFS = -16;
const args = process.argv.slice(2);
const all = args.includes("--all");
const force = new Set(args.filter((a) => a !== "--all"));

function run(cmd, cmdArgs) {
  const result = spawnSync(cmd, cmdArgs, { encoding: "utf8" });
  if (result.status !== 0) throw new Error(`${cmd} failed: ${result.stderr.slice(-400)}`);
  return result;
}

const seconds = (file) => Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).stdout.trim());

const loudness = (file, filter = "") => {
  const { stderr } = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `${filter ? `${filter},` : ""}ebur128`, "-f", "null", "-"]);
  return Number(stderr.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s+-?[\d.]+ LUFS)/)?.[1]);
};

/** Measured gain to -16 LUFS, then a limiter at -1.5 dBFS (exact on clips of any length). */
function finish(raw, out) {
  const gain = TARGET_LUFS - loudness(raw, SHAPE);
  run("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y", "-i", raw,
    "-af", `${SHAPE},volume=${gain.toFixed(2)}dB,alimiter=limit=0.84:attack=2:release=50:level=false`,
    "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", out,
  ]);
}

const durations = {};
for (const { id } of script.cues) {
  const raw = join(rawDir, `${id}.wav`);
  const out = join(outDir, `${id}.wav`);
  if (!existsSync(raw)) throw new Error(`No raw take for "${id}": run make-voiceover.mjs first`);
  if (all || force.has(id) || !existsSync(out) || statSync(raw).mtimeMs > statSync(out).mtimeMs) {
    finish(raw, out);
    console.log(`processed ${id.padEnd(20)} ${seconds(out).toFixed(2)}s  ${loudness(out).toFixed(1)} LUFS`);
  }
  durations[id] = Math.round(seconds(out) * 1000) / 1000;
}
writeFileSync(join(outDir, "durations.json"), JSON.stringify(durations, null, 2) + "\n");
const total = Object.values(durations).reduce((a, b) => a + b, 0);
console.log(`VO_FINAL cues=${script.cues.length} total=${total.toFixed(1)}s`);
