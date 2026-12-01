import { mkdirSync } from "node:fs";
import { goto, openSession, settle } from "./lib.mjs";
import { scrollGrid } from "./workspace.mjs";

mkdirSync("out/qa", { recursive: true });
const CI_ID = "1161872c-8cdf-46ea-8015-c95f4bb8fc68";
const GALLERY_ID = "1911b760-2b2f-495f-8030-0e566c49c5dc";
const VISUALIZER_ID = "0b2a130d-6500-4f5a-8bea-b753d99ea848";

const { browser, page } = await openSession();
const dialog = () => page.locator("div[role=dialog]").first();

try {
  // 1) Catalog Intelligence: screenshot enriched columns + HTML table preview
  await goto(page, `/catalog-intelligence/${CI_ID}`);
  await settle(page, 3500);
  await scrollGrid(page, 1100);
  await page.waitForTimeout(800);
  await page.screenshot({ path: "out/qa/holdal-ci-enriched-cols.png" });

  await scrollGrid(page, "end");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "out/qa/holdal-ci-custom-cols.png" });

  const htmlBadge = page.locator("span", { hasText: /^HTML$/ }).first();
  if (await htmlBadge.count()) {
    await htmlBadge.click();
    await dialog().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: "out/qa/holdal-ci-html-preview.png" });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
  }
  await scrollGrid(page, 0);

  // 2) Products Gallery: uncheck rows so toolbar is clean, screenshot overview + generated viewer
  await goto(page, `/products-gallery?project=${GALLERY_ID}`);
  await settle(page, 3500);
  for (let i = 1; i <= 25; i += 1) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if ((await box.count()) && (await box.isChecked().catch(() => false))) {
      await box.uncheck();
    }
  }
  await page.waitForTimeout(800);
  await page.screenshot({ path: "out/qa/holdal-gallery-clean.png" });

  // Open row 14 (La Roche-Posay / generated luxury boutique gallery) or row 16 (Lancôme)
  const row16 = page.getByRole("checkbox", { name: "Select row 16", exact: true }).locator("xpath=ancestor::tr[1]");
  await row16.scrollIntoViewIfNeeded();
  const previewBtn = row16.getByRole("button", { name: "Preview gallery image 1" });
  if (await previewBtn.count()) {
    await previewBtn.click();
    await dialog().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: "out/qa/holdal-gallery-viewer-gen.png" });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
  }

  // 3) Products Visualizer: uncheck rows so toolbar is clean, screenshot overview + Showcase + Zigzag
  await goto(page, `/products-visualizer?project=${VISUALIZER_ID}`);
  await settle(page, 3500);
  for (let i = 1; i <= 25; i += 1) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if ((await box.count()) && (await box.isChecked().catch(() => false))) {
      await box.uncheck();
    }
  }
  await page.waitForTimeout(800);
  await page.screenshot({ path: "out/qa/holdal-visualizer-clean.png" });

  const eyes = page.getByRole("button", { name: "Review AI description" });
  if ((await eyes.count()) >= 4) {
    await eyes.nth(0).scrollIntoViewIfNeeded();
    await eyes.nth(0).click();
    await dialog().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(4000);
    await page.screenshot({ path: "out/qa/holdal-visualizer-showcase.png" });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(800);

    await eyes.nth(3).scrollIntoViewIfNeeded();
    await eyes.nth(3).click();
    await dialog().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(4000);
    await page.screenshot({ path: "out/qa/holdal-visualizer-zigzag.png" });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
  }

  console.log("POLISH_HOLDAL_DEMO_DONE");
} finally {
  await browser.close();
}
