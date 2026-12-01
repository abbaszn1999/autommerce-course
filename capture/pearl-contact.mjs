import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const c = JSON.parse(readFileSync("capture/files/pearl/candidates.json", "utf8"));
const ids = (process.env.IDS || "").split(",").map(Number);
const items = ids.map((id) => c.find((x) => x.id === id)).filter(Boolean);
const rows = Math.ceil(items.length / 5);
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1500, height: rows * 330 } });
const html =
  '<body style="margin:0;display:grid;grid-template-columns:repeat(5,300px);font:12px sans-serif">' +
  items
    .map((x, i) => `<div style="height:330px;text-align:center"><img src="${x.image}" style="width:290px;height:285px;object-fit:contain;background:#eee"><br>${i + 1}. [${x.id}] ${x.name.slice(0, 40)}</div>`)
    .join("") +
  "</body>";
await p.setContent(html);
await p.waitForTimeout(9000);
await p.screenshot({ path: process.env.OUT || "out/qa/pearl-contact.png" });
await b.close();
