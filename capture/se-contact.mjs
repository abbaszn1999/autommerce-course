import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const c = JSON.parse(readFileSync("capture/files/sportsexperts/candidates.json", "utf8"));
const ids = (process.env.IDS || "").split(",").map(Number);
const items = ids.map((id) => c.find((x) => x.id === id));
const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1500, height: 660 } });
const html =
  '<body style="margin:0;display:grid;grid-template-columns:repeat(5,300px);font:12px sans-serif">' +
  items
    .map((x, i) => `<div style="height:330px;text-align:center"><img src="${x.images[0]}" style="width:290px;height:285px;object-fit:contain;background:#eee"><br>${i + 1}. ${x.title.slice(0, 42)}</div>`)
    .join("") +
  "</body>";
await p.setContent(html);
await p.waitForTimeout(7000);
await p.screenshot({ path: process.env.OUT || "out/qa/se-contact.png" });
await b.close();
