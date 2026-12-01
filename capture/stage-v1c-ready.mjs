// Stage V1c (Lesson 02): the filled classification form scrolled to the
// "Classify images" button, so the click is on screen. Read-only: the button is
// never pressed, so no project is created.
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { FILES, goto, openSession, recorder, settle } from "./lib.mjs";

const rec = recorder("v1c-ready");
const { browser, page } = await openSession();
const PHOTOS = join(FILES, "supplier-photos");

try {
  await goto(page, "/image-classify/new");
  await settle(page, 1500);
  await page.locator("#classify-session-name").fill("Acme supplier photos · Q4");
  await page.locator("#classify-instruction").fill("Group by product. When the file name has a SKU, use it. Keep each colour as its own product.");
  const files = readdirSync(PHOTOS).filter((f) => f.endsWith(".jpg")).sort().map((f) => join(PHOTOS, f));
  await page.locator("input[type=file]").setInputFiles(files);
  await page.waitForTimeout(4500);
  const run = page.getByRole("button", { name: "Classify images" });
  await run.evaluate((el) => el.scrollIntoView({ block: "end" }));
  await page.waitForTimeout(800);
  const grid = page.locator("div.grid").filter({ has: page.locator("img") }).first();
  await rec.shot(page, "ready", { run, grid, count: page.getByText(/^\d+ images ready$/).first() });
  console.log("STAGE_V1C_DONE");
} finally {
  await browser.close();
}
