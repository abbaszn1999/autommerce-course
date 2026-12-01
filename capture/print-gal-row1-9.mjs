import { readFileSync } from "node:fs";

const g = JSON.parse(readFileSync("capture/files/kaystore/gal-row1-row9.json", "utf8"));
console.log("=== GALLERY ROW 1 ===");
console.log("galleryImagePaths:", g.row1?.galleryImagePaths);
for (const p of g.row1?.galleryImagePaths || []) {
  const key = p.replace(/^vz-storage:/, "");
  console.log("  ->", g.signedUrls?.[key] || p);
}

console.log("\n=== GALLERY ROW 9 ===");
console.log("galleryImagePaths:", g.row9?.galleryImagePaths);
for (const p of g.row9?.galleryImagePaths || []) {
  const key = p.replace(/^vz-storage:/, "");
  console.log("  ->", g.signedUrls?.[key] || p);
}

for (const u of [
  "https://kaystore.com/product/parure-housse-de-couette-alpes-naturel-240x220/",
  "https://kaystore.com/product/deluxe-rocky-mountain-spruce/",
]) {
  const res = await fetch(u, { headers: { "user-agent": "Mozilla/5.0" } });
  const html = await res.text();
  const logos = [...html.matchAll(/<img[^>]+src="([^"]*logo[^"]*)"/gi)].map((m) => m[1]);
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1]?.replace(/<[^>]+>/g, "").trim();
  const colors = [...new Set((html.match(/#[0-9a-fA-F]{6}/g) || []).slice(0, 30))];
  console.log("\nPAGE:", u, "\n  h1:", h1, "\n  logos:", logos.slice(0, 4), "\n  colors:", colors.slice(0, 12));
}
