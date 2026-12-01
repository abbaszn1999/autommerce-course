// Refreshes the saved CI result and prints the product references whose images still need work:
// no images at all, or any image on a host that blocks hot-linking (El Palacio de Hierro returns 403 to the app's proxy).
import { writeFileSync } from "node:fs";
import { goto, loadProject, openSession } from "./lib.mjs";

const BLOCKED = /elpalaciodehierro\.com/i;
const sessionId = loadProject().myholdalCiSessionId;
const { browser, page } = await openSession();
try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  const d = await page.evaluate(
    async ({ ws, sid }) => (await (await fetch(`/api/catalog-intelligence/status?workspaceId=${ws}&sessionId=${sid}`)).json()),
    { ws: "164c4c00-74b5-46fb-ae98-4265d6d40120", sid: sessionId }
  );
  writeFileSync("capture/files/myholdal-ci-result.json", JSON.stringify(d.project, null, 1));
  const seen = new Set();
  const need = [];
  const stats = { ok: 0, none: 0, blocked: 0 };
  for (const r of d.project.rows) {
    const h = r.originalData.Handle;
    if (seen.has(h)) continue;
    seen.add(h);
    const imgs = (r.enrichedData?.imageUrls || []).map((i) => i.imageUrl);
    if (!imgs.length) {
      need.push(r.originalData.REFERENCIAS);
      stats.none++;
    } else if (imgs.some((u) => BLOCKED.test(u))) {
      need.push(r.originalData.REFERENCIAS);
      stats.blocked++;
    } else stats.ok++;
  }
  console.error("STATS", JSON.stringify(stats));
  console.log(need.join(","));
} finally {
  await browser.close();
}
