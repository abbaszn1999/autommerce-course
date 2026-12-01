// Stage C6: an HTML-layout instruction on Product specifications, a run of
// just that column, then the HTML previewer (Preview + code) and the FAQ popup.
// Works only on the lesson's demo project.
import { goto, loadProject, openSession, recorder } from "./lib.mjs";
import { chooseSources, openTool, runAndWatch, scrollGrid, selectAllRows } from "./workspace.mjs";

const { sessionId } = loadProject();
const rec = recorder("c6-html");
const { browser, page } = await openSession();

const SPECS = "Product specifications";
const INSTRUCTION =
  "Return the specifications as one clean HTML table with two columns, Specification and Value, one row per spec. Use only <table>, <tr>, <th> and <td>, no inline styles, ready to paste into any CMS.";
const columnRow = (label) => page.locator("div.rounded-md").filter({ has: page.getByText(label, { exact: true }) }).first();
const dialog = () => page.locator("[role=dialog]").first();

try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await page.waitForTimeout(2000);
  await openTool(page, "Enrichment");

  // Run only the specifications column this time.
  for (const label of ["Title tag", "Product description", "FAQ section", "Key Selling Points"]) {
    const disable = page.getByRole("button", { name: `Disable ${label}` });
    if (await disable.count()) {
      await disable.click();
      await page.waitForTimeout(250);
    }
  }
  const enable = page.getByRole("button", { name: `Enable ${SPECS}` });
  if (await enable.count()) await enable.click();
  await page.waitForTimeout(400);
  await rec.shot(page, "specs-only", { row: columnRow(SPECS) });

  await columnRow(SPECS).getByRole("button", { name: "Open settings" }).click();
  await page.waitForTimeout(400);
  await rec.shot(page, "specs-settings", { row: columnRow(SPECS) });
  await columnRow(SPECS).getByText(/Set custom instruction|Custom instruction set/).first().click();
  const box = page.locator("[role=dialog] textarea");
  await box.waitFor();
  for (let i = 1; i <= 3; i += 1) {
    await box.fill(INSTRUCTION.slice(0, Math.round((INSTRUCTION.length * i) / 3)));
    await rec.shot(page, `specs-typing-${i}`, { dialog: dialog() });
  }
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForTimeout(600);
  await rec.shot(page, "specs-instructed", { row: columnRow(SPECS) });
  await columnRow(SPECS).getByRole("button", { name: "Collapse settings" }).click().catch(() => undefined);

  await chooseSources(page, ["Product Name", "Brand", "Model", "Source URLs", "Image URLs", "Lens founds"]);
  const header = await selectAllRows(page);
  const run = page.getByRole("button", { name: /^Enrich \d+ Rows?/ });
  await run.scrollIntoViewIfNeeded();
  await rec.shot(page, "specs-ready", { header, run });
  await runAndWatch(page, rec, run, "specs", { everyMs: 6000 });

  // The results, as a user reads them: panel hidden, specs and FAQ in view.
  const hide = page.getByRole("button", { name: "Hide settings panel" });
  if (await hide.count()) await hide.click();
  const names = page.getByRole("button", { name: "Hide tool names" });
  if (await names.count()) await names.click();
  await page.waitForTimeout(600);
  await scrollGrid(page, 600);
  const htmlBadge = page.locator("span", { hasText: /^HTML$/ }).first();
  const faqCell = page.locator("button[title*='click to view']").first();
  await rec.shot(page, "specs-results", { htmlBadge, faqCell });

  await htmlBadge.click();
  await dialog().waitFor();
  await page.waitForTimeout(1800);
  await rec.shot(page, "specs-preview", { dialog: dialog(), codeTab: page.getByRole("tab", { name: "HTML" }) });
  await page.getByRole("tab", { name: "HTML" }).click();
  await page.waitForTimeout(700);
  await rec.shot(page, "specs-code", { dialog: dialog(), previewTab: page.getByRole("tab", { name: "Preview" }) });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(800);

  await faqCell.click();
  await dialog().waitFor();
  await page.waitForTimeout(900);
  await rec.shot(page, "faq-popup", { dialog: dialog() });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  await scrollGrid(page, 0);
  console.log("STAGE_C6_DONE");
} finally {
  await browser.close();
}
