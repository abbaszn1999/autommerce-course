// Resumes the "my holdal" Catalog Intelligence project (1161872c-8cdf-46ea-8015-c95f4bb8fc68)
// where Source URLs and Images (25 rows) are already complete:
// 2) Lens Source Checker -> Find Lens Matches for 25 Rows
// 3) Categorize -> AI-suggested luxury department categories for 25 Rows
// 4) Enrichment -> 7 columns (4 standard + 3 custom, including 2 HTML-layout columns) for 25 Rows
import { mkdirSync } from "node:fs";
import { goto, openSession, settle } from "./lib.mjs";
import { chooseSources, openTool, pickSource, selectAllRows } from "./workspace.mjs";

mkdirSync("out/qa", { recursive: true });
const SESSION_ID = "1161872c-8cdf-46ea-8015-c95f4bb8fc68";

const { browser, page } = await openSession();

const columnRow = (label) =>
  page.locator("div.rounded-md").filter({ has: page.getByText(label, { exact: true }) }).first();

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
  await settle(page, 5000);
  // Reload the session so all newly saved AI columns are hydrated in state
  await goto(page, `/catalog-intelligence/${SESSION_ID}`);
  await settle(page, 3500);
}

try {
  console.log(`[CI] Opening /catalog-intelligence/${SESSION_ID}...`);
  await goto(page, `/catalog-intelligence/${SESSION_ID}`);
  await settle(page, 3500);

  // 2) Lens Source Checker -> Find Lens Matches for 25 Rows
  console.log("[CI] Step 2: Lens Source Checker...");
  await openTool(page, "Lens Source Checker");
  await page.waitForTimeout(600);
  const lensLabels = (await page.locator("label").allTextContents()).map((l) => l.trim().replace(/\s+/g, " "));
  console.log("[CI] Lens labels:", JSON.stringify(lensLabels));
  const useImageUrls = lensLabels.some((l) => /^Image URLs\b/.test(l));
  await pickSource(page, useImageUrls ? "Image URLs" : "Product Image URL");
  await selectAllRows(page);
  const runLens = page.getByRole("button", { name: /^Find Lens Matches for \d+ Rows?/ });
  await runJob(runLens, "Lens Matches", 20);

  // 3) Categorize -> AI-suggested luxury categories
  console.log("[CI] Step 3: Categorize...");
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
    "Assign 1 to 2 clean luxury department-store category paths tailored to MyHoldal (e.g., Bags & Leather Goods > Top Handle Bags, Fine Watches > Automatic Watches, Dermocosmetics > Facial Moisturizers, Luxury Fragrance > Eau de Parfum)."
  );
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForTimeout(500);

  const catLabels = (await page.locator("label").allTextContents()).map((l) => l.trim().replace(/\s+/g, " "));
  const catSources = ["Product Name", "Brand", "Model", "Department", "Product Type", "Source URLs"].filter((name) =>
    catLabels.some((l) => new RegExp(`^${name}\\b`).test(l))
  );
  await chooseSources(page, catSources);
  await selectAllRows(page);
  const runCat = page.getByRole("button", { name: /^Categorize \d+ Rows?/ });
  await runJob(runCat, "Categorize", 20);

  // 4) Enrichment -> 7 columns (4 standard + 3 custom, including 2 HTML-layout columns)
  console.log("[CI] Step 4: Enrichment (7 columns)...");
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

  const availLabels = (await page.locator("label").allTextContents()).map((l) => l.trim().replace(/\s+/g, " "));
  console.log("[CI] Enrichment source labels:", JSON.stringify(availLabels));
  const desiredSources = [
    "Product Name",
    "Brand",
    "Model",
    "Department",
    "Product Type",
    "Price (USD)",
    "Source URLs",
    "Image URLs",
    "Lens founds",
  ].filter((name) => availLabels.some((l) => new RegExp(`^${name}\\b`).test(l)));
  await chooseSources(page, desiredSources);
  await selectAllRows(page);

  const runEnrich = page.getByRole("button", { name: /^Enrich \d+ Rows?/ });
  await runJob(runEnrich, "Enrichment (7 columns)", 35);

  await page.screenshot({ path: "out/qa/holdal-ci-done.png" }).catch(() => undefined);
  console.log("HOLDAL_CI_RESUME_DONE", SESSION_ID);
} finally {
  await browser.close();
}
