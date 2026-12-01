// Creates and runs the "kaystore" Catalog Intelligence project in workspace abc:
// 1) Upload 25-item Kaystore.xlsx -> Matching Rules -> Review -> Workspace
// 2) Source Finder (or Source / Image Finder): Find Source URLs (25 rows)
// 3) Image Finder: Find Images (25 rows)
// 4) Lens Source Checker: Find Lens Matches (25 rows)
// 5) Categorize: AI-suggested La Maison & Christmas categories (25 rows)
// 6) Enrichment: 4 standard columns + 3 custom columns (= 7 columns, including HTML table specs & HTML highlights) across all 25 rows.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { FILES, goto, openSession, saveProject, settle } from "./lib.mjs";
import { chooseSources, openTool, pickSource } from "./workspace.mjs";

mkdirSync("out/qa", { recursive: true });
const SHEET = join(FILES, "Kaystore.xlsx");
const PROJECT_NAME = "kaystore";
const SUPPLIER_NAME = "Kaystore (La Maison & Christmas)";

const { browser, page } = await openSession();

const columnRow = (label) =>
  page.locator("div.rounded-md").filter({ has: page.getByText(label, { exact: true }) }).first();

async function selectAllRows(page) {
  const header = page.getByRole("checkbox", { name: "Select this page" }).first();
  if (!(await header.isChecked().catch(() => false))) await header.click();
  await page.waitForTimeout(500);
}

async function setColumnInstruction(label, text) {
  const row = columnRow(label);
  await row.scrollIntoViewIfNeeded();
  const openBtn = row.getByRole("button", { name: "Open settings" });
  if (await openBtn.count()) {
    await openBtn.click();
    await page.waitForTimeout(350);
  }
  await row.getByText(/Set custom instruction|Custom instruction set/).first().click();
  const box = page.locator("div[role=dialog] textarea").first();
  await box.waitFor({ timeout: 15_000 });
  await box.fill(text);
  await page.waitForTimeout(250);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForTimeout(450);
  const collapseBtn = row.getByRole("button", { name: "Collapse settings" });
  if (await collapseBtn.count()) await collapseBtn.click().catch(() => undefined);
}

async function addCustomColumn(name, instruction) {
  const existing = columnRow(name);
  if (!(await existing.count())) {
    const addBtn = page.getByRole("button", { name: /Add custom column/i });
    await addBtn.scrollIntoViewIfNeeded();
    await addBtn.click();
    const nameInput = page.getByPlaceholder("Column name (e.g. Target Audience)");
    await nameInput.waitFor({ timeout: 10_000 });
    await nameInput.fill(name);
    await nameInput.press("Enter");
    await page.waitForTimeout(600);
  }
  await setColumnInstruction(name, instruction);
}

async function runJob(runButton, label, sessionId, maxMinutes = 35) {
  await runButton.scrollIntoViewIfNeeded();
  const btnText = (await runButton.innerText()).trim();
  console.log(`[CI] Starting: ${btnText}`);
  await runButton.click();
  const started = Date.now();
  await page.getByRole("button", { name: /^Stop$|Stop/ }).first().waitFor({ timeout: 60_000 }).catch(() => undefined);
  let tick = 0;
  while (Date.now() - started < maxMinutes * 60_000) {
    await page.waitForTimeout(8000);
    tick += 1;
    const running = await page
      .getByText(/Finding|Enriching\.\.\.|Categorizing\.\.\.|Stopping/)
      .first()
      .isVisible()
      .catch(() => false);
    const stopVisible = (await page.getByRole("button", { name: /^Stop$|Stopping/ }).count()) > 0;
    if (tick % 3 === 0) {
      console.log(`[CI] ${label} running... ${Math.round((Date.now() - started) / 1000)}s`);
    }
    if (!running && !stopVisible) break;
  }
  console.log(`[CI] Finished ${label} in ${Math.round((Date.now() - started) / 1000)}s`);
  await settle(page, 4000);
  // Reload the session so all newly saved AI columns are hydrated in state
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await settle(page, 3500);
}

