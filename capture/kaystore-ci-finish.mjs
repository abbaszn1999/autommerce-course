// Finishes Categorize + Enrichment (7 columns including HTML table specs & HTML highlights) on the "kaystore" CI project (c6b7a699-8b2f-407a-a4f3-da6c68d344be)
// by polling /api/catalog-intelligence/status until the server job completes.
import { mkdirSync } from "node:fs";
import { goto, openSession, settle } from "./lib.mjs";
import { chooseSources, openTool, scrollGrid } from "./workspace.mjs";

mkdirSync("out/qa", { recursive: true });
const WORKSPACE_ID = "164c4c00-74b5-46fb-ae98-4265d6d40120";
const SESSION_ID = "c6b7a699-8b2f-407a-a4f3-da6c68d344be";

const { browser, page } = await openSession();

const columnRow = (label) =>
  page.locator("div.rounded-md").filter({ has: page.getByText(label, { exact: true }) }).first();

async function waitForIdleRun(label, maxMinutes = 35) {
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
        return {
          run: data.run ? { id: data.run.id, status: data.run.status, completed: data.run.completed, total: data.run.total } : null,
          counts,
        };
      },
      { ws: WORKSPACE_ID, sid: SESSION_ID }
    );
    if (status.run) seenRun = true;
    console.log(`[CI] ${label} (${Math.round((Date.now() - started) / 1000)}s): run=${JSON.stringify(status.run)} counts=${JSON.stringify(status.counts)}`);
    if (!status.run && (seenRun || Date.now() - started > 15_000)) {
      return status;
    }
    await page.waitForTimeout(8000);
  }
  throw new Error(`${label} timed out`);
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

try {
  await goto(page, `/catalog-intelligence/${SESSION_ID}`);
  await page.getByRole("checkbox", { name: "Select this page" }).first().waitFor({ timeout: 60_000 });
  await settle(page, 2500);

  // 1) Wait for any in-flight Categorize run to finish
  console.log("[CI] Waiting for in-flight Categorize run...");
  await waitForIdleRun("Categorize", 20);

  // Reload to hydrate Categories column
  await goto(page, `/catalog-intelligence/${SESSION_ID}`);
  await page.getByRole("checkbox", { name: "Select this page" }).first().waitFor({ timeout: 60_000 });
  await settle(page, 2500);

  // 2) Configure and run Enrichment (7 columns)
  console.log("[CI] Opening Enrichment...");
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
  ].filter((name) => availLabels.some((l) => new RegExp(`^${name}\\b`).test(l)));
  await chooseSources(page, desiredSources);

  const header = page.getByRole("checkbox", { name: "Select this page" }).first();
  if (!(await header.isChecked().catch(() => false))) await header.click();
  await page.waitForTimeout(600);

  const runEnrich = page.getByRole("button", { name: /^Enrich \d+ Rows?/ });
  console.log("[CI] Clicking:", await runEnrich.innerText());
  await runEnrich.click();
  await page.waitForTimeout(4000);

  await waitForIdleRun("Enrichment (7 columns)", 35);

  // Reload, unselect rows, and capture clean screenshots
  await goto(page, `/catalog-intelligence/${SESSION_ID}`);
  await page.getByRole("checkbox", { name: "Select this page" }).first().waitFor({ timeout: 60_000 });
  await settle(page, 2500);

  await scrollGrid(page, 1100);
  await page.waitForTimeout(800);
  await page.screenshot({ path: "out/qa/kaystore-ci-enriched-cols.png" });

  await scrollGrid(page, "end");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "out/qa/kaystore-ci-custom-cols.png" });

  const htmlBadge = page.locator("span", { hasText: /^HTML$/ }).first();
  if (await htmlBadge.count()) {
    await htmlBadge.click();
    await page.locator("div[role=dialog]").first().waitFor({ timeout: 15_000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: "out/qa/kaystore-ci-html-preview.png" });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
  }
  await scrollGrid(page, 0);
  console.log("KAYSTORE_CI_FINISH_DONE", SESSION_ID);
} finally {
  await browser.close();
}
