// Configures every Catalog Intelligence tool of the myholdal-pilot project (instructions, source columns, custom columns)
// WITHOUT running anything. Then reloads the project and reports what persisted.
import { mkdirSync } from "node:fs";
import { goto, loadProject, openSession, settle } from "./lib.mjs";
import { chooseSources, openTool, pickSource } from "./workspace.mjs";

mkdirSync("out/qa", { recursive: true });
const sessionId = loadProject().myholdalCiSessionId;
const { browser, page } = await openSession();

const BRAND = "BIMBA Y LOLA";
const TEXT = {
  source:
    "Find the exact product page for this BIMBA Y LOLA autumn-winter 2026 (FW26) item. Prefer the official bimbaylola.com product page first, then authorised BIMBA Y LOLA stockists and trusted fashion retailers. Match by product name, colour, and the reference code in REFERENCIAS / SKU (for example 262BR0406.10000) or the EAN. Exclude other seasons, other colours, marketplace listings and resale sites.",
  image:
    "Find high-resolution studio product images of this exact BIMBA Y LOLA item in this exact colour: front, back, side, detail close-ups and on-model shots. Prefer the official bimbaylola.com images and authorised retailers. Prefer a clean white or light background first. Exclude watermarks, other colours or models, low-resolution thumbnails and marketplace screenshots. IMPORTANT: do NOT return images hosted on elpalaciodehierro.com (they block hot-linking and will not display); instead use other retailers that carry BIMBA Y LOLA such as elcorteingles.es / elcorteingles.pt (dam.elcorteingles.es), zalando, md-fashion.ua, nuumi.pl, lfmall.co.kr, shopsy, spainshop, amazon fashion, farfetch, and the regional bimbaylola.com / bimbaylola.mx / bimbaylola.sg stores. Search by EAN, by the full reference (for example 262BAGU04.10070) and by the reference without the dot, in Spanish, Portuguese and English. Return direct image-file links only.",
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


const WORKSPACE_ID = "164c4c00-74b5-46fb-ae98-4265d6d40120";
const STEP = process.env.STEP; // source | image | lens | cat | enrich
const TEST = process.env.TEST === "1"; // run on ONE product only

async function pickRows() {
  if (process.env.REFS) {
    const header0 = page.getByRole("checkbox", { name: "Select this page" }).first();
    if (await header0.isChecked().catch(() => false)) await header0.click();
    for (const ref of process.env.REFS.split(",")) {
      const row = page.locator("div.flex.border-b").filter({ hasText: ref }).first();
      for (let k = 0; k < 25 && !(await row.count()); k++) { await page.mouse.move(800, 400); await page.mouse.wheel(0, 400); await page.waitForTimeout(250); }
      if (!(await row.count())) { for (let k = 0; k < 25 && !(await row.count()); k++) { await page.mouse.wheel(0, -400); await page.waitForTimeout(250); } }
      await row.scrollIntoViewIfNeeded();
      await row.locator("input[type=checkbox]").first().check();
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(500);
    return;
  }
  const header = page.getByRole("checkbox", { name: "Select this page" }).first();
  if (TEST) {
    if (await header.isChecked().catch(() => false)) await header.click();
    // select the first data row
    const boxes = page.getByRole("checkbox");
    await boxes.nth(1).click();
  } else if (!(await header.isChecked().catch(() => false))) await header.click();
  await page.waitForTimeout(600);
}

async function waitForIdleRun(label, maxMinutes) {
  const started = Date.now();
  let seenRun = false;
  while (Date.now() - started < maxMinutes * 60_000) {
    const status = await page.evaluate(async ({ ws, sid }) => {
      const res = await fetch("/api/catalog-intelligence/status?workspaceId=" + ws + "&sessionId=" + sid);
      const data = await res.json();
      const rows = data.project?.rows || [];
      const counts = {};
      for (const r of rows) counts[r.status] = (counts[r.status] || 0) + 1;
      return { run: data.run ? { status: data.run.status, completed: data.run.completed, total: data.run.total } : null, counts };
    }, { ws: WORKSPACE_ID, sid: sessionId });
    if (status.run) seenRun = true;
    console.log("[RUN] " + label + " (" + Math.round((Date.now() - started) / 1000) + "s): run=" + JSON.stringify(status.run) + " counts=" + JSON.stringify(status.counts));
    if (!status.run && (seenRun || Date.now() - started > 20_000)) return status;
    await page.waitForTimeout(8000);
  }
  throw new Error(label + " timed out");
}

async function runJob(re, label, maxMinutes) {
  const btn = page.getByRole("button", { name: re });
  await btn.scrollIntoViewIfNeeded();
  console.log("[RUN] Starting: " + (await btn.innerText()).trim());
  await btn.click();
  await page.waitForTimeout(4000);
  await waitForIdleRun(label, maxMinutes);
}

try {
  await goto(page, "/catalog-intelligence/" + sessionId);
  await page.getByRole("checkbox", { name: "Select this page" }).first().waitFor({ timeout: 60_000 });
  await settle(page, 3000);
  const nt = page.getByRole("button", { name: /^New \(/ });
  if (await nt.count()) await nt.click();
  await page.waitForTimeout(600);

  if (STEP === "source") {
    await openTool(page, "Source Finder");
    await setInstructionInDialog(TEXT.source);
    await chooseSources(page, await onlyExisting(["NOMBRE EN", "COLOR EN", "REFERENCIAS", "SKU", "EAN", "Vendor"]));
    await pickRows();
    await runJob(/^Find Source URLs for \d+ Rows?/, "Source URLs", 40);
  } else if (STEP === "image") {
    await openTool(page, "Image Finder");
    await setInstructionInDialog(TEXT.image);
    await chooseSources(page, await onlyExisting(["NOMBRE EN", "COLOR EN", "REFERENCIAS", "SKU", "EAN", "Vendor", "Source URLs"]));
    await pickRows();
    await runJob(/^Find Images for \d+ Rows?/, "Images", 45);
  } else if (STEP === "lens") {
    await openTool(page, "Lens Source Checker");
    await page.waitForTimeout(600);
    const lensSelect = page.locator('select[data-agent-id="ci.lens.picture-column"]');
    if (await lensSelect.count()) {
      const opts = await lensSelect.locator("option").allTextContents();
      const preferred = opts.find((o) => /^Image URLs$/i.test(o.trim()));
      if (preferred) await lensSelect.selectOption({ label: preferred });
    } else await pickSource(page, "Image URLs");
    await pickRows();
    await runJob(/^Find Lens Matches for \d+ Rows?/, "Lens", 30);
  } else if (STEP === "cat") {
    await openTool(page, "Categorize");
    await page.waitForTimeout(600);
    const storeCat = page.locator("label").filter({ hasText: "Use my store categories" }).locator('input[type="checkbox"]');
    if ((await storeCat.count()) && (await storeCat.isChecked())) { await storeCat.click(); await page.waitForTimeout(400); }
    await setInstructionInDialog(TEXT.categorize);
    await chooseSources(page, await onlyExisting(["NOMBRE EN", "COLOR EN", "DESCRIPCIÓN EN", "COMPOSICIÓN EN", "Vendor", "Source URLs"]));
    await pickRows();
    await runJob(/^Categorize \d+ Rows?/, "Categorize", 30);
  } else if (STEP === "enrich") {
    await openTool(page, "Enrichment");
    await page.waitForTimeout(600);
    for (const [name, instruction] of CUSTOM) await addCustomColumn(name, instruction);
    await chooseSources(page, await onlyExisting(["NOMBRE EN", "COLOR EN", "DESCRIPCIÓN EN", "MEDIDAS EN", "COMPOSICIÓN EN", "CUIDADOS EN", "MADE IN", "REFERENCIAS", "Vendor", "Source URLs", ...(process.env.NOIMG ? [] : ["Image URLs"]), "Categories"]));
    await pickRows();
    await runJob(/^Enrich \d+ Rows?/, "Enrichment", 60);
  } else throw new Error("set STEP");
  await page.screenshot({ path: "out/qa/myholdal-run-" + STEP + (TEST ? "-test" : "") + ".png" });
  console.log("MYHOLDAL_STEP_DONE", STEP, TEST ? "(test)" : "");
} finally {
  await browser.close();
}
