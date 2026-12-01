// Stage V2 (Lesson 02): Products Gallery, Scraping mode. A new project from the
// gallery worksheet, the scraping settings, one real run on five products, the
// results and the gallery viewer.
import { join } from "node:path";
import { FILES, goto, openSession, recorder, saveProject, settle } from "./lib.mjs";

const rec = recorder("v2-gallery");
const { browser, page } = await openSession();
const SHEET = join(FILES, "Acme Electronics Q4 - Gallery.xlsx");
const NAME = "Acme Electronics Q4 · Gallery";
const INSTRUCTION =
  "Prefer the brand's official product pages. White-background packshots first, then side, back and detail angles. No watermarks, no marketplace screenshots, no other colours.";

const type = async (locator, text, name, targets, steps = 3) => {
  for (let i = 1; i <= steps; i += 1) {
    await locator.fill(text.slice(0, Math.round((text.length * i) / steps)));
    await rec.shot(page, `${name}-${i}`, targets());
  }
};
const aside = () => page.locator("aside").last();
const section = (title) => aside().locator("section").filter({ has: page.getByText(title, { exact: true }) }).first();

try {
  await goto(page, "/products-gallery");
  const navItem = page.getByRole("link", { name: "Products Gallery" }).first();
  const newProject = page.getByRole("button", { name: /New project/ }).first();
  await rec.shot(page, "list", { navItem, newProject });

  await newProject.click();
  const dialog = page.locator("[role=dialog]").first();
  await dialog.waitFor();
  await page.waitForTimeout(700);
  const nameInput = page.locator("#project-name");
  const sheetZone = dialog.getByRole("button", { name: /Choose an Excel or CSV file/ });
  await rec.shot(page, "create-empty", { dialog, nameInput, sheetZone });
  await type(nameInput, NAME, "create-name", () => ({ dialog, nameInput }), 2);
  const chooser = page.waitForEvent("filechooser");
  await sheetZone.click();
  await (await chooser).setFiles(SHEET);
  await page.waitForTimeout(600);
  const create = dialog.getByRole("button", { name: "Create project" });
  await rec.shot(page, "create-ready", { dialog, sheetZone: dialog.getByRole("button", { name: /Gallery\.xlsx/ }), create });

  await create.click();
  await page.waitForURL(/[?&]project=/, { timeout: 90_000 });
  const projectId = new URL(page.url()).searchParams.get("project");
  saveProject({ gallerySessionId: projectId });
  console.log("GALLERY_PROJECT", projectId);
  await settle(page, 3500);
  await page.getByRole("button", { name: "Scraping" }).click();
  await page.waitForTimeout(500);

  const imageSelect = section("Original product image").locator("select");
  const current = await imageSelect.inputValue();
  if (current !== "Main Image") await imageSelect.selectOption("Main Image");
  await page.waitForTimeout(800);
  const modes = aside().locator("div.grid.grid-cols-2").first();
  const grid = page.locator("main table").first();
  await rec.shot(page, "project", { modes, imageSection: section("Original product image"), columns: section("Worksheet columns"), grid });
  await rec.shot(page, "image-column", { imageSection: section("Original product image"), imageSelect, columns: section("Worksheet columns") });

  const perProduct = page.getByLabel("New gallery images per product");
  await perProduct.selectOption("4");
  await page.waitForTimeout(400);
  const instruction = aside().locator("textarea").first();
  await instruction.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const find = aside().locator("section").filter({ has: page.getByText("Find product images", { exact: true }) }).first();
  await rec.shot(page, "scraping", { find, perProduct, instruction });
  await type(instruction, INSTRUCTION, "instruct", () => ({ find, instruction }));

  await aside().getByRole("button", { name: /Advanced settings/ }).click();
  await page.waitForTimeout(500);
  await page.getByLabel("Source preference").selectOption("prefer-official");
  await page.waitForTimeout(300);
  const advanced = aside().locator("div.rounded-md.border").filter({ has: page.getByText("Selection filters") }).first();
  await advanced.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await rec.shot(page, "advanced", { advanced, depth: page.getByLabel("Research depth"), source: page.getByLabel("Source preference") });

  // A real run on the first five products.
  for (let i = 1; i <= 5; i += 1) await page.getByLabel(`Select row ${i}`, { exact: true }).check();
  await page.waitForTimeout(500);
  const run = page.getByRole("button", { name: /^Generate gallery \(5\)$/ });
  await rec.shot(page, "ready", { run, rows: grid, check1: page.getByLabel("Select row 1", { exact: true }) });

  const started = Date.now();
  await run.click();
  await page.waitForTimeout(5000);
  let n = 0;
  const running = async () => (await page.getByRole("button", { name: /^(Stop|Stopping…)$/ }).count()) > 0;
  while (await running()) {
    if (Date.now() - started > 30 * 60_000) throw new Error("Scraping run did not finish in 30 minutes");
    await rec.shot(page, `progress-${String(++n).padStart(2, "0")}`, { grid });
    await page.waitForTimeout(10_000);
  }
  const seconds = Math.round((Date.now() - started) / 1000);
  rec.data("scrapingSeconds", seconds);
  console.log(`SCRAPING_DONE in ${seconds}s, ${n} progress shots`);
  await settle(page, 3000);

  const headers = await grid.locator("thead th").allTextContents();
  console.log("HEADERS", JSON.stringify(headers.map((h) => h.trim())));
  const galleryHeader = grid.locator("thead th").filter({ hasText: "Gallery Images" }).first();
  await rec.shot(page, "results", { grid, galleryHeader, first: page.getByLabel("Preview gallery image 1").first() });

  await page.getByLabel("Preview gallery image 1").first().click();
  const viewer = page.locator("[role=dialog]").first();
  await viewer.waitFor();
  await page.waitForTimeout(2200);
  const next = page.getByRole("button", { name: "Next image" });
  await rec.shot(page, "viewer-1", { viewer, next });
  for (let i = 2; i <= 3; i += 1) {
    await next.click();
    await page.waitForTimeout(1500);
    await rec.shot(page, `viewer-${i}`, { viewer, next });
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(600);
  console.log("STAGE_V2_DONE");
} finally {
  await browser.close();
}
