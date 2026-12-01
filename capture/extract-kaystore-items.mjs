import { writeFileSync } from "node:fs";
import { goto, openSession, settle } from "./lib.mjs";

const WORKSPACE_ID = "164c4c00-74b5-46fb-ae98-4265d6d40120";
const CI_ID = "c6b7a699-8b2f-407a-a4f3-da6c68d344be";
const GALLERY_ID = "2d5bb622-e575-4add-86d4-82a86a67db08";
const VISUALIZER_ID = "4c5e47ba-eb21-4e53-b19b-4592df1f76a6";

const { browser, page } = await openSession();

try {
  await goto(page, `/products-visualizer?project=${VISUALIZER_ID}`);
  await settle(page, 3000);

  const data = await page.evaluate(
    async ({ ws, ciId, galId, vizId }) => {
      const [ciRes, galRes, vizRes] = await Promise.all([
        fetch(`/api/catalog-intelligence/project?workspaceId=${ws}&sessionId=${ciId}`).then((r) => r.json()),
        fetch(`/api/gallery/sessions/${galId}?workspaceId=${ws}&includeSignedUrls=1`).then((r) => r.json()),
        fetch(`/api/visualizer/sessions/${vizId}?workspaceId=${ws}&includeSignedUrls=1`).then((r) => r.json()),
      ]);
      return { ciRes, galRes, vizRes };
    },
    { ws: WORKSPACE_ID, ciId: CI_ID, galId: GALLERY_ID, vizId: VISUALIZER_ID }
  );

  const eyes = page.getByRole("button", { name: "Review AI description" });
  const dialog = page.locator("div[role=dialog]").first();

  await eyes.nth(0).scrollIntoViewIfNeeded();
  await eyes.nth(0).click();
  await dialog.waitFor({ timeout: 15_000 });
  await page.waitForTimeout(3500);
  const previewHtml1 = await dialog.evaluate((el) => {
    const iframe = el.querySelector("iframe");
    if (iframe && iframe.srcdoc) return iframe.srcdoc;
    return el.innerHTML;
  });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(600);

  await eyes.nth(8).scrollIntoViewIfNeeded();
  await eyes.nth(8).click();
  await dialog.waitFor({ timeout: 15_000 });
  await page.waitForTimeout(3500);
  const previewHtml9 = await dialog.evaluate((el) => {
    const iframe = el.querySelector("iframe");
    if (iframe && iframe.srcdoc) return iframe.srcdoc;
    return el.innerHTML;
  });
  await page.keyboard.press("Escape");

  const out = {
    ciColumns: data.ciRes?.project?.enrichmentColumns,
    ciRow1: data.ciRes?.project?.rows?.[0],
    ciRow9: data.ciRes?.project?.rows?.[8],
    galRow1: data.galRes?.worksheet?.rows?.[0],
    galRow9: data.galRes?.worksheet?.rows?.[8],
    galSignedUrls: data.galRes?.signedUrls,
    vizRow1: data.vizRes?.worksheet?.rows?.[0],
    vizRow9: data.vizRes?.worksheet?.rows?.[8],
    vizSignedUrls: data.vizRes?.signedUrls,
    previewHtml1,
    previewHtml9,
  };

  writeFileSync("capture/files/kaystore/extracted-demo-items.json", JSON.stringify(out, null, 2));
  console.log("CI Row 1 enrichedData keys:", Object.keys(out.ciRow1?.enrichedData || {}));
  console.log("CI Row 9 enrichedData keys:", Object.keys(out.ciRow9?.enrichedData || {}));
  console.log("Gallery Row 1 images:", (out.galRow1?.generatedImages || []).length, "status:", out.galRow1?.status);
  console.log("Gallery Row 9 images:", (out.galRow9?.generatedImages || []).length, "status:", out.galRow9?.status);
  console.log("Visualizer Row 1 status:", out.vizRow1?.status, "previewHtml1 len:", (previewHtml1 || "").length);
  console.log("Visualizer Row 9 status:", out.vizRow9?.status, "previewHtml9 len:", (previewHtml9 || "").length);
} finally {
  await browser.close();
}
