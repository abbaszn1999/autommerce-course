// Merges a lesson's cues (default src/lesson/vo-lesson02.json) into the shared script,
// replacing any earlier version of the same ids.
// Usage: node capture/merge-l2-cues.mjs [src/lesson/vo-lesson03.json]
import { readFileSync, writeFileSync } from "node:fs";

const path = "src/lesson/vo-script.json";
const script = JSON.parse(readFileSync(path, "utf8"));
const lesson = JSON.parse(readFileSync(process.argv[2] ?? "src/lesson/vo-lesson02.json", "utf8"));
const ids = new Set(lesson.map((c) => c.id));
script.cues = [...script.cues.filter((c) => !ids.has(c.id)), ...lesson];
writeFileSync(path, JSON.stringify(script, null, 2) + "\n");
console.log("cues", script.cues.length);
