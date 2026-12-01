// Configures every Catalog Intelligence tool of the myholdal-pilot project (instructions, source columns, custom columns)
// WITHOUT running anything. Then reloads the project and reports what persisted.
import { mkdirSync } from "node:fs";
import { goto, loadProject, openSession, settle } from "./lib.mjs";
import { chooseSources, openTool } from "./workspace.mjs";

mkdirSync("out/qa", { recursive: true });
const sessionId = loadProject().myholdalCiSessionId;
const { browser, page } = await openSession();

const BRAND = "BIMBA Y LOLA";
const TEXT = {
  source:
    "Find the exact product page for this BIMBA Y LOLA autumn-winter 2026 (FW26) item. Prefer the official bimbaylola.com product page first, then authorised BIMBA Y LOLA stockists and trusted fashion retailers. Match by product name, colour, and the reference code in REFERENCIAS / SKU (for example 262BR0406.10000) or the EAN. Exclude other seasons, other colours, marketplace listings and resale sites.",
  image:
    "Find high-resolution studio product images of this exact BIMBA Y LOLA item in this exact colour: front, back, side, detail close-ups and on-model shots. Prefer the official bimbaylola.com images and authorised retailers. Prefer a clean white or light background first. Exclude watermarks, other colours or models, low-resolution thumbnails and marketplace screenshots.",
  categorize:
    "Return ONE category path per product using the Shopify Standard Product Taxonomy for a women's fashion store (for example: Apparel & Accessories > Clothing > Outerwear > Coats & Jackets; Apparel & Accessories > Clothing > Clothing Tops > T-Shirts; Apparel & Accessories > Clothing > Pants; Apparel & Accessories > Clothing > Dresses; Apparel & Accessories > Clothing Accessories > Scarves & Shawls; Apparel & Accessories > Clothing Accessories > Hats; Apparel & Accessories > Clothing Accessories > Gloves & Mittens; Apparel & Accessories > Shoes > Boots; Apparel & Accessories > Shoes > Flats; Apparel & Accessories > Handbags, Wallets & Cases > Handbags; Apparel & Accessories > Jewelry > Necklaces).",
};

