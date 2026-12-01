import { loadProject, openSession, goto } from "./lib.mjs";
const sessionId = loadProject().myholdalCiSessionId;
const { browser, page } = await openSession();
try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  const d = await page.evaluate(async ({ ws, sid }) => (await (await fetch(`/api/catalog-intelligence/status?workspaceId=${ws}&sessionId=${sid}`)).json()), { ws: "164c4c00-74b5-46fb-ae98-4265d6d40120", sid: sessionId });
  const { writeFileSync } = await import("node:fs");
  writeFileSync("capture/files/myholdal-ci-result.json", JSON.stringify(d.project, null, 1));
  for (const r of d.project.rows) if (r.status === "error") console.log("ERR", r.originalData.SKU, JSON.stringify(r).slice(0, 600));
  const r0 = d.project.rows[0];
  console.log(Object.keys(r0.enrichedData));
  const e = r0.enrichedData;
  for (const k of Object.keys(e)) if (!/sourceUrls|imageUrls|__|lens/i.test(k)) console.log("\n##", k, "\n", String(e[k]).slice(0, 700));
} finally { await browser.close(); }
