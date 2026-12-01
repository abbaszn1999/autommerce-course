// Stage V2d (Lesson 02): Generate again on the Nest Mini row only (it failed on an
// AVIF main image), then the generated results and the Nest gallery.
import { goto, loadProject, openSession, recorder, settle } from "./lib.mjs";

const { gallerySessionId } = loadProject();
const rec = recorder("v2d-nest");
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
    .catch(() => undefined);

try {
  await goto(page, `/products-gallery?project=${gallerySessionId}`);
  await settle(page, 3500);
  await aside().getByRole("button", { name: "Generate", exact: true }).click();
  await page.waitForTimeout(1200);
  await selectOnly([8]);
  const label = (await runButton().textContent())?.trim();
  if (!/Generate gallery \(1\)/.test(label ?? "")) throw new Error(`Unexpected run button: ${label}`);
  const started = Date.now();
  await runButton().click();
  await stopButton().waitFor({ timeout: 60_000 });
  while (await stopButton().count()) {
    if (Date.now() - started > 15 * 60_000) throw new Error("Generate did not finish in 15 minutes");
    await page.waitForTimeout(8000);
  }
  console.log(`NEST_RUN ${Math.round((Date.now() - started) / 1000)}s`);
  await settle(page, 4000);
  const error = await rowOf(8).getByText(/not supported|unavailable|could not/i).first().textContent().catch(() => null);
  console.log("NEST_ERROR", error ?? "none");
  if (error) throw new Error(`Nest row still failing: ${error}`);

  await selectOnly([6, 7, 8]);
  await rowOf(6).scrollIntoViewIfNeeded();
  await rec.shot(page, "gen-results", {
    grid: page.locator("main table").first(),
    galleryHeader: page.locator("th", { hasText: "Gallery Images" }).first(),
    row6: rowOf(6),
    row8: rowOf(8),
    run: runButton(),
  });
  await rowOf(8).getByRole("button", { name: "Preview gallery image 1" }).click();
  await viewer().waitFor();
  const next = viewer().getByRole("button", { name: "Next image" });
  for (let i = 1; i <= 4; i += 1) {
    if (i > 1) await next.click();
    await page.waitForTimeout(600);
    await imagesLoaded();
    await page.waitForTimeout(400);
    await rec.shot(page, `gen-nest-${i}`, { viewer: viewer(), next });
  }
  await page.keyboard.press("Escape");
  console.log("STAGE_V2D_DONE");
} finally {
  await browser.close();
}
