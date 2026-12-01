// Stage A2: the upload step with the whole Supplier File widget on screen,
// before and after the sheet is dropped. Read-only: it never clicks Continue,
// so no project is created.
import { join } from "node:path";
import { FILES, goto, openSession, recorder, settle } from "./lib.mjs";

const SHEET = join(FILES, "Acme Electronics Q4.xlsx");
const rec = recorder("a2-upload");
const { browser, page } = await openSession();

try {
  await goto(page, "/catalog-intelligence/new");
  await settle(page, 1500);
  await page.getByRole("button", { name: /Product enrichment/i }).click();
  await page.waitForTimeout(500);

  const label = page.getByText("Supplier File", { exact: true });
  const dropzone = page.locator("div.border-dashed").first();
  // Scroll so the whole widget sits in the middle of the screen, as a user would.
  await dropzone.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(700);
  const targets = () => ({
    label,
    dropzone,
    sessionName: page.getByPlaceholder("e.g. Samsung Q3 Shipment"),
    supplier: page.locator("select").first(),
    notes: page.getByPlaceholder("Add any notes about this project..."),
    stats: page.getByText("Rows", { exact: true }).locator("xpath=ancestor::div[contains(@class,'grid')][1]"),
    preview: page.getByText(/Preview \(first/).locator("xpath=.."),
  });
  await rec.shot(page, "upload-empty", targets());

  const chooser = page.waitForEvent("filechooser");
  await dropzone.click();
  await (await chooser).setFiles(SHEET);
  await page.getByText("Preview (first").waitFor({ timeout: 30_000 });
  await page.waitForTimeout(900);
  await rec.shot(page, "upload-done", targets());
  console.log("STAGE_A2_DONE");
} finally {
  await browser.close();
}
