import { loadProject, openSession, goto } from "./lib.mjs";
const sessionId = loadProject().myholdalCiSessionId;
const { browser, page } = await openSession();
try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  const d = await page.evaluate(async ({ ws, sid }) => (await (await fetch(`/api/catalog-intelligence/status?workspaceId=${ws}&sessionId=${sid}`)).json()), { ws: "164c4c00-74b5-46fb-ae98-4265d6d40120", sid: sessionId });
  const seen = new Set(); let n=0, empty=[];
  for (const r of d.project.rows) {
    if (seen.has(r.originalData.Handle)) continue; seen.add(r.originalData.Handle);
    const e = r.enrichedData || {};
    const imgs = e.imageUrls || [];
    if (!imgs.length) empty.push(r.originalData.REFERENCIAS + " " + (e.imageUrls__notFoundReason||""));
    else { n++; if (n<=3) console.log(JSON.stringify(imgs.slice(0,3)).slice(0,900)); }
    r.__c = imgs.length;
  }
  console.log("with images", n, "empty", empty.length, empty);
  const counts = {}; for (const r of d.project.rows) { if (r.originalData.Option3Value) {} }
  console.log(Object.keys(d.project.rows[0].enrichedData));
  const hosts = {}; for (const r of d.project.rows) for (const i of (r.enrichedData?.imageUrls||[])) { try { const h = new URL(i.uri||i.url||i).host; hosts[h]=(hosts[h]||0)+1 } catch {} }
  console.log(hosts);
} finally { await browser.close(); }
