// Summarise a Featurebase articles list dump: id, collection, state, title.
// Usage: node kb/list-articles.mjs <dump.json>
import { readFileSync } from "node:fs";

const raw = readFileSync(process.argv[2], "utf8");
const json = JSON.parse(raw.slice(raw.indexOf("{")));
const COLS = {
  9461679: "Getting started",
  7149295: "Billing",
  3401601: "Products & categories",
  2299332: "Catalog Intelligence",
  9158921: "Visual Intelligence",
  2109582: "Store Assistant",
  6403842: "Website Restructure",
  5504373: "Growth Engine",
  1146408: "Team & workspace",
  9205407: "Use cases",
};
const rows = json.data.map((a) => ({ id: a.id, col: COLS[a.parentId] ?? a.parentId, state: a.state, title: a.title, order: a.order, updated: a.updatedAt?.slice(0, 10) }));
rows.sort((a, b) => String(a.col).localeCompare(String(b.col)) || (a.order ?? 0) - (b.order ?? 0));
for (const r of rows) console.log(`${r.id}\t${r.col}\t${r.state}\t${r.order ?? ""}\t${r.updated}\t${r.title}`);
console.log("total", rows.length, "next", json.nextCursor);
