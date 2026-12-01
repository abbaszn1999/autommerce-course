// Credits per operation from the captured Usage log (kb/usage-dump.json).
import { readFileSync } from "node:fs";

const tx = JSON.parse(readFileSync("kb/usage-dump.json", "utf8")).transactions ?? [];
const groups = {};
for (const t of tx) {
  const amount = Number(t.credits_used ?? 0);
  if (amount <= 0) continue;
  const key = `${t.operation} / ${t.entity_type ?? "-"}`;
  (groups[key] ??= []).push(amount);
}
for (const [k, v] of Object.entries(groups).sort()) {
  v.sort((a, b) => a - b);
  const avg = v.reduce((a, b) => a + b, 0) / v.length;
  console.log(`${k.padEnd(48)} n=${String(v.length).padStart(3)} avg=${avg.toFixed(3)} median=${v[Math.floor(v.length / 2)].toFixed(3)} min=${v[0].toFixed(3)} max=${v.at(-1).toFixed(3)}`);
}
const dates = tx.map((t) => t.created_at).sort();
console.log("range", dates[0], "→", dates.at(-1));
