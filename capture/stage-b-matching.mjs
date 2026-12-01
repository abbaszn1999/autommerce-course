// Stage B: Matching Rules → preview → confirm → Review Results (existing / new)
// → Continue to Enrichment Tool.
import { goto, loadProject, openSession, recorder, saveProject, settle } from "./lib.mjs";

const { sessionId } = loadProject();
if (!sessionId) throw new Error("Run stage A first.");
const rec = recorder("b-matching");
const { browser, page } = await openSession();

async function previewWith(supplierColumn, masterColumn) {
  const selects = page.locator("select");
  await selects.nth(0).selectOption(supplierColumn);
  await selects.nth(1).selectOption(masterColumn);
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: /Preview Match Results/i }).click();
  await page.getByText(/Match Quality Score/i).waitFor({ timeout: 60_000 });
  await page.waitForTimeout(800);
  return page.locator("body").innerText();
}

try {
  await goto(page, `/catalog-intelligence/${sessionId}/rules`);
  const targets = () => ({
    supplierColumn: page.locator("select").nth(0),
    masterColumn: page.locator("select").nth(1),
    preview: page.getByRole("button", { name: /Preview Match Results/i }),
    confirm: page.getByRole("button", { name: /Confirm & Review Results/i }),
  });
  await rec.shot(page, "rules", targets());

  await page.locator("select").nth(0).selectOption("Product Name");
  await page.waitForTimeout(300);
  await rec.shot(page, "supplier-column", targets());
  await page.locator("select").nth(1).selectOption("Title");
  await page.waitForTimeout(300);
  await rec.shot(page, "master-column", targets());

  let text = await previewWith("Product Name", "Title");
  let pair = ["Product Name", "Title"];
  if (!/2\s*(existing|matched)/i.test(text) && !/Existing[^0-9]*2/i.test(text)) {
    console.log("  Title match did not find both restocks; trying Model ↔ Handle");
    text = await previewWith("Model", "Handle");
    pair = ["Model", "Handle"];
  }
  rec.data("matchPair", pair);
  await rec.shot(page, "preview", { ...targets(), score: page.getByText(/Match Quality Score/i) });
  await page.getByText(/Match Quality Score/i).scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await rec.shot(page, "preview-scrolled", { score: page.getByText(/Match Quality Score/i), confirm: page.getByRole("button", { name: /Confirm & Review Results/i }) });

  await page.getByRole("button", { name: /Confirm & Review Results/i }).click();
  await page.waitForURL(/\/review/, { timeout: 120_000 });
  await settle(page, 2500);
  const tabs = () => ({
    existingTab: page.getByRole("button", { name: /^Existing \(/ }),
    newTab: page.getByRole("button", { name: /^New \(/ }),
    continue: page.getByRole("button", { name: /Continue to Enrichment Tool/i }),
  });
  await rec.shot(page, "review-existing", tabs());
  await page.getByRole("button", { name: /^New \(/ }).click();
  await page.waitForTimeout(700);
  await rec.shot(page, "review-new", tabs());
  const counts = await page.getByText(/existing, \d+ new/).first().innerText().catch(() => "");
  rec.data("reviewCounts", counts);

  await page.getByRole("button", { name: /Continue to Enrichment Tool/i }).click();
  await page.waitForURL(new RegExp(`/catalog-intelligence/${sessionId}$`), { timeout: 120_000 });
  await settle(page, 3500);
  saveProject({ matchPair: pair, reviewCounts: counts });
  await rec.shot(page, "workspace", {
    rail: page.getByRole("button", { name: "Enrichment", exact: true }),
    newTab: page.getByRole("button", { name: /^New \(/ }),
    existingTab: page.getByRole("button", { name: /^Existing \(/ }),
  });
  console.log(`STAGE_B_DONE pair=${pair.join("->")} counts="${counts}"`);
} finally {
  await browser.close();
}
