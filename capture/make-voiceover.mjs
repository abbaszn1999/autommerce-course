// Generates the narration, one WAV per cue, with OpenAI text-to-speech.
// The API key is read from the app's .env at runtime and never printed or stored.
// Cues whose text has not changed are skipped, so edits only re-voice what changed.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const script = JSON.parse(readFileSync(join(root, "src", "lesson", "vo-script.json"), "utf8"));
const outDir = join(root, "public", "vo");
mkdirSync(outDir, { recursive: true });

const envFile = "C:\\Users\\abbas\\Desktop\\projects\\Data entry\\.env";
const key = readFileSync(envFile, "utf8")
  .split(/\r?\n/)
  .find((line) => line.startsWith("OPENAI_API_KEY="))
  ?.slice("OPENAI_API_KEY=".length)
  .trim()
  .replace(/^["']|["']$/g, "");
if (!key) throw new Error("OPENAI_API_KEY not found in the app .env");

const metaFile = join(outDir, "durations.json");
const meta = existsSync(metaFile) ? JSON.parse(readFileSync(metaFile, "utf8")) : {};

async function speak(cue) {
  // A cue may add its own delivery note (e.g. a promotional line) to the shared instructions.
  const instructions = cue.instructions ? `${script.instructions} ${cue.instructions}` : script.instructions;
  const hash = createHash("sha1").update(`${script.voice}|${instructions}|${cue.text}`).digest("hex").slice(0, 12);
  const file = join(outDir, `${cue.id}.wav`);
  if (meta[cue.id]?.hash === hash && existsSync(file)) return "cached";
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const response = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4o-mini-tts",
        voice: script.voice,
        input: cue.text,
        instructions,
        response_format: "wav",
      }),
    });
    if (response.ok) {
      writeFileSync(file, Buffer.from(await response.arrayBuffer()));
      const seconds = Number(
        execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString().trim()
      );
      meta[cue.id] = { hash, seconds };
      return `${seconds.toFixed(2)}s`;
    }
    const body = (await response.text()).slice(0, 300);
    if (attempt === 3 || response.status < 500) throw new Error(`${cue.id}: HTTP ${response.status} ${body}`);
    await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
  }
}

const queue = [...script.cues];
const workers = Array.from({ length: 4 }, async () => {
  while (queue.length) {
    const cue = queue.shift();
    const result = await speak(cue);
    console.log(`${cue.id.padEnd(20)} ${result}`);
  }
});
await Promise.all(workers);
writeFileSync(metaFile, JSON.stringify(meta, null, 2));
const total = Object.values(meta).reduce((sum, m) => sum + m.seconds, 0);
console.log(`VO_DONE cues=${script.cues.length} total=${total.toFixed(1)}s`);
