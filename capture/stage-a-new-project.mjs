// Stage A: Catalog Intelligence → New project → choose the mode → upload the
// supplier sheet → supplier + notes → Continue to Matching Rules.
import { join } from "node:path";
import { FILES, goto, openSession, recorder, saveProject, settle } from "./lib.mjs";

const SHEET = join(FILES, "Acme Electronics Q4.xlsx");
const rec = recorder("a-new-project");
const { browser, page } = await openSession();

try {
  await goto(page, "/catalog-intelligence");
  const newProject = page.locator("a, button").filter({ hasText: /^\s*New project\s*$/i }).first();
  await rec.shot(page, "projects", { newProject });

  await newProject.click();
  await page.waitForURL(/catalog-intelligence\/new/, { timeout: 30_000 });
  await settle(page, 1800);

  const productKind = page.getByRole("button", { name: /Product enrichment/i });
  const plpKind = page.getByRole("button", { name: /PLP enrichment/i });
  const dropzone = page.getByText("Drag & drop or click to browse");
  const targets = () => ({
    productKind,
    plpKind,
    sessionName: page.getByPlaceholder("e.g. Samsung Q3 Shipment"),
    supplier: page.locator("select").first(),
    notes: page.getByPlaceholder("Add any notes about this project..."),
    dropzone: page.locator("div.border-dashed").first(),
    continue: page.getByRole("button", { name: /Continue to/i }),
    stepper: page.locator("section").filter({ hasText: /Matching/ }).first(),
  });
  await rec.shot(page, "new-empty", targets());

  await plpKind.click();
  await page.waitForTimeout(500);
  await rec.shot(page, "new-plp", targets(), "PLP: categories file, straight to review");
  await productKind.click();
  await page.waitForTimeout(500);
  await rec.shot(page, "new-product", targets());

  const chooser = page.waitForEvent("filechooser");
  await dropzone.click();
  await (await chooser).setFiles(SHEET);
  await page.getByText("Preview (first").waitFor({ timeout: 30_000 });
  await page.waitForTimeout(900);
  await rec.shot(page, "uploaded", targets());

  await page.locator("select").first().selectOption("__new__");
  const supplierName = page.getByPlaceholder("Enter new supplier name");
  await supplierName.waitFor();
  const name = "Acme Electronics";
  for (let i = 1; i <= name.length; i += 1) {
    await supplierName.fill(name.slice(0, i));
    if (i % 2 === 0 || i === name.length) await rec.shot(page, `supplier-${String(i).padStart(2, "0")}`, { supplierName });
  }

  const notes = page.getByPlaceholder("Add any notes about this project...");
  await notes.fill("Q4 price list: 8 new items, 2 restocks.");
  await page.waitForTimeout(300);
  await rec.shot(page, "filled", targets());

  // Scroll so the preview and the Continue button are in view, as a user would.
  await page.getByRole("button", { name: /Continue to Matching Rules/i }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await rec.shot(page, "ready-to-continue", targets());

  await page.getByRole("button", { name: /Continue to Matching Rules/i }).click();
  await page.waitForURL(/\/rules/, { timeout: 120_000 });
  await settle(page, 2500);
  const sessionId = page.url().split("/catalog-intelligence/")[1].split("/")[0];
  saveProject({ sessionId, name: "Acme Electronics Q4" });

  const selects = page.locator("select");
  const options = [];
  for (let i = 0; i < (await selects.count()); i += 1) {
    options.push(await selects.nth(i).locator("option").allTextContents());
  }
  rec.data("rulesSelectOptions", options);
  await rec.shot(page, "rules-landing", {
    supplierColumn: selects.nth(0),
    masterColumn: selects.nth(1),
    preview: page.getByRole("button", { name: /Preview Match Results/i }),
    confirm: page.getByRole("button", { name: /Confirm & Review Results/i }),
  });
  console.log(`STAGE_A_DONE session=${sessionId}`);
  console.log(JSON.stringify(options.map((o) => o.slice(0, 40))));
} finally {
  await browser.close();
}
