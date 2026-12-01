// Creates the "myholdal-pilot" Catalog Intelligence project from Myholdal-Pilot.xlsx and sets product grouping by Handle.
// Does NOT run any tool. Saves the session id as myholdalCiSessionId.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { FILES, goto, openSession, saveProject, settle } from "./lib.mjs";

mkdirSync("out/qa", { recursive: true });
const SHEET = join(FILES, "Myholdal-Pilot.xlsx");
const PROJECT_NAME = "myholdal-pilot";
const SUPPLIER_NAME = "BIMBA Y LOLA (MYHOLDAL)";

const { browser, page } = await openSession();
try {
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
  const existingOpt = options.find((o) => /bimba|myholdal/i.test(o));
  if (existingOpt) await supplierSelect.selectOption({ label: existingOpt });
  else {
    await supplierSelect.selectOption("__new__");
    const supplierName = page.getByPlaceholder("Enter new supplier name");
    await supplierName.waitFor();
    await supplierName.fill(SUPPLIER_NAME);
  }
  await page
    .getByPlaceholder("Add any notes about this project...")
    .fill("MYHOLDAL pilot: BIMBA Y LOLA FW26 supplier sheet (Descriptions 5.xlsx), 98 size-variant rows = 42 products. Rows share a Handle per product; Shopify (Matrixify) columns are added to the supplier structure.");
  await page.waitForTimeout(400);
  await page.screenshot({ path: "out/qa/myholdal-ci-new.png" });

  const contBtn = page.getByRole("button", { name: /Continue to Matching Rules/i });
  await contBtn.scrollIntoViewIfNeeded();
  await contBtn.click();
  await page.waitForURL(/\/rules/, { timeout: 120_000 });
  await settle(page, 2500);
  const sessionId = page.url().split("/catalog-intelligence/")[1].split("/")[0];
  saveProject({ myholdalCiSessionId: sessionId });
  console.log("[CI] Created project", PROJECT_NAME, "sessionId =", sessionId);

  // Matching rules: these are all NEW products, so just match on the product name.
  const selects = page.locator("select");
  const count = await selects.count();
  console.log("[CI] selects on rules page:", count);
  for (let i = 0; i < count; i += 1) {
    const opts = await selects.nth(i).locator("option").allTextContents();
    console.log("  select", i, opts.slice(0, 6).join(" | "));
  }
  await page.screenshot({ path: "out/qa/myholdal-ci-rules-before.png", fullPage: true });
  console.log("MYHOLDAL_CI_CREATED", sessionId);
} finally {
  await browser.close();
}
