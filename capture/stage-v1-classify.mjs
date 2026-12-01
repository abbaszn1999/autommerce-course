// Stage V1 (Lesson 02): Image Classification. A new project with the supplier
// photo dump, one real classification run, the SKU groups, the CSV export, and
// that CSV dropped into a new Catalog Intelligence project (never continued).
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { FILES, goto, openSession, recorder, saveProject, settle } from "./lib.mjs";

const rec = recorder("v1-classify");
const { browser, page } = await openSession();
const PHOTOS = join(FILES, "supplier-photos");
const NAME = "Acme supplier photos · Q4";
const INSTRUCTION = "Group by product. When the file name has a SKU, use it. Keep each colour as its own product.";
const CSV = join(FILES, "acme-supplier-photos.csv");

const type = async (locator, text, name, targets, steps = 3) => {
  for (let i = 1; i <= steps; i += 1) {
    await locator.fill(text.slice(0, Math.round((text.length * i) / steps)));
    await rec.shot(page, `${name}-${i}`, targets);
  }
};
/** The run's cost cells stay out of the video, like the wallet chips. */
const hideCost = () =>
  page.evaluate(() => {
    for (const el of document.querySelectorAll("p")) {
      if (/^(Credits|Tokens)$/.test(el.textContent?.trim() || "")) el.parentElement?.parentElement?.setAttribute("data-capture-hide", "");
    }
  });

try {
  await goto(page, "/image-classify");
  const navItem = page.getByRole("link", { name: "Image Classification" }).first();
  const newProject = page.getByRole("link", { name: /New project/ }).first();
  await rec.shot(page, "list", { navItem, newProject, navGroup: page.getByText("Visual Intelligence", { exact: true }).first() });

  await newProject.click();
  await page.waitForURL(/image-classify\/new/);
  await settle(page, 1500);
  const nameInput = page.locator("#classify-session-name");
  const instruction = page.locator("#classify-instruction");
  const thinking = page.locator("#classify-thinking");
  const dropzone = page.locator("section").filter({ has: page.getByText("Product images", { exact: true }) }).first();
  const details = page.locator("section").filter({ has: page.getByText("Project details", { exact: true }) }).first();
  await rec.shot(page, "new-empty", { nameInput, instruction, thinking, dropzone, details });

  await type(nameInput, NAME, "name", { nameInput });
  await type(instruction, INSTRUCTION, "instruct", { instruction });
  await rec.shot(page, "details-done", { details, thinking, dropzone });

  const files = readdirSync(PHOTOS).filter((f) => f.endsWith(".jpg")).sort(() => 0.5 - Math.random()).map((f) => join(PHOTOS, f));
  await page.locator("input[type=file]").setInputFiles(files);
  await page.waitForTimeout(4000);
  const readiness = page.locator("section").filter({ has: page.getByText("Batch readiness") }).first();
  const run = page.getByRole("button", { name: "Classify images" });
  await rec.shot(page, "dropped", { dropzone, readiness, run });
  await dropzone.evaluate((el) => el.scrollIntoView({ block: "end" }));
  await page.waitForTimeout(500);
  await rec.shot(page, "dropped-end", { dropzone, run });

  // One real classification of the batch.
  const started = Date.now();
  await run.click();
  let n = 0;
  while (!/image-classify\/[0-9a-f-]{36}/.test(page.url())) {
    if (Date.now() - started > 8 * 60_000) throw new Error("Classification did not finish in 8 minutes");
    await page.waitForTimeout(n < 4 ? 1500 : 4000);
    if (!/image-classify\/[0-9a-f-]{36}/.test(page.url())) await rec.shot(page, `progress-${String(++n).padStart(2, "0")}`);
  }
  const seconds = Math.round((Date.now() - started) / 1000);
  console.log(`CLASSIFIED in ${seconds}s`);
  const sessionId = page.url().match(/image-classify\/([0-9a-f-]{36})/)[1];
  saveProject({ classifySessionId: sessionId });
  rec.data("runSeconds", seconds);
  console.log("STAGE_V1_DONE (results: stage-v1b-result)");
} finally {
  await browser.close();
}