const CUSTOM = [
  [
    "Title",
    "Return ONLY the Shopify product title in this format: {Clean Product Name} - {Item Code}. Item Code is the REFERENCIAS value exactly as written (for example 262BR0406.10000). Clean Product Name is NOMBRE EN corrected for typos (for example 'plive' becomes 'olive'), in sentence case (only the first word and proper nouns capitalised), without the brand name, without codes and without sizes. Keep colour, material and product type. Example: Short black double-face coat - 262BR0406.10000",
  ],
  [
    "Body HTML",
    "Return ONLY pure HTML (no markdown fences) for the Shopify description, built strictly from the supplier data and never inventing facts. Structure: one <p> intro of one short sentence from DESCRIPCIÓN EN; then a <ul> with one <li> per feature line in DESCRIPCIÓN EN (clean grammar, keep the facts); then, only if filled, one <p> from MEDIDAS EN: if it contains real measurements (cm, length, width, height) use <p><strong>Measurements:</strong> ...</p>, otherwise (for example a recycled-material or sustainability statement) use <p><strong>Sustainability:</strong> ...</p>; <p><strong>Composition:</strong> COMPOSICIÓN EN</p>; <p><strong>Care:</strong> the CUIDADOS EN items separated by commas</p>; and <p><strong>Made in:</strong> full country name from the MADE IN code (CN China, IN India, PT Portugal, ES Spain, TR Turkey, IT Italy, MA Morocco)</p>. Skip any empty section.",
  ],
  [
    "Type",
    "Return ONLY one Shopify product type in UPPERCASE plural, using the client's existing vocabulary: JACKETS AND COATS, TOPS, T-SHIRTS, SHIRTS, SWEATERS, CARDIGANS, TROUSERS, PANTS, JEANS, DRESSES, SKIRTS, SCARVES AND SHAWLS, SHAWLS, CAPS AND HATS, NECKLACES, EARRINGS, SHOULDER BAGS, TOTE BAGS, SHOPPING BAGS, CLUTCH, WALLETS, PURSES, VANITY POUCHES, BALLERINAS, SNEAKERS. If none fits, use a short new UPPERCASE plural (for example GLOVES or BOOTS).",
  ],
  [
    "Tags",
    "Return ONLY a comma-separated tag list copied from the client's real FW26 patterns below, replacing {TYPE} with the Type column value (UPPERCASE) exactly. CLOTHING (coats, trousers, sweaters, cardigans, t-shirts, dresses, skirts, tops): BIMBA Y LOLA FW26, byl clothing, byl fw26, byl textile, CLOTHING, {TYPE}, WOMEN, women clothing, WOMEN {TYPE}. ACCESSORIES (scarves, shawls, hats, gloves, key rings): ACCESSORIES, BIMBA Y LOLA FW26, byl accessories, byl fw26, {TYPE}, WOMEN, women accessories, WOMEN {TYPE}. JEWELRY (necklaces, earrings, rings, bracelets): BIMBA Y LOLA FW26, byl accessories, byl fw26, BYL Jewelry, JEWELRY, {TYPE}, WOMEN, women accessories, WOMEN {TYPE}. BAGS (shoulder, tote, crossbody, clutch, pouch and hand bags): BAGS, BIMBA Y LOLA FW26, byl bags, byl fw26, LEATHER GOODS LUGGAGE, WOMEN, WOMEN BAGS. WALLETS: BIMBA Y LOLA FW26, byl accessories, byl fw26, SMALL LEATHER GOODS, WALLETS, WOMEN, women accessories, WOMEN WALLETS. PURSES: BIMBA Y LOLA FW26, byl bags, byl fw26, PURSES, SMALL LEATHER GOODS, WOMEN, women bags, WOMEN PURSES. SHOES (boots, ballerinas, sneakers, sandals): BIMBA Y LOLA FW26, byl fw26, byl shoes, FOOTWEAR, {TYPE}, WOMEN, women shoes, WOMEN {TYPE}. Example for a coat: BIMBA Y LOLA FW26, byl clothing, byl fw26, byl textile, CLOTHING, JACKETS AND COATS, WOMEN, women clothing, WOMEN JACKETS AND COATS.",
  ],
  [
    "Metafield: title_tag [string]",
    "Return ONLY the SEO title in this exact format: Buy BIMBA Y LOLA {Clean Product Name} in Lebanon | MYHOLDAL. Clean Product Name is NOMBRE EN corrected for typos, without codes and sizes, in sentence case. Keep the total under 70 characters when possible by shortening only the product-name part; never remove 'in Lebanon | MYHOLDAL'. Example: Buy BIMBA Y LOLA Short black double-face coat in Lebanon | MYHOLDAL",
  ],
  [
    "Metafield: description_tag [string]",
    "Return ONLY the SEO meta description in this exact format: Shop BIMBA Y LOLA {Clean Product Name} in Lebanon at MYHOLDAL. Discover a premium women's {product type in singular lowercase} with fast and reliable delivery across Lebanon. Keep it under 160 characters when possible. Example: Shop BIMBA Y LOLA Short black double-face coat in Lebanon at MYHOLDAL. Discover a premium women's coat with fast and reliable delivery across Lebanon.",
  ],
  [
    "Image Alt Text",
    "Return ONLY one image alt text in this format: BIMBA Y LOLA {Clean Product Name} for women in {colour}, {key feature}. The key feature is one short phrase describing what is actually visible in the product image and stated in the supplier description (for example regular fit, double-breasted, fur collar, zip heel). Example: BIMBA Y LOLA Short black double-face coat for women in black, double-breasted.",
  ],
  [
    "Image File Name",
    "Return ONLY a lowercase image file name in this format: womens-bimba-y-lola-{short-product-name}-{colour}.jpg. Short product name is 2 to 5 words from NOMBRE EN without the colour; colour is COLOR EN; use hyphens, no accents, no spaces. Example: womens-bimba-y-lola-double-face-coat-black.jpg",
  ],
];

