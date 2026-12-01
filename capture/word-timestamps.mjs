// Runs Whisper word-level timestamping on every cue in a VO JSON file (default: src/lesson/vo-promo-os.json)
// and writes the word timings to src/lesson/vo-promo-os-words.json.
import { readFileSync, writeFileSync } from "node:fs";

const cuePath = process.argv[2] ?? "src/lesson/vo-promo-os.json";
const outPath = process.argv[3] ?? cuePath.replace(/\.json$/, "-words.json");
const key = readFileSync("C:\\Users\\abbas\\Desktop\\projects\\Data entry\\.env", "utf8")
  .split(/\r?\n/)
  .find((l) => l.startsWith("OPENAI_API_KEY="))
  ?.slice("OPENAI_API_KEY=".length)
  .trim()
  .replace(/^["']|["']$/g, "");

const cues = JSON.parse(readFileSync(cuePath, "utf8"));
const out = {};
for (const c of cues) {
  const wav = `public/vo/final/${c.id}.wav`;
  const form = new FormData();
  form.append("file", new Blob([readFileSync(wav)]), `${c.id}.wav`);
  form.append("model", "whisper-1");
  form.append("response_format", "verbose_json");
  form.append("timestamp_granularities[]", "word");
  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: form,
  });
  const j = await res.json();
  out[c.id] = (j.words ?? []).map((w) => ({
    w: w.word,
    s: Number(w.start.toFixed(2)),
    e: Number(w.end.toFixed(2)),
  }));
  console.log(c.id, out[c.id].map((x) => `${x.w}@${x.s}`).join(" "));
}
writeFileSync(outPath, JSON.stringify(out, null, 2) + "\n");
