// Voices course cues with one OpenAI voice, through the shared finishing chain in
// capture/make-os-voiceover.mjs (silence trim, 1.06x tempo, -16 LUFS, Whisper word timings).
// Output: public/vo/course/<voice>/<cue>.wav and meta.json.
// Usage: node capture/course/voice.mjs <voice> [cue-id | prefix* ...] [--retake <cue-id>]   (no ids = every cue)
// "--retake" asks for a fresh take of a cue whose last take dropped or garbled words; it is remembered
// per voice in capture/course/retakes.json so later runs keep that take.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const args = process.argv.slice(2);
const isFlagValue = (i) => args[i - 1] === "--retake";
const [voice, ...wanted] = args.filter((a, i) => a !== "--retake" && !isFlagValue(i));
if (!voice) throw new Error("Usage: node capture/course/voice.mjs <voice> [cue ...] [--retake <cue>]");

const retakeFile = join("capture", "course", "retakes.json");
const retakes = existsSync(retakeFile) ? JSON.parse(readFileSync(retakeFile, "utf8")) : {};
retakes[voice] ??= {};
for (const id of args.filter((_, i) => isFlagValue(i))) retakes[voice][id] = (retakes[voice][id] ?? 0) + 1;
writeFileSync(retakeFile, JSON.stringify(retakes, null, 1) + "\n");

const script = JSON.parse(readFileSync("src/course/vo-course.json", "utf8"));
const match = (id) => wanted.length === 0 || wanted.some((w) => (w.endsWith("*") ? id.startsWith(w.slice(0, -1)) : id === w));
if (!script.cues.some((c) => match(c.id))) throw new Error("No cues matched");
// Cues voiced earlier stay in the run (they come back cached), so a partial run never drops them from meta.json.
const metaFile = join("public", "vo", "course", voice, "meta.json");
const voiced = existsSync(metaFile) ? JSON.parse(readFileSync(metaFile, "utf8")) : {};
const cues = script.cues
  .filter((c) => match(c.id) || voiced[c.id])
  .map((c) => {
    const n = retakes[voice][c.id];
    return n ? { ...c, instructions: `Read every word of the line through to the final word.${n > 1 ? ` (take ${n})` : ""}` } : c;
  });

const tmp = join("capture", "course", ".tmp");
mkdirSync(tmp, { recursive: true });
const file = join(tmp, `vo-${voice}.json`);
writeFileSync(file, JSON.stringify({ voice, instructions: script.instructions, tempo: script.tempo, cues }, null, 1));
const r = spawnSync("node", ["capture/make-os-voiceover.mjs", file, `course/${voice}`], { stdio: "inherit" });
process.exit(r.status ?? 1);
