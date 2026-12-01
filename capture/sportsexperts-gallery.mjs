// Creates and runs the "sportsexperts" Products Gallery project in workspace abc:
//  - Rows 1-4: Scraping mode (4 images/product, prefer official sources)
//  - Rows 5-7: Generate mode, Standard quality (4 images, Lifestyle)
//  - Rows 8-10: Generate mode, Premium quality (4 images, Lifestyle)
// Usage: node capture/sportsexperts-gallery.mjs           (create + run all)
//        PROJECT=<id> PART=B node capture/sportsexperts-gallery.mjs   (resume on an existing project at part A|B|C|D)
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { FILES, goto, loadProject, openSession, saveProject, settle } from "./lib.mjs";

mkdirSync("out/qa", { recursive: true });
const SHEET = join(FILES, "SportsExperts.xlsx");
const PROJECT_NAME = "sportsexperts";
let projectId = process.env.PROJECT || "";
const START = process.env.PART || "A";
const order = ["A", "B", "C", "D"];
const doPart = (p) => order.indexOf(p) >= order.indexOf(START);

const SCRAPE_INSTRUCTION =
  "Prioritize the official brand product pages (wilson.com, salomon.com, nike.com / jordan, adidas.com) and authorized retailers. Select high-resolution studio packshots on a clean background first, followed by alternate angles (side, top, sole, back), detail close-ups of the technology, and on-athlete action shots. Exclude watermarks, marketplace screenshots, low-resolution thumbnails and other colorways or models.";

const GENERATE_INSTRUCTION =
  "Stage each Sports Experts product in its natural sporting environment with dynamic, energetic commercial photography: crisp daylight or stadium lighting, shallow depth of field, and realistic context (court, trail, pitch, pool, road, gym floor). Preserve 100% product fidelity: exact colorway, logos, proportions, materials, laces, strings and textures. Create 4 distinct gallery shots: (1) clean hero shot of the product, (2) 45-degree action angle in its sport setting, (3) macro close-up of the key technology or construction detail, and (4) styled lifestyle scene with complementary gear that shows how it is used.";

const { browser, page } = await openSession();
const aside = () => page.locator("aside").last();
const dialog = () => page.locator("div[role=dialog]").first();
const runButton = () => page.getByRole("button", { name: /^(Generate gallery|Generating)/ });
const stopButton = () => page.getByRole("button", { name: /^(Stop|Stopping…)$/ });

async function selectRows(list, total = 10) {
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
    saveProject({ sportsexpertsGallerySessionId: projectId });
    console.log("[GALLERY] Created project 'sportsexperts' id =", projectId);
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
      await page.screenshot({ path: `out/qa/sportsexperts-gallery-plan-${quality}.png` });
    }
    console.log("SPORTSEXPERTS_GALLERY_DONE", projectId);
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
    await selectRows([1, 2, 3, 4]);
    await waitGalleryRun("Scraping rows 1-4", 35);
    await page.screenshot({ path: "out/qa/sportsexperts-gallery-scrape-done.png" });
  }

  if (doPart("B")) {
    await setGenerate("Standard");
    await selectRows([5, 6, 7]);
    await waitGalleryRun("Generate Standard rows 5-7", 35);
    await page.screenshot({ path: "out/qa/sportsexperts-gallery-gen-standard.png" });
  }

  if (doPart("C")) {
    await setGenerate("Premium");
    await selectRows([8, 9, 10]);
    await waitGalleryRun("Generate Premium rows 8-10", 40);
    await page.screenshot({ path: "out/qa/sportsexperts-gallery-gen-premium.png" });
  }

  console.log("SPORTSEXPERTS_GALLERY_DONE", projectId);
} finally {
  await browser.close();
}
