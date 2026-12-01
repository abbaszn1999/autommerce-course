// Pulls the finished sportsexperts CI / Gallery / Visualizer projects from the app into capture/files/sportsexperts/*.json
import { writeFileSync } from "node:fs";
import { goto, loadProject, openSession, settle } from "./lib.mjs";

const WS = "164c4c00-74b5-46fb-ae98-4265d6d40120";
const p = loadProject();
const ids = { ci: p.sportsexpertsCiSessionId, gal: p.sportsexpertsGallerySessionId, viz: p.sportsexpertsVisualizerSessionId };

const { browser, page } = await openSession();
try {
  await goto(page, `/products-visualizer?project=${ids.viz}`);
  await settle(page, 2500);
  const data = await page.evaluate(
    async ({ ws, ids }) => {
      const [ci, gal, viz] = await Promise.all([
        fetch(`/api/catalog-intelligence/project?workspaceId=${ws}&sessionId=${ids.ci}`).then((r) => r.json()),
        fetch(`/api/gallery/sessions/${ids.gal}?workspaceId=${ws}&includeSignedUrls=1`).then((r) => r.json()),
        fetch(`/api/visualizer/sessions/${ids.viz}?workspaceId=${ws}&includeSignedUrls=1`).then((r) => r.json()),
      ]);
      return { ci, gal, viz };
    },
    { ws: WS, ids }
  );
  writeFileSync("capture/files/sportsexperts/ci.json", JSON.stringify(data.ci, null, 2));
  writeFileSync("capture/files/sportsexperts/gal.json", JSON.stringify(data.gal, null, 2));
  writeFileSync("capture/files/sportsexperts/viz.json", JSON.stringify(data.viz, null, 2));
  const rows = data.ci?.project?.rows || [];
  console.log("CI columns:", JSON.stringify(data.ci?.project?.enrichmentColumns?.map((c) => c.key || c.label || c)));
  rows.forEach((r, i) => {
    const e = r.enrichedData || {};
    console.log(`\n#${i + 1} ${r.status} keys=${Object.keys(e).join(",")}`);
    console.log("  cats:", JSON.stringify(e.categories || r.categories || "").slice(0, 160));
    console.log("  sources:", JSON.stringify(r.sourceUrls || e.sourceUrls || "").slice(0, 200));
    console.log("  images:", JSON.stringify(r.imageUrls || e.imageUrls || "").slice(0, 200));
    console.log("  lens:", JSON.stringify(r.lensFounds || e.lensFounds || e.lens || "").slice(0, 200));
    console.log("  title:", e.titleTag);
  });
  const grows = data.gal?.worksheet?.rows || [];
  console.log("\nGALLERY rows:", grows.map((r, i) => `${i + 1}:${r.status}:${(r.galleryImagePaths || []).length}/${(r.generatedImages || []).length}`).join(" | "));
  const vrows = data.viz?.worksheet?.rows || [];
  console.log("VIZ rows:", vrows.map((r, i) => `${i + 1}:${r.status}:${(r.generatedDescription || "").length}`).join(" | "));
} finally {
  await browser.close();
}

