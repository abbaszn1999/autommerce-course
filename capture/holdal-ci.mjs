// Creates and runs the "my holdal" Catalog Intelligence project in workspace abc:
// 1) Upload 25-item My Holdal.xlsx -> Matching Rules -> Review -> Workspace
// 2) Source / Image Finder: Find Source URLs (25 rows), then Find Images (25 rows)
// 3) Lens Source Checker: Find Lens Matches (25 rows)
// 4) Enrichment: 4 standard columns + 3 custom columns (= 7 columns, including HTML table specs & HTML highlights) with tailored instructions across all 25 rows.
import { join } from "node:path";
import { FILES, goto, openSession, saveProject, settle } from "./lib.mjs";
import { chooseSources, openTool, pickSource } from "./workspace.mjs";

const SHEET = join(FILES, "My Holdal.xlsx");
const PROJECT_NAME = "my holdal";
const SUPPLIER_NAME = "Holdal Group (MyHoldal)";

const { browser, page } = await openSession();

const columnRow = (label) =>
  page.locator("div.rounded-md").filter({ has: page.getByText(label, { exact: true }) }).first();

async function selectAllRows(page) {
  const menuBtn = page.getByRole("button", { name: "Selection options" }).first();
  if (await menuBtn.count()) {
    await menuBtn.click();
    await page.waitForTimeout(300);
    const allItem = page.getByRole("menuitem", { name: /^Select all/i }).first();
    if (await allItem.count()) {
      await allItem.click();
      await page.waitForTimeout(500);
      return;
    }
  }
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
  const box = page.locator("[role=dialog] textarea").first();
  await box.waitFor({ timeout: 15_000 });
  await box.fill(text);
  await page.waitForTimeout(250);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForTimeout(450);
  const collapseBtn = row.getByRole("button", { name: "Collapse settings" });
  if (await collapseBtn.count()) await collapseBtn.click().catch(() => undefined);
}

async function addCustomColumn(name, instruction) {
  const addBtn = page.getByRole("button", { name: /Add custom column/i });
  await addBtn.scrollIntoViewIfNeeded();
  await addBtn.click();
  const nameInput = page.getByPlaceholder("Column name (e.g. Target Audience)");
  await nameInput.waitFor({ timeout: 10_000 });
  await nameInput.fill(name);
  await nameInput.press("Enter");
  await page.waitForTimeout(600);
  await setColumnInstruction(name, instruction);
}

