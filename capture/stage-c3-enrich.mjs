// Stage C3: Enrichment — presets, output columns (+ a custom column with its
// own instruction), the Existing view, source columns (identifiers + the
// found sources and images), settings, the real run, results, row preview.
import { goto, loadProject, openSession, recorder } from "./lib.mjs";
import { chooseSources, openTool, revealResults, runAndWatch, scrollGrid, selectAllRows, sourceLabel } from "./workspace.mjs";

const { sessionId } = loadProject();
const rec = recorder("c3-enrich");
const { browser, page } = await openSession();

const columnRow = (label) => page.locator("div.rounded-md").filter({ has: page.getByText(label, { exact: true }) }).first();

async function typeInstruction(name, text) {
  const box = page.locator("[role=dialog] textarea");
  await box.waitFor();
  const steps = 3;
  for (let i = 1; i <= steps; i += 1) {
    await box.fill(text.slice(0, Math.round((text.length * i) / steps)));
    await rec.shot(page, `${name}-typing-${i}`, { dialog: page.locator("[role=dialog]").first() });
  }
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForTimeout(600);
}

try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await page.waitForTimeout(2000);
  await openTool(page, "Enrichment");
  await rec.shot(page, "enrich-open", {
    preset: page.locator("select").filter({ hasText: /Default settings/ }).first(),
    newToggle: page.getByRole("button", { name: "New", exact: true }),
    existingToggle: page.getByRole("button", { name: "Existing", exact: true }),
  });

  for (const label of ["Title tag", "Product description", "Product specifications", "FAQ section"]) {
    const enable = page.getByRole("button", { name: `Enable ${label}` });
    if (await enable.count()) {
      await enable.click();
      await page.waitForTimeout(250);
      await rec.shot(page, `on-${label.toLowerCase().replace(/\s+/g, "-")}`, { toggle: page.getByRole("button", { name: `Disable ${label}` }) });
    }
  }

  // Instruct a column.
  await columnRow("Product description").getByRole("button", { name: "Open settings" }).click();
  await page.waitForTimeout(400);
  await rec.shot(page, "description-settings", { row: columnRow("Product description") });
  await columnRow("Product description").getByText(/Set custom instruction|Custom instruction set/).first().click();
  await typeInstruction(
    "description",
    "Write 120 to 150 words for an online electronics shopper. Open with the main benefit, then cover the key features and what is in the box. Confident and clear, no hype."
  );
  await rec.shot(page, "description-instructed", { row: columnRow("Product description") });
  await columnRow("Product description").getByRole("button", { name: "Collapse settings" }).click().catch(() => undefined);

  // Ask for any column.
  await page.getByRole("button", { name: /Add custom column/ }).click();
  const nameInput = page.getByPlaceholder("Column name (e.g. Target Audience)");
  const custom = "Key Selling Points";
  for (const n of [4, 9, 14, custom.length]) {
    await nameInput.fill(custom.slice(0, n));
    await rec.shot(page, `custom-name-${n}`, { input: nameInput });
  }
  await nameInput.press("Enter");
  await page.waitForTimeout(700);
  await rec.shot(page, "custom-added", { row: columnRow(custom) });
  await columnRow(custom).getByText(/Set custom instruction|Custom instruction set/).first().click();
  await typeInstruction("custom", "Five short bullet points, each under 12 words, about what makes this product worth buying.");
  await rec.shot(page, "custom-instructed", { row: columnRow(custom) });

  // Existing products: improve the columns you already have.
  await page.getByRole("button", { name: "Existing", exact: true }).click();
  await page.waitForTimeout(700);
  await rec.shot(page, "existing-view", { existingToggle: page.getByRole("button", { name: "Existing", exact: true }) });
  await page.getByRole("button", { name: "New", exact: true }).click();
  await page.waitForTimeout(500);

  // Source columns: the identifiers, plus everything the finders brought back.
  await chooseSources(page, ["Product Name", "Brand", "Model", "Source URLs", "Image URLs", "Lens founds"]);
  await sourceLabel(page, "Source URLs").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await rec.shot(page, "enrich-sources", {
    productName: sourceLabel(page, "Product Name"),
    sourceUrls: sourceLabel(page, "Source URLs"),
    imageUrls: sourceLabel(page, "Image URLs"),
    lensFounds: sourceLabel(page, "Lens founds"),
  });

  // Settings: output language + instructions for all columns.
  await page.getByText("Settings", { exact: true }).last().click();
  await page.waitForTimeout(500);
  await page.getByText("Instructions for all columns").scrollIntoViewIfNeeded();
  await rec.shot(page, "settings-open", {
    language: page.getByText("Output Language").first(),
    global: page.getByText("Instructions for all columns").first(),
  });

  const header = await selectAllRows(page);
  const run = page.getByRole("button", { name: /^Enrich \d+ Rows?/ });
  await run.scrollIntoViewIfNeeded();
  await rec.shot(page, "enrich-ready", { header, run });
  await runAndWatch(page, rec, run, "enrich", { everyMs: 8000 });
  await rec.shot(page, "enrich-done");

  await revealResults(page, rec, "enrich-results-end", "end");
  const hide = page.getByRole("button", { name: "Hide settings panel" });
  if (await hide.count()) await hide.click();
  const names = page.getByRole("button", { name: "Hide tool names" });
  if (await names.count()) await names.click();
  for (const offset of [600, 1200, 1800, 2400]) {
    await scrollGrid(page, offset);
    await rec.shot(page, `enrich-scroll-${offset}`);
  }
  await scrollGrid(page, 0);
  await page.locator("td, [role=cell], div").filter({ hasText: /^1$/ }).first().click().catch(() => undefined);
  await page.waitForTimeout(1200);
  await rec.shot(page, "row-preview");
  console.log("STAGE_C3_DONE");
} finally {
  await browser.close();
}
