// For each voice's meta.json: per cue, audio length, last heard word and its end time, and the longest gap between words.
// Usage: node qa/course/vo-tail.mjs cedar marin ash
import { readFileSync } from "node:fs";

for (const voice of process.argv.slice(2)) {
  const meta = JSON.parse(readFileSync(`public/vo/course/${voice}/meta.json`, "utf8"));
  console.log(`== ${voice}`);
  for (const [id, m] of Object.entries(meta)) {
    const last = m.words.at(-1);
    let gap = 0;
    for (let i = 1; i < m.words.length; i += 1) gap = Math.max(gap, m.words[i].s - m.words[i - 1].e);
    console.log(`${id.padEnd(20)} len=${m.seconds.toFixed(2)} lastWord="${last?.w}" end=${last?.e} maxGap=${gap.toFixed(2)} words=${m.words.length}`);
  }
}
