import { mkdirSync } from "node:fs";
import { goto, openSession, settle } from "./lib.mjs";
import { scrollGrid } from "./workspace.mjs";

mkdirSync("out/qa", { recursive: true });
const CI_ID = "c6b7a699-8b2f-407a-a4f3-da6c68d344be";
const GALLERY_ID = "2d5bb622-e575-4add-86d4-82a86a67db08";
const VISUALIZER_ID = "4c5e47ba-eb21-4e53-b19b-4592df1f76a6";

const { browser, page } = await openSession();
const dialog = () => page.locator("div[role=dialog]").first();

try {
  // 1) Products Gallery: uncheck rows so toolbar is clean, screenshot overview + viewer
  await goto(page, `/products-gallery?project=${GALLERY_ID}`);
  await settle(page, 3500);
  for (let i = 1; i <= 25; i += 1) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if ((await box.count()) && (await box.isChecked().catch(() => false))) {
      await box.uncheck();
    }
  }
  await page.waitForTimeout(800);
  await page.screenshot({ path: "out/qa/kaystore-gallery-clean.png" });

  // Preview a Standard generated row (e.g. Row 11 Renata Bed Set or Row 14 Chamonix Floor Cushion)
  const row11 = page.getByRole("checkbox", { name: "Select row 11", exact: true }).locator("xpath=ancestor::tr[1]");
  await row11.scrollIntoViewIfNeeded();
  const previewStd = row11.getByRole("button", { name: "Preview gallery image 1" });
  if (await previewStd.count()) {
    await previewStd.click();
    await dialog().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: "out/qa/kaystore-gallery-viewer-std.png" });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
  }

  // Preview a Premium generated row (e.g. Row 17 Waterfall Marble Slab or Row 18 Asti Lamp or Row 19 Norfolk Pine Wreath)
  const row18 = page.getByRole("checkbox", { name: "Select row 18", exact: true }).locator("xpath=ancestor::tr[1]");
  await row18.scrollIntoViewIfNeeded();
  const previewPrem = row18.getByRole("button", { name: "Preview gallery image 1" });
  if (await previewPrem.count()) {
    await previewPrem.click();
    await dialog().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: "out/qa/kaystore-gallery-viewer-premium.png" });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
  }

  // 2) Products Visualizer: uncheck rows so toolbar is clean, screenshot overview + Showcase previews
  await goto(page, `/products-visualizer?project=${VISUALIZER_ID}`);
  await settle(page, 3500);
  for (let i = 1; i <= 25; i += 1) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if ((await box.count()) && (await box.isChecked().catch(() => false))) {
      await box.uncheck();
    }
  }
  await page.waitForTimeout(800);
  await page.screenshot({ path: "out/qa/kaystore-visualizer-clean.png" });

  const eyes = page.getByRole("button", { name: "Review AI description" });
  const eyeCount = await eyes.count();
  console.log("Visualizer ready eye buttons:", eyeCount);
  if (eyeCount >= 1) {
    await eyes.nth(0).scrollIntoViewIfNeeded();
    await eyes.nth(0).click();
    await dialog().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(4500);
    await page.screenshot({ path: "out/qa/kaystore-visualizer-showcase-1.png" });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(800);
  }
  if (eyeCount >= 6) {
    await eyes.nth(5).scrollIntoViewIfNeeded();
    await eyes.nth(5).click();
    await dialog().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(4500);
    await page.screenshot({ path: "out/qa/kaystore-visualizer-showcase-6.png" });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
  }

  console.log("POLISH_KAYSTORE_DEMO_DONE", { CI_ID, GALLERY_ID, VISUALIZER_ID });
} finally {
  await browser.close();
}