try {
  console.log("[CI] Opening /catalog-intelligence...");
  await goto(page, "/catalog-intelligence");
  const newProject = page.locator("a, button").filter({ hasText: /^\s*New project\s*$/i }).first();
  await newProject.click();
  await page.waitForURL(/catalog-intelligence\/new/, { timeout: 30_000 });
  await settle(page, 1800);

  await page.getByRole("button", { name: /Product enrichment/i }).click();
  await page.waitForTimeout(400);

  const sessionNameInput = page.getByPlaceholder("e.g. Samsung Q3 Shipment");
  await sessionNameInput.fill(PROJECT_NAME);

  const chooser = page.waitForEvent("filechooser");
  await page.getByText("Drag & drop or click to browse").click();
  await (await chooser).setFiles(SHEET);
  await page.getByText("Preview (first").waitFor({ timeout: 30_000 });
  await page.waitForTimeout(800);

  const supplierSelect = page.locator("select").first();
  const options = await supplierSelect.locator("option").allTextContents();
  const existingOpt = options.find((o) => o.toLowerCase().includes("kaystore"));
  if (existingOpt) {
    await supplierSelect.selectOption({ label: existingOpt });
  } else {
    await supplierSelect.selectOption("__new__");
    const supplierName = page.getByPlaceholder("Enter new supplier name");
    await supplierName.waitFor();
    await supplierName.fill(SUPPLIER_NAME);
  }

  const notes = page.getByPlaceholder("Add any notes about this project...");
  await notes.fill(
    "Curated 25-item catalog from kaystore.com across La Maison (Bedsheets, Duvet Cover Sets, Pillows, Cushions, Throws, Bath Linen, Tableware, Vases, Reed Diffusers & Table Lamps) and Christmas (Trees, Wreaths, Nutcrackers, Holiday Tableware, Candles & Ornaments)."
  );
  await page.waitForTimeout(400);

  const contBtn = page.getByRole("button", { name: /Continue to Matching Rules/i });
  await contBtn.scrollIntoViewIfNeeded();
  await contBtn.click();
  await page.waitForURL(/\/rules/, { timeout: 120_000 });
  await settle(page, 2500);

  const sessionId = page.url().split("/catalog-intelligence/")[1].split("/")[0];
  saveProject({ kaystoreCiSessionId: sessionId });
  console.log("[CI] Created project 'kaystore' sessionId =", sessionId);

  // Matching rules
  const selects = page.locator("select");
  await selects.nth(0).selectOption("Product Name");
  await selects.nth(1).selectOption("Title");
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: /Preview Match Results/i }).click();
  await page.getByText(/Match Quality Score/i).waitFor({ timeout: 60_000 });
  await page.waitForTimeout(800);

  await page.getByRole("button", { name: /Confirm & Review Results/i }).click();
  await page.waitForURL(/\/review/, { timeout: 120_000 });
  await settle(page, 2500);

  await page.getByRole("button", { name: /Continue to Enrichment Tool/i }).click();
  await page.waitForURL(new RegExp(`/catalog-intelligence/${sessionId}$`), { timeout: 120_000 });
  await settle(page, 3500);

  const newTab = page.getByRole("button", { name: /^New \(/ });
  if (await newTab.count()) await newTab.click();
  await page.waitForTimeout(800);

  // 1) Source Finder (supports both split "Source Finder" tab and combined "Source / Image Finder" tab)
  console.log("[CI] Step 1: Source URLs...");
  const hasSplitSourceFinder = (await page.getByRole("button", { name: "Source Finder", exact: true }).count()) > 0;
  if (hasSplitSourceFinder) {
    await openTool(page, "Source Finder");
  } else {
    await openTool(page, "Source / Image Finder");
    const onSources = page.getByRole("button", { name: "Switch on Source URLs" });
    if (await onSources.count()) {
      const pressed = await onSources.getAttribute("aria-pressed");
      if (pressed !== "true") await onSources.click();
      await page.waitForTimeout(400);
    }
  }
  await chooseSources(page, ["Product Name", "Brand", "Model", "SKU", "Product URL"]);
  await selectAllRows(page);
  const runSources = page.getByRole("button", { name: /^Find Source URLs for \d+ Rows?/ });
  await runJob(runSources, "Source URLs", sessionId, 30);

  // 2) Image Finder (supports both split "Image Finder" tab and combined "Source / Image Finder" tab)
  console.log("[CI] Step 2: Image Finder...");
  const hasSplitImageFinder = (await page.getByRole("button", { name: "Image Finder", exact: true }).count()) > 0;
  if (hasSplitImageFinder) {
    await openTool(page, "Image Finder");
  } else {
    await openTool(page, "Source / Image Finder");
    const onImages = page.getByRole("button", { name: "Switch on Images" });
    if (await onImages.count()) {
      const pressed = await onImages.getAttribute("aria-pressed");
      if (pressed !== "true") await onImages.click();
      await page.waitForTimeout(400);
    }
  }
  const imgLabels = (await page.locator("label").allTextContents()).map((l) => l.trim().replace(/\s+/g, " "));
  const imgSources = ["Product Name", "Brand", "Model", "Product URL", "Source URLs"].filter((name) =>
    imgLabels.some((l) => new RegExp(`^${name}\\b`).test(l))
  );
  await chooseSources(page, imgSources);
  await selectAllRows(page);
  const runImages = page.getByRole("button", { name: /^Find Images for \d+ Rows?/ });
  await runJob(runImages, "Images", sessionId, 35);

  // 3) Lens Source Checker
  console.log("[CI] Step 3: Lens Source Checker...");
  await openTool(page, "Lens Source Checker");
  await page.waitForTimeout(600);
  const lensSelect = page.locator('select[data-agent-id="ci.lens.picture-column"]');
  if (await lensSelect.count()) {
    const opts = await lensSelect.locator("option").allTextContents();
    const preferred = opts.find((o) => /^Image URLs$/i.test(o.trim())) || opts.find((o) => /Product Image URL/i.test(o));
    if (preferred) await lensSelect.selectOption({ label: preferred });
  } else {
    const lensLabels = (await page.locator("label").allTextContents()).map((l) => l.trim().replace(/\s+/g, " "));
    const useImageUrls = lensLabels.some((l) => /^Image URLs\b/.test(l));
    await pickSource(page, useImageUrls ? "Image URLs" : "Product Image URL");
  }
  await selectAllRows(page);
  const runLens = page.getByRole("button", { name: /^Find Lens Matches for \d+ Rows?/ });
  await runJob(runLens, "Lens Matches", sessionId, 20);

  // 4) Categorize
  console.log("[CI] Step 4: Categorize...");
  await openTool(page, "Categorize");
  await page.waitForTimeout(800);
  const storeCatCheckbox = page.locator("label").filter({ hasText: "Use my store categories" }).locator('input[type="checkbox"]');
  if ((await storeCatCheckbox.count()) && (await storeCatCheckbox.isChecked())) {
    await storeCatCheckbox.click();
    await page.waitForTimeout(400);
  }
  await page.getByText(/Set custom instruction|Custom instruction set/).first().click();
  const catBox = page.locator("div[role=dialog] textarea").first();
  await catBox.waitFor({ timeout: 15_000 });
  await catBox.fill(
    "Assign 1 to 2 clean department and subcategory paths tailored to Kaystore's La Maison and Christmas collections (e.g., La Maison > Linen > Bed Linen & Duvet Sets, La Maison > Linen > Fitted Sheets & Pillowcases, La Maison > Textile > Decorative Cushions & Throws, La Maison > Tableware > Serving & Platters, La Maison > Decoration > Vases & Home Fragrance, Christmas > Christmas Trees & Wreaths, Christmas > Figurines & Holiday Tableware)."
  );
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForTimeout(500);

  const catLabels = (await page.locator("label").allTextContents()).map((l) => l.trim().replace(/\s+/g, " "));
  const catSources = ["Product Name", "Brand", "Model", "Department", "Category", "Material & Dimensions", "Source URLs"].filter((name) =>
    catLabels.some((l) => new RegExp(`^${name}\\b`).test(l))
  );
  await chooseSources(page, catSources);
  await selectAllRows(page);
  const runCat = page.getByRole("button", { name: /^Categorize \d+ Rows?/ });
  await runJob(runCat, "Categorize", sessionId, 20);

  // 5) Enrichment (7 columns: 4 standard + 3 custom, including 2 HTML-layout columns)
  console.log("[CI] Step 5: Enrichment (7 columns)...");
  await openTool(page, "Enrichment");
  await page.waitForTimeout(600);

  for (const label of ["Title tag", "Product description", "Product specifications", "FAQ section"]) {
    const enable = page.getByRole("button", { name: `Enable ${label}` });
    if (await enable.count()) {
      await enable.click();
      await page.waitForTimeout(250);
    }
  }

  await setColumnInstruction(
    "Title tag",
    "Write a high-converting home & lifestyle SEO title tag (55–65 characters) in the format: [Brand] [Product Name] – [Material/Size or Key Feature] | Kaystore."
  );
  await setColumnInstruction(
    "Product description",
    "Write a warm, aspirational 130–160 word editorial product description tailored for Kaystore (Lebanon's premier home, La Maison & seasonal department store). Highlight tactile fabrics (washed cotton, jacquard weaves, tufted linen), artisanal craftsmanship (mango wood, marble, porcelain, Italian home fragrance), or festive holiday charm, and close with how to style or layer it in the bedroom, living room, or dining table."
  );
  await setColumnInstruction(
    "Product specifications",
    "Return the complete product specifications as a clean, semantic HTML table (<table>, <thead>, <tbody>, <tr>, <th>, <td> only, no markdown fences). Use two columns: 'Specification' and 'Details'. Cover Brand, SKU / Model Reference, Collection (La Maison / Christmas), Category, Materials & Fabric Weave, Exact Dimensions / Capacity, Color / Finish, and Care & Maintenance Instructions."
  );
  await setColumnInstruction(
    "FAQ section",
    "Generate 4 helpful buyer FAQs and answers specific to this product at Kaystore covering material quality & feel, exact sizing/fit (mattress/duvet/pillow dimensions or tabletop scale), washing/cleaning & care instructions, and styling or gifting tips."
  );

  await addCustomColumn(
    "Key Selling Highlights (HTML)",
    "Return a rich HTML feature highlight block (<ul> with 5 <li> items, each starting with <strong>Key Highlight:</strong> followed by a concise 12–16 word benefit). Spotlight fabric breathability, weave durability, artisanal finish, interior styling impact, or holiday centerpiece appeal. Use pure HTML tags only, no markdown fences."
  );
  await addCustomColumn(
    "Interior Styling & Care Guide",
    "Provide a 3-step interior stylist & care guide tailored to this item: (1) How to style, layer, or display it (bedding layering with pillows & throws, tablescape arrangement, or festive holiday placement), (2) Complementary textures & color palette pairings, and (3) Fabric washing or surface care tips."
  );
  await addCustomColumn(
    "Room Placement & Gifting Profile",
    "Identify the ideal rooms/settings (Master Bedroom, Guest Suite, Living Room, Dining Table, Holiday Entryway), target shopper persona, and 2 complementary cross-sell categories from Kaystore's La Maison or Christmas collections."
  );

  const availLabels = (await page.locator("label").allTextContents()).map((l) => l.trim().replace(/\s+/g, " "));
  const desiredSources = [
    "Product Name",
    "Brand",
    "Model",
    "Department",
    "Category",
    "Material & Dimensions",
    "Price (USD)",
    "Source URLs",
    "Image URLs",
    "Lens founds",
  ].filter((name) => availLabels.some((l) => new RegExp(`^${name}\\b`).test(l)));
  await chooseSources(page, desiredSources);
  await selectAllRows(page);

  const runEnrich = page.getByRole("button", { name: /^Enrich \d+ Rows?/ });
  await runJob(runEnrich, "Enrichment (7 columns)", sessionId, 35);

  await page.screenshot({ path: "out/qa/kaystore-ci-done.png" }).catch(() => undefined);
  console.log("KAYSTORE_CI_DONE", sessionId);
} finally {
  await browser.close();
}