async function runJob(runButton, label, maxMinutes = 35) {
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
  await page.waitForTimeout(3000);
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
  const existingOpt = options.find((o) => o.toLowerCase().includes("holdal"));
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
    "Multi-department catalog from myholdal.com: 25 signature products across Bags, Footwear, Travel & Luggage, Fine Watches, Beauty Tech, Fragrance, Dermocosmetics, Skincare, Hair Care, Makeup, Luxury Accessories, Home & Kids."
  );
  await page.waitForTimeout(400);

  const contBtn = page.getByRole("button", { name: /Continue to Matching Rules/i });
  await contBtn.scrollIntoViewIfNeeded();
  await contBtn.click();
  await page.waitForURL(/\/rules/, { timeout: 120_000 });
  await settle(page, 2500);

  const sessionId = page.url().split("/catalog-intelligence/")[1].split("/")[0];
  saveProject({ holdalCiSessionId: sessionId });
  console.log("[CI] Created project 'my holdal' sessionId =", sessionId);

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

  // If there is a New (N) tab, make sure it's active (or All rows if available)
  const newTab = page.getByRole("button", { name: /^New \(/ });
  if (await newTab.count()) await newTab.click();
  await page.waitForTimeout(800);

  // 1) Source / Image Finder
  console.log("[CI] Opening Source / Image Finder...");
  await openTool(page, "Source / Image Finder");
  const onSources = page.getByRole("button", { name: "Switch on Source URLs" });
  if (await onSources.count()) await onSources.click();
  await page.waitForTimeout(500);

  await chooseSources(page, ["Product Name", "Brand", "Model", "SKU"]);
  await selectAllRows(page);
  const runSources = page.getByRole("button", { name: /^Find Source URLs for \d+ Rows?/ });
  await runJob(runSources, "Source URLs", 25);

  const onImages = page.getByRole("button", { name: "Switch on Images" });
  if (await onImages.count()) await onImages.click();
  await page.waitForTimeout(500);
  await chooseSources(page, ["Product Name", "Brand", "Model", "Source URLs"]);
  await selectAllRows(page);
  const runImages = page.getByRole("button", { name: /^Find Images for \d+ Rows?/ });
  await runJob(runImages, "Images", 25);

  // 2) Lens Source Checker
  console.log("[CI] Opening Lens Source Checker...");
  await openTool(page, "Lens Source Checker");
  await pickSource(page, "Image URLs");
  await selectAllRows(page);
  const runLens = page.getByRole("button", { name: /^Find Lens Matches for \d+ Rows?/ });
  await runJob(runLens, "Lens Matches", 20);

  // 3) Enrichment (7 columns: 4 standard + 3 custom, including 2 HTML layout columns)
  console.log("[CI] Opening Enrichment...");
  await openTool(page, "Enrichment");

  for (const label of ["Title tag", "Product description", "Product specifications", "FAQ section"]) {
    const enable = page.getByRole("button", { name: `Enable ${label}` });
    if (await enable.count()) {
      await enable.click();
      await page.waitForTimeout(250);
    }
  }

  await setColumnInstruction(
    "Title tag",
    "Write a luxury retail SEO title tag (55–65 characters) in the format: [Brand] [Product Name] – [Key Attribute or Size] | MyHoldal."
  );
  await setColumnInstruction(
    "Product description",
    "Write a polished 130–160 word editorial product description tailored for MyHoldal (Holdal Group's multi-brand luxury, beauty, fashion & lifestyle store). Open with an evocative brand-aligned hook, highlight craftsmanship, key ingredients or materials, and practical benefits, and close with how to wear, use, or style it."
  );
  await setColumnInstruction(
    "Product specifications",
    "Return the complete product specifications as a clean, semantic HTML table (<table>, <thead>, <tbody>, <tr>, <th>, <td> only, no markdown fences). Use two columns: 'Specification' and 'Details'. Cover Brand, Model/Reference, Department, Key Materials / Active Ingredients / Fragrance Notes, Dimensions or Volume/Size, Origin, and Care / Usage Instructions verified from the sources."
  );
  await setColumnInstruction(
    "FAQ section",
    "Generate 4 buyer-focused FAQs and answers specific to this product covering authenticity & official brand guarantee at MyHoldal, sizing/volume or skin/hair suitability, care or application ritual, and gifting or travel suitability."
  );

  await addCustomColumn(
    "Key Selling Highlights (HTML)",
    "Return a rich HTML feature highlight block (<ul> with 5 <li> items, each starting with <strong>Lead Benefit:</strong> followed by a concise 12–16 word explanation). Highlight what makes this exact item iconic—Swiss/French/Japanese heritage, patented technology, dermatological actives, or travel engineering. Use pure HTML tags only, no markdown fences."
  );
  await addCustomColumn(
    "Styling, Usage & Care Ritual",
    "Provide a 3-step professional guide tailored to the product's department: for Beauty/Fragrance/Skincare/Hair Care describe the application ritual and layering tip; for Fashion/Bags/Footwear/Watches/Luggage describe styling pairings, occasion fit, and material care."
  );
  await addCustomColumn(
    "Target Shopper & Gifting Profile",
    "Describe the primary shopper persona, ideal occasions (daily luxury, executive travel, summer essentials, milestone gifting), and 2 complementary cross-sell categories on MyHoldal."
  );

  await chooseSources(page, [
    "Product Name",
    "Brand",
    "Model",
    "Department",
    "Product Type",
    "Price (USD)",
    "Source URLs",
    "Image URLs",
    "Lens founds",
  ]);

  await selectAllRows(page);
  const runEnrich = page.getByRole("button", { name: /^Enrich \d+ Rows?/ });
  await runJob(runEnrich, "Enrichment (7 columns)", 35);

  await page.screenshot({ path: "out/qa/holdal-ci-done.png" }).catch(() => undefined);
  console.log("HOLDAL_CI_DONE", sessionId);
} finally {
  await browser.close();
}
