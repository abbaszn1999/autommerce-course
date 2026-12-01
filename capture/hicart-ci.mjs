// Creates and runs the "hicart" Catalog Intelligence project in workspace abc (5 products, 5 categories):
// 1 Source Finder -> 2 Image Finder -> 3 Lens Source Checker -> 4 Categorize -> 5 Enrichment (4 standard + 3 custom columns, 2 HTML).
// Usage: node capture/hicart-ci.mjs            (create project + run everything)
//        FROM=3 SESSION=<id> node capture/hicart-ci.mjs   (resume at step N on an existing project)
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { FILES, goto, openSession, settle } from "./lib.mjs";
import { loadProject, saveProject } from "./hicart-store.mjs";
import { chooseSources, openTool, pickSource } from "./workspace.mjs";

mkdirSync("out/qa", { recursive: true });
const WORKSPACE_ID = "164c4c00-74b5-46fb-ae98-4265d6d40120";
const SHEET = join(FILES, "hicart", "Hicart.xlsx");
const PROJECT_NAME = "hicart";
const SUPPLIER_NAME = "Hicart";
const FROM = Number(process.env.FROM || 0);
let sessionId = process.env.SESSION || (FROM ? loadProject().hicartCiSessionId : "");

const { browser, page } = await openSession();

const columnRow = (label) => page.locator("div.rounded-md").filter({ has: page.getByText(label, { exact: true }) }).first();

