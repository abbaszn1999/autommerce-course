// Creates and runs the "hicart" Products Gallery project in workspace abc:
//  - Rows 1,2,4: Scraping mode (4 images/product, prefer official sources)
//  - Row 5: Generate mode, Standard quality (4 images, Lifestyle)
//  - Row 3: Generate mode, Premium quality (4 images, Lifestyle)
// Usage: node capture/hicart-gallery.mjs           (create + run all)
//        PROJECT=<id> PART=B node capture/hicart-gallery.mjs   (resume on an existing project at part A|B|C|D)
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { FILES, goto, openSession, settle } from "./lib.mjs";
import { loadProject, saveProject } from "./hicart-store.mjs";

mkdirSync("out/qa", { recursive: true });
const SHEET = join(FILES, "hicart", "Hicart.xlsx");
const PROJECT_NAME = "hicart";
let projectId = process.env.PROJECT || "";
const START = process.env.PART || "A";
const order = ["A", "B", "C", "D"];
const doPart = (p) => order.indexOf(p) >= order.indexOf(START);

const SCRAPE_INSTRUCTION =
  "Prioritize the official brand product pages (e.g. armaf, converse, moulinex, jbl, maybelline) and authorized retailers. Select high-resolution studio packshots on a clean white background first, followed by alternate angles (side, back, open, detail), texture or swatch close-ups, and in-use or lifestyle shots. Exclude watermarks, marketplace screenshots, low-resolution thumbnails and other colorways, sizes, shades or models.";

const GENERATE_INSTRUCTION =
  "Stage each Hicart product as a clean, bright e-commerce lifestyle campaign: soft natural daylight, light neutral surfaces, shallow depth of field, and in-use moments where natural (a bathroom shelf, a sneaker on a street, a kitchen counter, a desk, a vanity). Preserve 100% product fidelity: exact colorway, logos, packaging text, proportions, materials and textures. Create 4 distinct gallery shots: (1) clean hero placement, (2) 45-degree angle with soft reflections, (3) macro close-up of the key detail (nozzle or cap, sole and stitching, blender jar and control dial, ear cushion, tint bottle and label), and (4) styled lifestyle vignette with complementary props.";

const { browser, page } = await openSession();
const aside = () => page.locator("aside").last();
const dialog = () => page.locator("div[role=dialog]").first();
const runButton = () => page.getByRole("button", { name: /^(Generate gallery|Generating)/ });
const stopButton = () => page.getByRole("button", { name: /^(Stop|Stopping…)$/ });

async function selectRows(list, total = 5) {
  for (let i = 1; i <= total; i += 1) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if (await box.count()) {
      if (list.includes(i)) await box.check();
      else await box.uncheck();
    }
  }
  await page.waitForTimeout(800);
}

async function waitGalleryRun(label, maxMinutes) {
  console.log(`[GALLERY] Starting ${label}: ${(await runButton().textContent())?.trim()}`);
  const started = Date.now();
  await runButton().click();
  await stopButton().waitFor({ timeout: 90_000 }).catch(() => undefined);
  let tick = 0;
  while (await stopButton().count()) {
    if (Date.now() - started > maxMinutes * 60_000) throw new Error(`${label} timed out`);
    await page.waitForTimeout(10_000);
    tick += 1;
    if (tick % 3 === 0) console.log(`[GALLERY] ${label} running... ${Math.round((Date.now() - started) / 1000)}s`);
  }
  console.log(`[GALLERY] Finished ${label} in ${Math.round((Date.now() - started) / 1000)}s`);
  await settle(page, 3500);
}

async function setGenerate(quality) {
  await aside().getByRole("button", { name: "Generate", exact: true }).click();
  await page.waitForTimeout(800);
  const q = aside().getByRole("button", { name: quality, exact: true });
  await q.scrollIntoViewIfNeeded();
  await q.click();
  await page.waitForTimeout(400);
  await page.getByLabel("Gallery images").selectOption("4");
  await page.getByLabel("Style").selectOption("lifestyle");
  await page.waitForTimeout(400);
  const ta = aside().locator("textarea").first();
  await ta.scrollIntoViewIfNeeded();
  await ta.fill(GENERATE_INSTRUCTION);
  await page.waitForTimeout(500);
}

try {
  if (!projectId) {
    await goto(page, "/products-gallery");
    await page.getByRole("button", { name: /New project/ }).first().click();
    await dialog().waitFor();
    await page.waitForTimeout(700);
    await page.locator("#project-name").fill(PROJECT_NAME);
    const chooser = page.waitForEvent("filechooser");
    await dialog().getByRole("button", { name: /Choose an Excel or CSV file/ }).click();
    await (await chooser).setFiles(SHEET);
    await page.waitForTimeout(600);
    await dialog().getByRole("button", { name: "Create project" }).click();
    await page.waitForURL(/[?&]project=/, { timeout: 90_000 });
    projectId = new URL(page.url()).searchParams.get("project");
    saveProject({ hicartGallerySessionId: projectId });
    console.log("[GALLERY] Created project 'hicart' id =", projectId);
    await settle(page, 3500);
  } else {
    await goto(page, `/products-gallery?project=${projectId}`);
    await settle(page, 3500);
  }

  const imageSelect = aside().locator("select").first();
  await imageSelect.selectOption("Product Image URL");
  await page.waitForTimeout(800);

  if (process.env.PLAN) {
    // e.g. PLAN="1,2:Premium;3,4:Standard" re-runs Generate mode on specific rows
    for (const chunk of process.env.PLAN.split(";")) {
      const [rowsStr, quality] = chunk.split(":");
      await setGenerate(quality);
      await selectRows(rowsStr.split(",").map(Number));
      await waitGalleryRun(`Generate ${quality} rows ${rowsStr}`, 40);
      await page.screenshot({ path: `out/qa/hicart-gallery-plan-${quality}.png` });
    }
    console.log("HICART_GALLERY_DONE", projectId);
    process.exit(0);
  }

  if (doPart("A")) {
    await aside().getByRole("button", { name: "Scraping", exact: true }).click();
    await page.waitForTimeout(800);
    await page.getByLabel("New gallery images per product").selectOption("4");
    const ta = aside().locator("textarea").first();
    await ta.scrollIntoViewIfNeeded();
    await ta.fill(SCRAPE_INSTRUCTION);
    await page.waitForTimeout(400);
    if (!(await page.getByLabel("Research depth").count())) await aside().getByRole("button", { name: /Advanced settings/ }).click();
    await page.waitForTimeout(400);
    if (await page.getByLabel("Research depth").count()) await page.getByLabel("Research depth").selectOption("medium");
    if (await page.getByLabel("Source preference").count()) await page.getByLabel("Source preference").selectOption("prefer-official");
    await page.waitForTimeout(600);
    await selectRows([1, 2, 4]);
    await waitGalleryRun("Scraping rows 1,2,4", 35);
    await page.screenshot({ path: "out/qa/hicart-gallery-scrape-done.png" });
  }

  if (doPart("B")) {
    await setGenerate("Standard");
    await selectRows([5]);
    await waitGalleryRun("Generate Standard row 5", 35);
    await page.screenshot({ path: "out/qa/hicart-gallery-gen-standard.png" });
  }

  if (doPart("C")) {
    await setGenerate("Premium");
    await selectRows([3]);
    await waitGalleryRun("Generate Premium row 3", 40);
    await page.screenshot({ path: "out/qa/hicart-gallery-gen-premium.png" });
  }

  console.log("HICART_GALLERY_DONE", projectId);
} finally {
  await browser.close();
}



