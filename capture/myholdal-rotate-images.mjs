// Puts a different image first for some products (Lens checks the first image). SHIFT=0 restores the original official order.
import { readFileSync } from "node:fs";
import { goto, loadProject, openSession } from "./lib.mjs";

const WS = "164c4c00-74b5-46fb-ae98-4265d6d40120";
const sessionId = loadProject().myholdalCiSessionId;
const refs = (process.env.REFS || "").split(",").filter(Boolean);
const shift = Number(process.env.SHIFT || 0);
const picked = JSON.parse(readFileSync("capture/files/myholdal-official-picked.json", "utf8"));
const { browser, page } = await openSession();
try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  const project = await page.evaluate(
    async ({ ws, sid }) => (await (await fetch(`/api/catalog-intelligence/status?workspaceId=${ws}&sessionId=${sid}`)).json()).project,
    { ws: WS, sid: sessionId }
  );
  const changed = [];
  for (const row of project.rows) {
    const ref = row.originalData.REFERENCIAS;
    if (!refs.includes(ref)) continue;
    const list = picked[ref];
    const n = list.length;
    const order = list.map((_, i) => list[(i + shift) % n]);
    row.enrichedData.imageUrls = order.map((x, i) => ({ title: `Official BIMBA Y LOLA product image ${i + 1}`, pageUrl: x.pageUrl, imageUrl: x.imageUrl }));
    changed.push(row);
  }
  const res = await page.evaluate(
    async ({ ws, sid, rows, rowCount }) => {
      const r = await fetch("/api/catalog-intelligence/project", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ workspaceId: ws, sessionId: sid, rows, rowCount }) });
      return r.status + " " + (await r.text()).slice(0, 100);
    },
    { ws: WS, sid: sessionId, rows: changed, rowCount: project.rows.length }
  );
  console.log("shift", shift, "rows", changed.length, "->", res);
} finally {
  await browser.close();
}
