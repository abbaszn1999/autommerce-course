// Stage V1r (Lesson 02): the classification run again on the fixed app, with the
// same name, instruction and photos as stage V1 (whose pre-run shots stay).
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { FILES, goto, openSession, recorder, saveProject, settle } from "./lib.mjs";

const rec = recorder("v1r-run");
const { browser, page } = await openSession();
const PHOTOS = join(FILES, "supplier-photos");

try {
  await goto(page, "/image-classify/new");
  await settle(page, 1500);
  await page.locator("#classify-session-name").fill("Acme supplier photos · Q4");
  await page.locator("#classify-instruction").fill("Group by product. When the file name has a SKU, use it. Keep each colour as its own product.");
  const files = readdirSync(PHOTOS).filter((f) => f.endsWith(".jpg")).sort(() => 0.5 - Math.random()).map((f) => join(PHOTOS, f));
  await page.locator("input[type=file]").setInputFiles(files);
  await page.waitForTimeout(4000);
  await rec.shot(page, "dropped");

  const started = Date.now();
  await page.getByRole("button", { name: "Classify images" }).click();
  let n = 0;
  const done = () => /image-classify\/[0-9a-f-]{36}/.test(page.url());
  while (!done()) {
    if (Date.now() - started > 8 * 60_000) throw new Error("Classification did not finish in 8 minutes");
    await page.waitForTimeout(n < 4 ? 1500 : 4000);
    if (!done()) await rec.shot(page, `progress-${String(++n).padStart(2, "0")}`);
  }
  const seconds = Math.round((Date.now() - started) / 1000);
  const sessionId = page.url().match(/image-classify\/([0-9a-f-]{36})/)[1];
  saveProject({ classifySessionId: sessionId });
  rec.data("runSeconds", seconds);
  console.log(`CLASSIFIED in ${seconds}s session ${sessionId}`);
} finally {
  await browser.close();
}
