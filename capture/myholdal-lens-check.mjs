import { readFileSync } from "node:fs";
const p = JSON.parse(readFileSync("capture/files/myholdal-ci-result.json", "utf8"));
const seen = new Set();
let ok = 0, none = 0;
for (const r of p.rows) {
  const h = r.originalData.Handle;
  if (seen.has(h)) continue;
  seen.add(h);
  const e = r.enrichedData || {};
  const lf = e.lensFounds || [];
  if (lf.length) { ok++; continue; }
  none++;
  console.log(r.originalData.REFERENCIAS, "| images:", (e.imageUrls || []).length, "| reason:", String(e.lensFounds__notFoundReason || "").slice(0, 400));
}
console.log("with lens matches", ok, "| not found", none);
console.log("sample row keys with lens:", Object.keys(p.rows[0].enrichedData).filter((k) => /lens/i.test(k)));
