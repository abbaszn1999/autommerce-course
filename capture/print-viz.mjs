import { readFileSync } from "node:fs";

const d = JSON.parse(readFileSync("capture/files/kaystore/extracted-demo-items.json", "utf8"));
console.log("=== VIZ ROW 1 ===");
console.log("imagePlaceholders:", JSON.stringify(d.vizRow1.imagePlaceholders, null, 2));
console.log("generatedDescription:\n", d.vizRow1.generatedDescription);

console.log("\n=== VIZ ROW 9 ===");
console.log("imagePlaceholders:", JSON.stringify(d.vizRow9.imagePlaceholders, null, 2));
console.log("generatedDescription:\n", d.vizRow9.generatedDescription);

console.log("\n=== VIZ SIGNED URLS KEYS ===");
for (const [k, v] of Object.entries(d.vizSignedUrls || {})) {
  if (
    JSON.stringify(d.vizRow1.imagePlaceholders).includes(k) ||
    JSON.stringify(d.vizRow9.imagePlaceholders).includes(k)
  ) {
    console.log(k, "->", v);
  }
}
