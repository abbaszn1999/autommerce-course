import { loadProject, openSession, goto } from "./lib.mjs";
const sessionId = loadProject().myholdalCiSessionId;
const { browser, page } = await openSession();
try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  const d = await page.evaluate(async ({ ws, sid }) => (await (await fetch(`/api/catalog-intelligence/status?workspaceId=${ws}&sessionId=${sid}`)).json()), { ws: "164c4c00-74b5-46fb-ae98-4265d6d40120", sid: sessionId });
  const seen = new Set();
  const keys = process.env.KEYS || "sourceUrls";
  for (const r of d.project.rows) {
    if (seen.has(r.originalData.Handle)) continue; seen.add(r.originalData.Handle);
    const e = r.enrichedData || {};
    const out = Object.keys(e).filter(k=>!k.includes("__")).map(k => k + "=" + (JSON.stringify(e[k]).slice(0, Number(process.env.W||170))));
    console.log(r.originalData.REFERENCIAS, "|", r.originalData["NOMBRE EN"], "|", out.join(" ; "));
  }
} finally { await browser.close(); }
