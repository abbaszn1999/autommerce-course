// Writes the official gallery images into the Catalog Intelligence project (same delta-save API the grid uses for cell edits).
import { readFileSync, writeFileSync } from "node:fs";
import { goto, loadProject, openSession } from "./lib.mjs";

const WS = "164c4c00-74b5-46fb-ae98-4265d6d40120";
const sessionId = loadProject().myholdalCiSessionId;
const picked = JSON.parse(readFileSync("capture/files/myholdal-official-picked.json", "utf8"));
const { browser, page } = await openSession();
try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  const project = await page.evaluate(
    async ({ ws, sid }) => (await (await fetch(`/api/catalog-intelligence/status?workspaceId=${ws}&sessionId=${sid}`)).json()).project,
    { ws: WS, sid: sessionId }
  );
  writeFileSync("capture/files/myholdal-ci-result.before-apply.json", JSON.stringify(project));
  const changed = [];
  for (const row of project.rows) {
    const ref = row.originalData.REFERENCIAS;
    const list = picked[ref];
    if (!list || !list.length) continue;
    const e = (row.enrichedData ||= {});
    e.imageUrls = list.map((x, i) => ({
      title: `Official BIMBA Y LOLA product image ${i + 1}`,
      pageUrl: x.pageUrl,
      imageUrl: x.imageUrl,
    }));
    e.imageSourceUrls = [{ uri: list[0].pageUrl, title: "bimbaylola.com" }];
    e.imageUrls__foundBy = "standard";
    e.imageUrls__matchBasis = "standard";
    e.imageUrls__matchNote = `Official BIMBA Y LOLA gallery: every file name starts with the reference ${ref.replace(".", "_")}.`;
    e.imageUrls__notFoundReason = "";
    changed.push(row);
  }
  console.log("rows to save:", changed.length, "of", project.rows.length);
  const result = await page.evaluate(
    async ({ ws, sid, rows, rowCount }) => {
      const res = await fetch("/api/catalog-intelligence/project", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ workspaceId: ws, sessionId: sid, rows, rowCount }),
      });
      return { status: res.status, body: await res.text() };
    },
    { ws: WS, sid: sessionId, rows: changed, rowCount: project.rows.length }
  );
  console.log("PATCH", result.status, result.body.slice(0, 300));
} finally {
  await browser.close();
}
