// Off camera: the second demo workspace "Northline Apparel" (WooCommerce) and its Variable project
// "Northline SS27" from the Northline sheet (parent key: Handle). Each part runs once; ids are saved
// to capture/.auth/course-workspaces.json (northline, northlineProject).
// Usage: node capture/course/setup-northline.mjs
import { join } from "node:path";
import { BASE_URL, guard, loadWorkspaces, ROOT, saveWorkspaces, settle } from "./rec.mjs";
import { NORTHLINE, open, signedIn } from "./session.mjs";

const WS = { name: "Northline Apparel", description: "Organic cotton and linen basics for men and women." };
const FILE = join(ROOT, "capture", "files", "course", "Northline Apparel SS27.xlsx");

const { browser, page } = await signedIn();
if (process.argv.includes("--acme-variants")) {
  // The workspace limit is reached, so the Variable products demo is a second project inside Acme.
  try {
    if (loadWorkspaces().variantsProject) throw new Error("variantsProject already exists");
    await open(page, "acme-electronics", "/catalog-intelligence/new", 2000);
    await page.getByRole("button", { name: /Variable products/i }).click();
    await page.getByPlaceholder("e.g. Samsung Q3 Shipment").fill("Acme Variants");
    const supplier = page.locator("select").first();
    const acme = await supplier.locator("option").evaluateAll((os) => os.find((o) => /Acme Distribution/.test(o.textContent))?.value);
    if (acme) await supplier.selectOption(acme);
    else {
      await supplier.selectOption("__new__");
      await page.getByPlaceholder("Enter new supplier name").fill("Acme Distribution");
    }
    await page.locator('input[type="file"]').first().setInputFiles(join(ROOT, "capture", "files", "course", "Acme Variants.xlsx"));
    await page.getByText(/Preview \(first/i).waitFor({ timeout: 60_000 });
    await page.waitForTimeout(800);
    const keySelect = page.locator("select").filter({ has: page.locator("option", { hasText: /^Parent SKU$/ }) }).first();
    if (await keySelect.count()) await keySelect.selectOption({ label: "Parent SKU" });
    await page.screenshot({ path: join(ROOT, "qa", "course", "variants-new.png"), fullPage: true });
    await page.getByRole("button", { name: /Continue to Enrichment/i }).click();
    await page.waitForURL(/catalog-intelligence\/[0-9a-f-]{8,}/, { timeout: 120_000 });
    saveWorkspaces({ variantsProject: { id: page.url().split("/").pop(), name: "Acme Variants" } });
    console.log(`CREATED project ${page.url().split("/").pop()}`);
    await page.locator('[data-agent-id="sheet"]').waitFor({ timeout: 120_000 });
    await settle(page, 3000);
    await page.screenshot({ path: join(ROOT, "qa", "course", "variants-project.png") });
  } finally {
    await browser.close();
  }
  process.exit(0);
}
try {
  if (!loadWorkspaces().northline) {
    await page.goto(`${BASE_URL}/workspaces`, { waitUntil: "domcontentloaded" });
    await settle(page, 1500);
    await page.getByRole("button", { name: /New Workspace|Create Workspace/i }).first().click();
    const limit = page.getByText(/Workspace limit reached/i);
    await Promise.race([page.waitForURL(/\/workspaces\/new/, { timeout: 20_000 }), limit.waitFor({ timeout: 20_000 })]);
    if (await limit.isVisible().catch(() => false)) throw new Error("BLOCKED: workspace limit reached");
    await settle(page, 1000);
    await page.locator("#name").fill(WS.name);
    await page.waitForTimeout(500);
    await page.locator("#cms").click();
    await page.getByRole("menuitem", { name: /^WooCommerce/ }).click();
    await page.locator("#desc").fill(WS.description);
    await page.getByRole("button", { name: /^Create Workspace$/ }).click();
    const failed = page.getByText(/already exists|Failed to create workspace/i);
    await Promise.race([page.waitForURL(/\/w\/[^/]+/, { timeout: 60_000 }), failed.waitFor({ timeout: 60_000 })]);
    if (await failed.isVisible().catch(() => false)) throw new Error("Create Workspace failed (slug taken or server error)");
    const slug = new URL(page.url()).pathname.split("/")[2];
    saveWorkspaces({ northline: { name: WS.name, slug } });
    console.log(`CREATED workspace ${slug}`);
    await settle(page, 2000);
    await guard(page);
  }
  const slug = loadWorkspaces().northline.slug;
  if (slug !== NORTHLINE) console.log(`NOTE: slug is ${slug}, not ${NORTHLINE}`);

  if (!loadWorkspaces().northlineProject) {
    await open(page, slug, "/catalog-intelligence/new", 2000);
    await page.getByRole("button", { name: /Variable products/i }).click();
    await page.getByPlaceholder("e.g. Samsung Q3 Shipment").fill("Northline SS27");
    await page.locator("select").first().selectOption("__new__");
    await page.getByPlaceholder("Enter new supplier name").fill("Northline Studio");
    await page.locator('input[type="file"]').first().setInputFiles(FILE);
    await page.getByText(/Preview \(first/i).waitFor({ timeout: 60_000 });
    await page.waitForTimeout(800);
    const keySelect = page.locator("select").filter({ has: page.locator("option", { hasText: /^Handle$/ }) }).first();
    if (await keySelect.count()) await keySelect.selectOption({ label: "Handle" });
    await page.screenshot({ path: join(ROOT, "qa", "course", "northline-new.png"), fullPage: true });
    await page.getByRole("button", { name: /Continue to Enrichment/i }).click();
    await page.waitForURL(/catalog-intelligence\/[0-9a-f-]{8,}/, { timeout: 120_000 });
    saveWorkspaces({ northlineProject: { id: page.url().split("/").pop(), name: "Northline SS27" } });
    console.log(`CREATED project ${page.url().split("/").pop()}`);
    await page.locator('[data-agent-id="sheet"]').waitFor({ timeout: 120_000 });
    await settle(page, 3000);
    await page.screenshot({ path: join(ROOT, "qa", "course", "northline-project.png") });
  }
} finally {
  await browser.close();
}
