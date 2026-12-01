// Turns the approved narration script (markdown) into the voice-over cue file, so the words
// voiced are exactly the words the owner approved. Every "**[cue-id]** text" line becomes a cue.
// Usage: node capture/course/script-to-cues.mjs ["out/course/Autommerce OS Course - Narration Script v1.md"]
import { readFileSync, writeFileSync } from "node:fs";

const source = process.argv[2] ?? "out/course/Autommerce OS Course - Narration Script v1.md";
const cues = [];
for (const line of readFileSync(source, "utf8").split(/\r?\n/)) {
  const m = line.match(/^\*\*\[([a-z0-9-]+)\]\*\*\s+(.+)$/);
  if (m) cues.push({ id: m[1], text: m[2].trim() });
}
const ids = new Set();
for (const c of cues) {
  if (ids.has(c.id)) throw new Error(`Duplicate cue ${c.id}`);
  ids.add(c.id);
}
const script = {
  source,
  tempo: 1.06,
  instructions:
    "Voice: a warm, confident, premium product-demo narrator for a B2B SaaS training course. Pace: calm, clear and steady, slightly upbeat, with natural short pauses at commas and full stops. Tone: trustworthy, helpful and modern; never salesy, never exaggerated. Say the brand name Autommerce as 'AW-toh-murss'. Say 'Vera' as 'VEER-uh'. Say 'SKU' as 'S-K-U', 'URL' as 'U-R-L', 'FAQ' as 'F-A-Q'.",
  cues,
};
writeFileSync("src/course/vo-course.json", JSON.stringify(script, null, 1) + "\n");
const words = cues.reduce((n, c) => n + c.text.split(/\s+/).length, 0);
console.log(`CUES ${cues.length}, ${words} words (~${(words / 155).toFixed(1)} min of speech)`);
for (const lesson of ["l1", "l2", "l3"]) {
  const w = cues.filter((c) => c.id.startsWith(lesson)).reduce((n, c) => n + c.text.split(/\s+/).length, 0);
  console.log(`  ${lesson}: ${w} words (~${(w / 155).toFixed(1)} min)`);
}
