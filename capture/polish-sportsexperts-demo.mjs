import { mkdirSync } from "node:fs";
import { goto, loadProject, openSession, settle } from "./lib.mjs";
import { scrollGrid } from "./workspace.mjs";

mkdirSync("out/qa", { recursive: true });
const p = loadProject();
const { browser, page } = await openSession();
const dialog = () => page.locator("div[role=dialog]").first();

async function uncheckAll() {
  for (let i = 1; i <= 10; i += 1) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if ((await box.count()) && (await box.isChecked().catch(() => false))) await box.uncheck();
  }
  await page.waitForTimeout(700);
}

try {
  // Catalog Intelligence
  await goto(page, `/catalog-intelligence/${p.sportsexpertsCiSessionId}`);
  await page.getByRole("checkbox", { name: "Select this page" }).first().waitFor({ timeout: 60_000 });
  await settle(page, 3000);
  const header = page.getByRole("checkbox", { name: "Select this page" }).first();
  if (await header.isChecked().catch(() => false)) await header.click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "out/qa/sportsexperts-ci-start.png" });
  await scrollGrid(page, 1100);
  await page.waitForTimeout(800);
  await page.screenshot({ path: "out/qa/sportsexperts-ci-enriched-cols.png" });
  await scrollGrid(page, "end");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "out/qa/sportsexperts-ci-custom-cols.png" });
  const htmlBadge = page.locator("span", { hasText: /^HTML$/ }).first();
  if (await htmlBadge.count()) {
    await htmlBadge.click();
    await dialog().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: "out/qa/sportsexperts-ci-html-preview.png" });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
  }

  // Products Gallery
  await goto(page, `/products-gallery?project=${p.sportsexpertsGallerySessionId}`);
  await settle(page, 3500);
  await uncheckAll();
  await page.screenshot({ path: "out/qa/sportsexperts-gallery-clean.png" });
  const row2 = page.getByRole("checkbox", { name: "Select row 2", exact: true }).locator("xpath=ancestor::tr[1]");
  await row2.scrollIntoViewIfNeeded();
  const preview = row2.getByRole("button", { name: "Preview gallery image 1" });
  if (await preview.count()) {
    await preview.click();
    await dialog().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: "out/qa/sportsexperts-gallery-viewer.png" });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
  }

  // Products Visualizer
  await goto(page, `/products-visualizer?project=${p.sportsexpertsVisualizerSessionId}`);
  await settle(page, 3500);
  await uncheckAll();
  await page.screenshot({ path: "out/qa/sportsexperts-visualizer-clean.png" });
  const eyes = page.getByRole("button", { name: "Review AI description" });
  const count = await eyes.count();
  console.log("Visualizer eye buttons:", count);
  for (const [idx, name] of [[1, "2"], [9, "10"]]) {
    if (count > idx) {
      await eyes.nth(idx).scrollIntoViewIfNeeded();
      await eyes.nth(idx).click();
      await dialog().waitFor({ timeout: 15_000 });
      await page.waitForTimeout(4500);
      await page.screenshot({ path: `out/qa/sportsexperts-visualizer-showcase-${name}.png` });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(700);
    }
  }
  console.log("POLISH_sportsexperts_DONE");
} finally {
  await browser.close();
}

