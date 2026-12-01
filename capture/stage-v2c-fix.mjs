// Stage V2c (Lesson 02): tidy-up and retakes on the lesson's own gallery project.
// Removes the one scraped Sony image whose source now returns 404, retakes the
// Scraping results and the Sony gallery, then re-runs Generate on the Nest Mini
// row only (it failed on an AVIF main image before the fix), so the three
// generated products are all complete.
import { goto, loadProject, openSession, recorder, settle } from "./lib.mjs";

const { gallerySessionId } = loadProject();
const rec = recorder("v2c-fix");
const { browser, page } = await openSession();
const aside = () => page.locator("aside").last();
const viewer = () => page.locator("[role=dialog]").first();
const runButton = () => page.getByRole("button", { name: /^(Generate gallery|Generating)/ });
const stopButton = () => page.getByRole("button", { name: /^(Stop|Stopping…)$/ });
const rowOf = (n) => page.getByRole("checkbox", { name: `Select row ${n}`, exact: true }).locator("xpath=ancestor::tr[1]");
const selectOnly = async (wanted) => {
  for (let i = 1; i <= 8; i += 1) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if (wanted.includes(i)) await box.check();
    else await box.uncheck();
  }
  await page.waitForTimeout(1200);
};
const imagesLoaded = () =>
  page
    .waitForFunction(() => [...document.querySelectorAll("[role=dialog] img")].every((img) => img.complete) && !document.querySelector("[role=dialog] .animate-spin"), null, { timeout: 15_000 })
    .catch(() => undefined)
    .then(() => page.evaluate(() => [...document.querySelectorAll("[role=dialog] img")].filter((img) => img.complete && img.naturalWidth === 0).length));

async function galleryViewer(n, prefix, count = 4) {
  await rowOf(n).scrollIntoViewIfNeeded();
  await rowOf(n).getByRole("button", { name: "Preview gallery image 1" }).click();
  await viewer().waitFor();
  const next = viewer().getByRole("button", { name: "Next image" });
  for (let i = 1; i <= count; i += 1) {
    if (i > 1) {
      if (!(await next.count())) break;
      await next.click();
    }
    await page.waitForTimeout(600);
    const broken = await imagesLoaded();
    await page.waitForTimeout(400);
    const status = (await viewer().getByText(/ of \d+$/).first().textContent().catch(() => ""))?.trim();
    console.log(`  ${prefix}-${i}: ${status} broken=${broken}`);
    await rec.shot(page, `${prefix}-${i}`, { viewer: viewer(), next }, `${status} broken=${broken}`);
    if (status && new RegExp(`${i} of ${i}$`).test(status)) break;
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
}

try {
  await goto(page, `/products-gallery?project=${gallerySessionId}`);
  await settle(page, 3500);

  // The Sony gallery's second image (worldshop.eu) now returns 404: remove it.
  const sony = rowOf(1);
  const second = sony.getByRole("button", { name: "Preview gallery image 2" });
  await second.hover();
  await page.waitForTimeout(400);
  await sony.getByRole("button", { name: "Delete gallery image 2" }).click({ force: true });
  await page.waitForTimeout(2500);
  const dialogConfirm = page.getByRole("button", { name: /^(Delete|Delete permanently|Remove)$/ });
  if (await dialogConfirm.count()) await dialogConfirm.first().click();
  await settle(page, 2500);

  await aside().getByRole("button", { name: "Scraping", exact: true }).click();
  await page.waitForTimeout(900);
  await selectOnly([1, 2, 3, 4, 5]);
  await rec.shot(page, "scrape-results", {
    galleryHeader: page.locator("th", { hasText: "Gallery Images" }).first(),
    firstGallery: sony.getByRole("button", { name: "Preview gallery image 1" }),
    grid: page.locator("main table").first(),
  });
  await galleryViewer(1, "scrape-sony", 4);

  // Generate again on the Nest Mini row only.
  await aside().getByRole("button", { name: "Generate", exact: true }).click();
  await page.waitForTimeout(1200);
  await selectOnly([8]);
  const label = (await runButton().textContent())?.trim();
  console.log("RUN_LABEL", label);
  if (!/Generate gallery \(1\)/.test(label ?? "")) throw new Error(`Unexpected run button: ${label}`);
  const started = Date.now();
  await runButton().click();
  await stopButton().waitFor({ timeout: 60_000 });
  while (await stopButton().count()) {
    if (Date.now() - started > 15 * 60_000) throw new Error("Generate did not finish in 15 minutes");
    await page.waitForTimeout(8000);
  }
  console.log(`NEST_GENERATED in ${Math.round((Date.now() - started) / 1000)}s`);
  await settle(page, 4000);
  const failed = await rowOf(8).getByText(/not supported|failed|unavailable/i).count();
  console.log("NEST_FAILED_TEXT", failed);

  await selectOnly([6, 7, 8]);
  await rowOf(6).scrollIntoViewIfNeeded();
  await rec.shot(page, "gen-results", {
    grid: page.locator("main table").first(),
    galleryHeader: page.locator("th", { hasText: "Gallery Images" }).first(),
    row6: rowOf(6),
    row8: rowOf(8),
    run: runButton(),
  });
  await galleryViewer(8, "gen-nest", 4);
  console.log("STAGE_V2C_DONE");
} finally {
  await browser.close();
}
