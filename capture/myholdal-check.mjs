import { readFileSync } from "node:fs";
const p = JSON.parse(readFileSync("capture/files/myholdal-ci-result.json", "utf8"));
const by = {};
for (const r of p.rows) (by[r.originalData.Handle] ??= []).push(r);
let bad = 0;
for (const [h, rs] of Object.entries(by)) {
  const miss = rs.filter((r) => !r.enrichedData?.custom_title);
  const err = rs.filter((r) => r.status === "error");
  if (miss.length || err.length) {
    bad++;
    console.log(h, "rows", rs.length, "missing", miss.length, "err", err.length, rs.map((r) => `${r.originalData.Option3Value}:${r.status}:${r.enrichedData?.custom_title ? "T" : "-"}`).join(" "));
  }
}
console.log("products", Object.keys(by).length, "bad", bad);
console.log("imageUrls per product", Object.values(by).map((rs) => rs[0].enrichedData?.imageUrls?.length || 0).join(","));
