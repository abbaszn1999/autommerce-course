// Stage C3b: one enriched product up close — the row preview (original data,
// then every enriched column), scrolled like a user reading it.
import { goto, loadProject, openSession, recorder } from "./lib.mjs";

const { sessionId } = loadProject();
const rec = recorder("c3b-preview");
const { browser, page } = await openSession();

try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await page.waitForTimeout(2500);
  const hide = page.getByRole("button", { name: "Hide settings panel" });
  if (await hide.count()) await hide.click();
  await page.waitForTimeout(500);
  const rowNumber = page.getByText("1", { exact: true }).first();
  await rec.shot(page, "before", { rowNumber });
  await rowNumber.click();
  await page.getByText("Row #1").waitFor({ timeout: 15_000 });
  await page.waitForTimeout(1500);
  const panel = page.getByText("Row #1").locator("xpath=ancestor::div[contains(@class,'w-[380px]')]").first();
  await rec.shot(page, "preview-top", { panel, enriched: page.getByText("Enriched Data").first() });
  const box = await panel.boundingBox();
  for (let i = 1; i <= 6; i += 1) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, 380);
    await page.waitForTimeout(700);
    await rec.shot(page, `preview-scroll-${i}`, { panel });
  }
  console.log("STAGE_C3B_DONE");
} finally {
  await browser.close();
}