async function selectAllRows() {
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
  if (!(await columnRow(name).count())) {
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

/** Polls the status API until the server-side run finishes (more reliable than watching button text). */
async function waitForIdleRun(label, maxMinutes) {
  const started = Date.now();
  let seenRun = false;
  while (Date.now() - started < maxMinutes * 60_000) {
    const status = await page.evaluate(
      async ({ ws, sid }) => {
        const res = await fetch(`/api/catalog-intelligence/status?workspaceId=${ws}&sessionId=${sid}`);
        const data = await res.json();
        const rows = data.project?.rows || [];
        const counts = {};
        for (const r of rows) counts[r.status] = (counts[r.status] || 0) + 1;
        return { run: data.run ? { status: data.run.status, completed: data.run.completed, total: data.run.total } : null, counts };
      },
      { ws: WORKSPACE_ID, sid: sessionId }
    );
    if (status.run) seenRun = true;
    console.log(`[CI] ${label} (${Math.round((Date.now() - started) / 1000)}s): run=${JSON.stringify(status.run)} counts=${JSON.stringify(status.counts)}`);
    if (!status.run && (seenRun || Date.now() - started > 20_000)) return status;
    await page.waitForTimeout(8000);
  }
  throw new Error(`${label} timed out`);
}

async function runJob(runButton, label, maxMinutes) {
  await runButton.scrollIntoViewIfNeeded();
  console.log(`[CI] Starting: ${(await runButton.innerText()).trim()}`);
  await runButton.click();
  await page.waitForTimeout(4000);
  await waitForIdleRun(label, maxMinutes);
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await page.getByRole("checkbox", { name: "Select this page" }).first().waitFor({ timeout: 60_000 });
  await settle(page, 2500);
}

async function openProject() {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await page.getByRole("checkbox", { name: "Select this page" }).first().waitFor({ timeout: 60_000 });
  await settle(page, 2500);
}

try {
  if (!FROM) {
    console.log("[CI] Opening /catalog-intelligence...");
    await goto(page, "/catalog-intelligence");
    await page.locator("a, button").filter({ hasText: /^\s*New project\s*$/i }).first().click();
    await page.waitForURL(/catalog-intelligence\/new/, { timeout: 30_000 });
    await settle(page, 1800);

    await page.getByRole("button", { name: /Product enrichment/i }).click();
    await page.waitForTimeout(400);
    await page.getByPlaceholder("e.g. Samsung Q3 Shipment").fill(PROJECT_NAME);

    const chooser = page.waitForEvent("filechooser");
    await page.getByText("Drag & drop or click to browse").click();
    await (await chooser).setFiles(SHEET);
    await page.getByText("Preview (first").waitFor({ timeout: 30_000 });
    await page.waitForTimeout(800);

    const supplierSelect = page.locator("select").first();
    const options = await supplierSelect.locator("option").allTextContents();
    const existingOpt = options.find((o) => o.toLowerCase().includes("hicart"));
    if (existingOpt) await supplierSelect.selectOption({ label: existingOpt });
    else {
      await supplierSelect.selectOption("__new__");
      const supplierName = page.getByPlaceholder("Enter new supplier name");
      await supplierName.waitFor();
      await supplierName.fill(SUPPLIER_NAME);
    }
    await page
      .getByPlaceholder("Add any notes about this project...")
      .fill("Curated 5-item sample from hicart.com (a multi-category online marketplace), one product from each of 5 categories: Men Perfumes, Footwear, Small Kitchen Appliances, Headphones and Makeup. Product names, SKUs and prices are kept exactly as the store lists them.");
    await page.waitForTimeout(400);

    const contBtn = page.getByRole("button", { name: /Continue to Matching Rules/i });
    await contBtn.scrollIntoViewIfNeeded();
    await contBtn.click();
    await page.waitForURL(/\/rules/, { timeout: 120_000 });
    await settle(page, 2500);
    sessionId = page.url().split("/catalog-intelligence/")[1].split("/")[0];
    saveProject({ hicartCiSessionId: sessionId });
    console.log("[CI] Created project 'hicart' sessionId =", sessionId);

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
  } else {
    await openProject();
  }

  // 1) Source Finder
  if (FROM <= 1) {
    console.log("[CI] Step 1: Source URLs...");
    if ((await page.getByRole("button", { name: "Source Finder", exact: true }).count()) > 0) await openTool(page, "Source Finder");
    else {
      await openTool(page, "Source / Image Finder");
      const on = page.getByRole("button", { name: "Switch on Source URLs" });
      if ((await on.count()) && (await on.getAttribute("aria-pressed")) !== "true") await on.click();
    }
    await chooseSources(page, ["Product Name", "Brand", "Model", "SKU", "Product URL"]);
    await selectAllRows();
    await runJob(page.getByRole("button", { name: /^Find Source URLs for \d+ Rows?/ }), "Source URLs", 30);
  }

  // 2) Image Finder
  if (FROM <= 2) {
    console.log("[CI] Step 2: Image Finder...");
    if ((await page.getByRole("button", { name: "Image Finder", exact: true }).count()) > 0) await openTool(page, "Image Finder");
    else {
      await openTool(page, "Source / Image Finder");
      const on = page.getByRole("button", { name: "Switch on Images" });
      if ((await on.count()) && (await on.getAttribute("aria-pressed")) !== "true") await on.click();
    }
    const imgLabels = (await page.locator("label").allTextContents()).map((l) => l.trim().replace(/\s+/g, " "));
    await chooseSources(page, ["Product Name", "Brand", "Model", "Product URL", "Source URLs"].filter((n) => imgLabels.some((l) => new RegExp(`^${n}\\b`).test(l))));
    await selectAllRows();
    await runJob(page.getByRole("button", { name: /^Find Images for \d+ Rows?/ }), "Images", 35);
  }

  // 3) Lens Source Checker
  if (FROM <= 3) {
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
      await pickSource(page, lensLabels.some((l) => /^Image URLs\b/.test(l)) ? "Image URLs" : "Product Image URL");
    }
    await selectAllRows();
    await runJob(page.getByRole("button", { name: /^Find Lens Matches for \d+ Rows?/ }), "Lens Matches", 20);
  }

  // 4) Categorize
  if (FROM <= 4) {
    console.log("[CI] Step 4: Categorize...");
    await openTool(page, "Categorize");
    await page.waitForTimeout(800);
    const storeCat = page.locator("label").filter({ hasText: "Use my store categories" }).locator('input[type="checkbox"]');
    if ((await storeCat.count()) && (await storeCat.isChecked())) {
      await storeCat.click();
      await page.waitForTimeout(400);
    }
    await page.getByText(/Set custom instruction|Custom instruction set/).first().click();
    const catBox = page.locator("div[role=dialog] textarea").first();
    await catBox.waitFor({ timeout: 15_000 });
    await catBox.fill(
      "Assign 1 to 2 clean department and subcategory paths tailored to a multi-category online marketplace like Hicart (e.g., Beauty & Fragrance > Perfumes > Men's Eau de Toilette, Beauty & Fragrance > Makeup > Face > Foundation & Tints, Fashion > Footwear > Men's Sneakers, Home & Kitchen > Small Appliances > Blenders & Mixers, Electronics > Audio > Headphones > Wireless On-Ear). Use the product's real type; do not invent categories that do not fit."
    );
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await page.waitForTimeout(500);
    const catLabels = (await page.locator("label").allTextContents()).map((l) => l.trim().replace(/\s+/g, " "));
    await chooseSources(page, ["Product Name", "Brand", "Model", "Department", "Category", "Vendor", "Store Description", "Source URLs"].filter((n) => catLabels.some((l) => new RegExp(`^${n}\\b`).test(l))));
    await selectAllRows();
    await runJob(page.getByRole("button", { name: /^Categorize \d+ Rows?/ }), "Categorize", 20);
  }

  // 5) Enrichment: 4 standard + 3 custom columns (2 of them HTML)
  if (FROM <= 5) {
    console.log("[CI] Step 5: Enrichment (7 columns)...");
    await openTool(page, "Enrichment");
    await page.waitForTimeout(800);
    for (const label of ["Title tag", "Product description", "Product specifications", "FAQ section"]) {
      const enable = page.getByRole("button", { name: `Enable ${label}` });
      if (await enable.count()) {
        await enable.click();
        await page.waitForTimeout(250);
      }
    }
    await setColumnInstruction(
      "Title tag",
      "Write a high-converting e-commerce SEO title tag (55-65 characters) in the format: [Brand] [Clean Product Name] - [Key Type / Size / Feature] | Hicart. Clean up messy store titles: remove stray commas after the brand, SKU or colour codes (e.g. '115 AS 05 AS'), ALL CAPS and keyword-stuffed marketing strings. Only mention a colour, shade, size or pack variant if it appears in the store's own product name or description; the store lists a single variant and other colourways found on the web must not be assumed."
    );
    await setColumnInstruction(
      "Product description",
      "Write a clear, persuasive 110-150 word product description for Hicart (an online marketplace for electronics, home appliances, beauty, fragrance and footwear). Explain what the product is, who it is for, and the real features, notes, ingredients, capacity or construction behind it. Only state facts supported by the product data or the web sources found; never invent specifications, wattage, battery life, notes, shades or materials. Close with a practical reason to buy or a gifting moment. Only mention a colour, shade, size or pack variant if it appears in the store's own product name or description; the store lists a single variant and other colourways found on the web must not be assumed."
    );
    await setColumnInstruction(
      "Product specifications",
      "Return the complete product specifications as a clean, semantic HTML table (<table>, <thead>, <tbody>, <tr>, <th>, <td> only, no markdown fences). Use two columns: 'Specification' and 'Details'. Cover Brand, SKU / Model Reference, Category, Size / Volume / Capacity, Colour / Shade, Power, Connectivity or Battery (where relevant), Material / Key Notes / Key Ingredients, and Usage or Care. Include only values supported by the data or web sources; leave out rows that do not apply. Only mention a colour, shade, size or pack variant if it appears in the store's own product name or description; the store lists a single variant and other colourways found on the web must not be assumed."
    );
    await setColumnInstruction(
      "FAQ section",
      "Generate 4 helpful buyer FAQs and answers specific to this product covering who it is for, size / volume / capacity or fit, how to use it (or key notes / ingredients / features) and care, what is in the box, warranty or authenticity. Only use facts supported by the data or sources; if something is not confirmed, say to check the store listing."
    );
    await addCustomColumn(
      "Key Selling Highlights (HTML)",
      "Return a rich HTML feature highlight block (<ul> with 5 <li> items, each starting with <strong>Key Highlight:</strong> followed by a concise 10-16 word benefit). Spotlight the signature features, notes, ingredients or construction, who it is for, ease of use and the brand's reputation. Use pure HTML tags only, no markdown fences. Only mention a colour, shade, size or pack variant if it appears in the store's own product name or description; the store lists a single variant and other colourways found on the web must not be assumed."
    );
    await addCustomColumn(
      "Style & Care Guide",
      "Provide a 3-step guide tailored to this product: (1) How to use, apply, wear or set it up for the best result, (2) What to pair it with (accessories, complementary products, routine or outfit) from an everyday marketplace catalog, and (3) How to care for, clean or store it so it lasts."
    );
    await addCustomColumn(
      "Occasion & Gift Profile",
      "Identify the ideal occasions (everyday, work, travel, home use, gifting, back to school, holiday sale season, birthday), the target shopper persona, and 2 complementary cross-sell categories from Hicart."
    );

    const availLabels = (await page.locator("label").allTextContents()).map((l) => l.trim().replace(/\s+/g, " "));
    await chooseSources(
      page,
      ["Product Name", "Brand", "Model", "Department", "Category", "Vendor", "Store Description", "Price (USD)", "Source URLs", "Image URLs", "Lens founds"].filter((n) =>
        availLabels.some((l) => new RegExp(`^${n}\\b`).test(l))
      )
    );
    await selectAllRows();
    await runJob(page.getByRole("button", { name: /^Enrich \d+ Rows?/ }), "Enrichment (7 columns)", 35);
    await page.screenshot({ path: "out/qa/hicart-ci-done.png" }).catch(() => undefined);
  }
  console.log("HICART_CI_DONE", sessionId);
} finally {
  await browser.close();
}


