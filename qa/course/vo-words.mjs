// Compares each voiced cue's heard words with its script text and lists cues where words are missing.
// Usage: node qa/course/vo-words.mjs cedar [prefix]
import { readFileSync } from "node:fs";

const [voice, prefix = ""] = process.argv.slice(2);
const meta = JSON.parse(readFileSync(`public/vo/course/${voice}/meta.json`, "utf8"));
const script = JSON.parse(readFileSync("src/course/vo-course.json", "utf8"));
const norm = (t) => t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
for (const cue of script.cues) {
  if (!cue.id.startsWith(prefix) || !meta[cue.id]) continue;
  const heard = new Set(norm(meta[cue.id].words.map((w) => w.w).join(" ")));
  const missing = norm(cue.text).filter((w) => w.length > 3 && !heard.has(w));
  if (missing.length) console.log(`${cue.id.padEnd(20)} missing: ${missing.join(", ")}`);
}