const columnRow = (label) => page.locator("div.rounded-md").filter({ has: page.getByText(label, { exact: true }) }).first();

async function setInstructionInDialog(text) {
  await page.getByText(/Set custom instruction|Custom instruction set/).first().click();
  const box = page.locator("div[role=dialog] textarea").first();
  await box.waitFor({ timeout: 15_000 });
  await box.fill(text);
  await page.waitForTimeout(250);
  await page.getByRole("button", { name: "Save", exact: true }).click();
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
    await page.waitForTimeout(700);
  }
  await setColumnInstruction(name, instruction);
}

const labelsNow = async () => (await page.locator("label").allTextContents()).map((l) => l.trim().replace(/\s+/g, " "));
const onlyExisting = async (names) => {
  const labels = await labelsNow();
  return names.filter((n) => labels.some((l) => new RegExp(`^${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(l)));
};

try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await page.getByRole("checkbox", { name: "Select this page" }).first().waitFor({ timeout: 60_000 });
  await settle(page, 3000);

  console.log("[CFG] Source Finder");
  await openTool(page, "Source Finder");
  await setInstructionInDialog(TEXT.source);
  await chooseSources(page, await onlyExisting(["NOMBRE EN", "COLOR EN", "REFERENCIAS", "SKU", "EAN", "Vendor"]));
  await page.screenshot({ path: "out/qa/myholdal-cfg-source.png" });

  console.log("[CFG] Image Finder");
  await openTool(page, "Image Finder");
  await setInstructionInDialog(TEXT.image);
  await chooseSources(page, await onlyExisting(["NOMBRE EN", "COLOR EN", "REFERENCIAS", "SKU", "EAN", "Vendor", "Source URLs"]));
  await page.screenshot({ path: "out/qa/myholdal-cfg-image.png" });

  console.log("[CFG] Categorize");
  await openTool(page, "Categorize");
  await page.waitForTimeout(600);
  const storeCat = page.locator("label").filter({ hasText: "Use my store categories" }).locator('input[type="checkbox"]');
  if ((await storeCat.count()) && (await storeCat.isChecked())) {
    await storeCat.click();
    await page.waitForTimeout(400);
  }
  await setInstructionInDialog(TEXT.categorize);
  await chooseSources(page, await onlyExisting(["NOMBRE EN", "COLOR EN", "DESCRIPCIÓN EN", "COMPOSICIÓN EN", "Vendor", "Source URLs"]));
  await page.screenshot({ path: "out/qa/myholdal-cfg-categorize.png" });

  console.log("[CFG] Enrichment: custom columns");
  await openTool(page, "Enrichment");
  await page.waitForTimeout(600);
  for (const [name, instruction] of CUSTOM) await addCustomColumn(name, instruction);
  await chooseSources(
    page,
    await onlyExisting(["NOMBRE EN", "COLOR EN", "DESCRIPCIÓN EN", "MEDIDAS EN", "COMPOSICIÓN EN", "CUIDADOS EN", "MADE IN", "REFERENCIAS", "Vendor", "Source URLs", "Image URLs", "Categories"])
  );
  await page.screenshot({ path: "out/qa/myholdal-cfg-enrichment.png", fullPage: false });

  // Persist the enrichment setup as a named workspace preset.
  await page.getByRole("button", { name: "Save", exact: true }).first().click();
  const dlg = page.locator("div[role=dialog]");
  await dlg.waitFor({ timeout: 10_000 });
  await dlg.locator("input").first().fill("MYHOLDAL - BIMBA Y LOLA FW26");
  await dlg.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "out/qa/myholdal-cfg-preset.png" });
  const topButtons = (await page.locator("header button, button").allTextContents()).map((t) => t.trim().replace(/\s+/g, " ")).filter((t) => /save|unsaved|saved/i.test(t));
  console.log("[CFG] save-like buttons:", JSON.stringify(topButtons));
  console.log("MYHOLDAL_CI_CONFIGURED", sessionId);
} finally {
  await browser.close();
}
