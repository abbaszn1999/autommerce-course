import { loadProject, openSession, goto } from "./lib.mjs";
const sessionId = loadProject().myholdalCiSessionId;
const { browser, page } = await openSession();
try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  const d = await page.evaluate(async ({ ws, sid }) => (await (await fetch(`/api/catalog-intelligence/status?workspaceId=${ws}&sid=${sid}&sessionId=${sid}`)).json()), { ws: "164c4c00-74b5-46fb-ae98-4265d6d40120", sid: sessionId });
  const seen = new Set();
  for (const r of d.project.rows) {
    if (seen.has(r.originalData.Handle)) continue; seen.add(r.originalData.Handle);
    const e = r.enrichedData || {};
    console.log(r.originalData.REFERENCIAS, "|", r.originalData["NOMBRE EN"], "|", JSON.stringify(e.categories), "| lens:", JSON.stringify(e.lensFounds ?? e.lens ?? Object.keys(e).filter(k=>/lens/i.test(k))).slice(0,120));
  }
} finally { await browser.close(); }
