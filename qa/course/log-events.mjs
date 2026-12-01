// Prints a capture log's events compactly: time, type, name, box, typed text (secret text is only a count).
// Usage: node qa/course/log-events.mjs l1-signin
import { readFileSync } from "node:fs";

for (const stage of process.argv.slice(2)) {
  const log = JSON.parse(readFileSync(`src/course/captures/${stage}.json`, "utf8"));
  console.log(`== ${stage}: ${log.duration}s, ${log.frames} frames`);
  for (const e of log.events) {
    const box = e.box ? `[${e.box.x},${e.box.y} ${e.box.w}x${e.box.h}]` : "";
    const chars = e.chars !== undefined ? ` chars=${typeof e.chars === "number" ? `${e.chars} (secret)` : JSON.stringify(e.chars)}` : "";
    console.log(`${e.t.toFixed(2).padStart(7)} ${e.type.padEnd(6)} ${(e.name ?? "").padEnd(14)} ${box}${chars}${e.url ? ` url=${e.url}` : ""}`);
  }
}
