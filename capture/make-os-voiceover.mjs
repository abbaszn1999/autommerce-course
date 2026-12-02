// Promo voice-over, end to end: OpenAI text-to-speech per cue, then a commercial finish
// (silence trimmed, high-pass, gentle compression, -16 LUFS by measured gain; optional pacing
// per script or per cue: "tempo" speeds the read with pitch kept, "tighten" shortens inner pauses),
// then Whisper word timings so the edit can land visuals on spoken words.
// Unchanged cues are skipped. The API key is read from the app .env and never printed.
// Usage: node capture/make-os-voiceover.mjs [src/os/vo-os.json] [os]   (second arg: folder under public/vo)
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const scriptPath = process.argv[2] ?? "src/os/vo-os.json";
const folder = process.argv[3] ?? "os";
const script = JSON.parse(readFileSync(scriptPath, "utf8"));
const rawDir = join("public", "vo", folder, "raw");
const outDir = join("public", "vo", folder);
mkdirSync(rawDir, { recursive: true });

// Cloud/Linux: set OPENAI_API_KEY in the environment. Owner's laptop: falls back to the app .env.
const appEnv = "C:\\Users\\abbas\\Desktop\\projects\\Data entry\\.env";
const key =
  process.env.OPENAI_API_KEY?.trim() ||
  (existsSync(appEnv) ? readFileSync(appEnv, "utf8") : "")
    .split(/\r?\n/)
    .find((l) => l.startsWith("OPENAI_API_KEY="))
    ?.slice("OPENAI_API_KEY=".length)
    .trim()
    .replace(/^["']|["']$/g, "");
if (!key) throw new Error("OPENAI_API_KEY is not set (environment variable, or the app .env on the owner's laptop)");

const metaFile = join(outDir, "meta.json");
const meta = existsSync(metaFile) ? JSON.parse(readFileSync(metaFile, "utf8")) : {};

function run(cmd, args) {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${r.stderr.slice(-400)}`);
  return r;
}
const seconds = (f) => Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).stdout.trim());
const lufs = (f, filter) =>
  Number(
    run("ffmpeg", ["-hide_banner", "-nostats", "-i", f, "-af", `${filter},ebur128`, "-f", "null", "-"]).stderr.match(
      /I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s+-?[\d.]+ LUFS)/
    )?.[1]
  );

const TRIM = "silenceremove=start_periods=1:start_duration=0:start_threshold=-50dB:start_silence=0.03";
const SHAPE = `${TRIM},areverse,${TRIM},areverse,highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=2`;

async function speak(cue) {
  const instructions = cue.instructions ? `${script.instructions} ${cue.instructions}` : script.instructions;
  // Optional pacing: `tempo` speeds the read up without changing pitch, `tighten` caps the pauses inside a line (seconds).
  const tempo = cue.tempo ?? script.tempo ?? 1;
  const tighten = cue.tighten ?? script.tighten ?? 0;
  const pace =
    (tighten ? `,silenceremove=stop_periods=-1:stop_duration=${tighten}:stop_threshold=-36dB:stop_silence=${Math.max(0.1, tighten - 0.04).toFixed(2)}` : "") +
    (tempo !== 1 ? `,atempo=${tempo}` : "");
  const take = createHash("sha1").update(`${script.voice}|${instructions}|${cue.text}`).digest("hex").slice(0, 12);
  const hash = pace ? createHash("sha1").update(`${take}${pace}`).digest("hex").slice(0, 12) : take;
  const raw = join(rawDir, `${cue.id}.wav`);
  const out = join(outDir, `${cue.id}.wav`);
  if (meta[cue.id]?.hash === hash && existsSync(out) && meta[cue.id]?.words) return "cached";
  // A pacing change reprocesses the recorded take instead of asking for a new one.
  const sameTake = existsSync(raw) && (meta[cue.id]?.take ?? meta[cue.id]?.hash) === take;
  for (let attempt = 1; !sameTake && attempt <= 3; attempt += 1) {
    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "gpt-4o-mini-tts", voice: script.voice, input: cue.text, instructions, response_format: "wav" }),
    });
    if (res.ok) {
      writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
      break;
    }
    if (attempt === 3 || res.status < 500) throw new Error(`${cue.id}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
    await new Promise((r) => setTimeout(r, 2000 * attempt));
  }
  const gain = -16 - lufs(raw, SHAPE);
  run("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y", "-i", raw,
    "-af", `${SHAPE}${pace},volume=${gain.toFixed(2)}dB,alimiter=limit=0.89:attack=2:release=50:level=false`,
    "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", out,
  ]);
  const form = new FormData();
  form.append("file", new Blob([readFileSync(out)]), `${cue.id}.wav`);
  form.append("model", "whisper-1");
  form.append("response_format", "verbose_json");
  form.append("timestamp_granularities[]", "word");
  const tr = await (await fetch("https://api.openai.com/v1/audio/transcriptions", { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: form })).json();
  meta[cue.id] = {
    hash,
    take,
    seconds: Math.round(seconds(out) * 1000) / 1000,
    heard: tr.text,
    words: (tr.words ?? []).map((w) => ({ w: w.word, s: Math.round(w.start * 100) / 100, e: Math.round(w.end * 100) / 100 })),
  };
  return `${meta[cue.id].seconds.toFixed(2)}s  "${tr.text}"`;
}

const queue = [...script.cues];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const cue = queue.shift();
      console.log(`${cue.id.padEnd(10)} ${await speak(cue)}`);
    }
  })
);
for (const id of Object.keys(meta)) if (!script.cues.some((c) => c.id === id)) delete meta[id];
writeFileSync(metaFile, JSON.stringify(meta, null, 1) + "\n");
const total = script.cues.reduce((a, c) => a + meta[c.id].seconds, 0);
console.log(`OS_VO_DONE cues=${script.cues.length} total=${total.toFixed(1)}s`);
