// Stage V1b (Lesson 02): the classification result of the V1 run (no new run):
// the SKU groups one by one, the CSV export, and the CSV dropped into a new
// Catalog Intelligence project (shown, never continued).
import { join } from "node:path";
import { FILES, goto, loadProject, openSession, recorder, settle } from "./lib.mjs";

const { classifySessionId } = loadProject();
if (!classifySessionId) throw new Error("Run stage-v1-classify first");
const rec = recorder("v1b-result");
const { browser, page } = await openSession();
const CSV = join(FILES, "acme-supplier-photos.csv");

/** The run's cost cells stay out of the video, like the wallet chips. */
const hideCost = () =>
  page.evaluate(() => {
    for (const el of document.querySelectorAll("p")) {
      if (/^(Credits|Tokens)$/.test(el.textContent?.trim() || "")) el.parentElement?.parentElement?.setAttribute("data-capture-hide", "");
    }
  });

try {
  await goto(page, `/image-classify/${classifySessionId}`);
  await page.locator("article").first().waitFor({ timeout: 60_000 });
  await settle(page, 2500);
  await hideCost();
  await page.waitForTimeout(400);

  const csvButton = page.getByRole("button", { name: "CSV" });
  const groups = page.locator("article");
  const groupCount = await groups.count();
  const summary = page.locator("span", { hasText: / groups$/ }).first();
  console.log("GROUPS", groupCount, (await summary.textContent().catch(() => ""))?.trim());
  await rec.shot(page, "result", { csvButton, summary, first: groups.first(), stats: page.locator("section.grid").first() });

  for (let i = 0; i < groupCount; i += 1) {
    const group = groups.nth(i);
    await group.evaluate((el) => el.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(700);
    const label = (await group.locator("h2").textContent())?.trim();
    const skus = await group.locator("div.font-mono, span.font-mono").filter({ hasText: /^SKU: / }).allTextContents();
    const count = (await group.getByText(/^\d+ images?$/).first().textContent())?.trim();
    console.log(`  group ${i + 1}: ${label} | ${count} | ${skus.join(" ")}`);
    await rec.shot(
      page,
      `group-${i + 1}`,
      { group, title: group.locator("h2"), sku: group.getByText(/^SKU: /).first(), count: group.getByText(/^\d+ images?$/).first() },
      `${label} | ${count} | ${skus.join(" ")}`,
    );
  }

  await csvButton.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(700);
  await hideCost();
  await rec.shot(page, "export", { csvButton, first: groups.first() });
  const download = page.waitForEvent("download");
  await csvButton.click();
  await (await download).saveAs(CSV);
  console.log("CSV saved");

  await goto(page, "/catalog-intelligence/new");
  await settle(page, 1500);
  await page.getByRole("button", { name: /Product enrichment/i }).click();
  await page.waitForTimeout(500);
  const ciDrop = page.locator("div.border-dashed").first();
  await ciDrop.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(700);
  const stats = () => page.getByText("Rows", { exact: true }).locator("xpath=ancestor::div[contains(@class,'grid')][1]");
  await rec.shot(page, "ci-empty", { dropzone: ciDrop });
  const chooser = page.waitForEvent("filechooser");
  await ciDrop.click();
  await (await chooser).setFiles(CSV);
  await page.getByText("Preview (first").waitFor({ timeout: 30_000 });
  await page.waitForTimeout(900);
  await rec.shot(page, "ci-upload", { dropzone: ciDrop, sessionName: page.getByPlaceholder("e.g. Samsung Q3 Shipment"), stats: stats() });
  const preview = page.getByText(/Preview \(first/).locator("xpath=..");
  await preview.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(600);
  await rec.shot(page, "ci-preview", { preview, stats: stats() });
  console.log("STAGE_V1B_DONE");
} finally {
  await browser.close();
}
