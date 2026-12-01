// Lesson 2, part B: inside the "Acme Electronics Q4" project. One stage per run, in order:
//   l2-tour, l2-enrich-setup, l2-enrich-run, l2-enrich-result, ...
// Usage: node capture/course/l2-b.mjs <stage> [<stage> ...]
// Paid runs print the header balance before and after (budget only; it is blurred on screen).
import { join } from "node:path";
import { record, settle, loadWorkspaces, ROOT } from "./rec.mjs";
import { ACME, headerCredits, open, signedIn } from "./session.mjs";

const PROJECT = loadWorkspaces().acmeProject?.id;
if (!PROJECT) throw new Error("No acmeProject in capture/.auth/course-workspaces.json");
const ROWS = [0, 1, 2, 3, 4];
const ROOT_FILES = { scene: join(ROOT, "capture", "files", "scene-desk.jpg") };

const { browser, page } = await signedIn();
const A = (id) => page.locator(`[data-agent-id="${id}"]`);
const rowCheck = (i) => A("sheet").locator('input[type="checkbox"]:not([aria-label="Select this page"])').nth(i);

async function openProject(ms = 2500) {
  await open(page, ACME, `/catalog-intelligence/${PROJECT}`, 1500);
  await A("sheet").waitFor({ timeout: 120_000 });
  await settle(page, ms);
}

async function tickRows(act, rows = ROWS) {
  for (const i of rows) await act.click(rowCheck(i), `row-${i + 1}`, { hold: 220 });
}

/** Clicks Run and waits for the run to finish; logs run-start / run-done and the credits it used. */
async function runAndWait(act, name = "run", timeout = 20 * 60_000) {
  const before = await headerCredits(page).catch(() => NaN);
  await act.click(A("run"), name);
  await A("stop-run").waitFor({ timeout: 60_000 });
  act.mark(`${name}-start`);
  await A("run").waitFor({ timeout });
  await settle(page, 1500);
  act.mark(`${name}-done`);
  await page.waitForTimeout(4000);
  const after = await headerCredits(page).catch(() => NaN);
  console.log(`CREDITS ${name}: used ${(before - after).toFixed(3)}`);
}

async function setInstruction(act, agentId, text, name) {
  await act.click(A(agentId), `${name}-open`);
  const box = page.locator('[data-agent-id="instruction-text"]');
  await box.waitFor();
  await act.spot(`${name}-dialog`, page.getByRole("dialog"));
  await act.wait(700);
  await box.press("Control+A");
  await act.type(box, text, { name, delay: 18 });
  await act.wait(500);
  await act.click(page.locator('[data-agent-id="instruction-save"]'), `${name}-save`);
  await act.wait(500);
}

/** Waits until the sheet header says Saved (the project autosaves a moment after each change). */
async function waitSaved() {
  await page.waitForTimeout(1500);
  await page.waitForFunction(() => {
    const t = document.body.innerText;
    return /\bSaved\b/.test(t) && !/\bSaving\b|\bUnsaved\b/.test(t);
  }, null, { timeout: 60_000 });
  await page.waitForTimeout(800);
}

/** Scrolls the sheet sideways (smoothly, by wheel) until the column `key` sits near the left of the sheet. */
async function showColumn(act, key, left = 560) {
  const head = page.locator(`[data-agent-col="${key}"]`);
  await head.waitFor({ timeout: 30_000 });
  const sheet = await act.box(A("sheet"));
  await page.mouse.move(sheet.x + sheet.w * 0.55, sheet.y + sheet.h * 0.5);
  act.mark(`show:${key}`);
  for (let i = 0; i < 40; i += 1) {
    const b = await act.box(head);
    const dx = b.x - left;
    if (Math.abs(dx) < 30) break;
    await page.mouse.wheel(Math.sign(dx) * Math.min(90, Math.abs(dx)), 0);
    await page.waitForTimeout(30);
  }
  await page.waitForTimeout(500);
  act.mark(`shown:${key}`);
  await act.spot(`col:${key}`, head);
}

/** The sheet cell under column `key` on row `i` (tagged so it can be clicked like any locator). */
async function cell(key, i) {
  const head = await page.locator(`[data-agent-col="${key}"]`).boundingBox();
  const row = await rowCheck(i).boundingBox();
  const tag = `c-${key.replace(/\W/g, "_")}-${i}`;
  await page.evaluate(
    ([x, y, tag]) => {
      const el = document.elementFromPoint(x, y);
      const target = el?.closest("td, [role='cell'], [role='gridcell']") ?? el;
      target?.setAttribute("data-cap", tag);
    },
    [head.x + head.width / 2, row.y + row.height / 2, tag],
  );
  return page.locator(`[data-cap="${tag}"]`);
}

/** Opens a mode from the switcher at the top. */
async function mode(act, id, name = id) {
  if (!(await A(`tool:${id}`).isVisible())) {
    await act.click(A("tool-group"), "modes-open");
    await A(`tool:${id}`).waitFor({ state: "visible", timeout: 10_000 });
  }
  await act.click(A(`tool:${id}`), `mode-${name}`);
  await settle(page, 900);
}

/** Opens or closes a column's settings, only clicking when needed. */
async function expand(act, id, open, name) {
  const btn = A(`col-expand:${id}`);
  if (((await btn.getAttribute("aria-expanded")) === "true") !== open) await act.click(btn, name);
}

const stages = {
  /** Off camera: undoes a partial l2-enrich-setup take (and waits until the project has saved). */
  async "reset-enrich"() {
    await openProject();
    const presets = await A("preset-select").locator("option").evaluateAll((os) => os.filter((o) => o.value && /Acme/i.test(o.textContent)).map((o) => o.value));
    for (const id of presets) {
      await A("preset-select").selectOption(id);
      await A("preset-apply-confirm").click({ timeout: 5000 }).catch(() => undefined);
      await page.waitForTimeout(800);
      await page.screenshot({ path: "qa/course/reset-1.png" });
      await page.getByTitle("Delete this saved setting").click();
      await page.waitForTimeout(800);
      await page.screenshot({ path: "qa/course/reset-2.png" });
      await page.getByRole("button", { name: /^Delete$/ }).last().click();
      await page.waitForTimeout(1200);
    }
    for (;;) {
      const remove = page.getByLabel("Remove Key selling points").first();
      if (!(await remove.count())) break;
      await remove.click();
      await page.waitForTimeout(400);
    }
    for (const id of ["titleTag", "marketingDescription", "faq", "productSpecifications"]) {
      const t = A(`col-toggle:${id}`);
      if (/^Disable/.test((await t.getAttribute("aria-label")) ?? "")) await t.click();
    }
    const clear = async (agentId) => {
      const ins = A(agentId);
      await ins.scrollIntoViewIfNeeded();
      await ins.click();
      const remove = page.getByRole("dialog").getByRole("button", { name: "Remove" });
      if (await remove.count()) await remove.click();
      else await page.getByRole("dialog").getByRole("button", { name: "Cancel" }).click();
      await page.waitForTimeout(400);
    };
    const exp = A("col-expand:productSpecifications");
    if ((await exp.getAttribute("aria-expanded")) !== "true") await exp.click();
    await clear("instruction:productSpecifications");
    await exp.click();
    if ((await A("section:settings").getAttribute("aria-expanded")) !== "true") await A("section:settings").click();
    await clear("instruction:global");
    await A("section:settings").click();
    const ids = await page.locator('[data-agent-id^="col-toggle:"]').evaluateAll((els) => els.map((e) => e.dataset.agentId));
    if (ids.indexOf("col-toggle:faq") < ids.indexOf("col-toggle:productSpecifications")) {
      await A("col-toggle:productSpecifications").locator("xpath=preceding-sibling::*[1]").dragTo(A("col-toggle:faq").locator("xpath=preceding-sibling::*[1]"));
    }
    await A("source-all").click();
    await waitSaved();
    await openProject();
    console.log("RESET:", (await page.locator('[data-agent-id^="col-toggle:"]').evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")))).join(", "));
    console.log("RESET presets:", (await A("preset-select").textContent()).trim());
  },

  async "l2-tour"() {
    await openProject();
    await record(page, "l2-tour", async (act) => {
      await act.wait(1200);
      await act.spot("sheet", A("sheet"));
      await act.move(A("sheet").getByText("ACM-1003", { exact: true }), "sheet");
      await act.wait(1500);
      await act.spot("modes", page.locator('[data-agent-id="tool:enrich"]').locator(".."));
      await act.move(A("tool:categories"), "modes");
      await act.wait(1500);
      await act.move(A("section:columns"), "panel");
      await act.wait(1000);
      const handle = page.getByLabel("Resize settings panel");
      await act.drag(handle, { dx: 90, dy: 0 }, "resize");
      await act.wait(500);
      await act.drag(handle, { dx: -90, dy: 0 }, "resize-back");
      await act.wait(500);
      await act.click(page.getByLabel("Hide settings panel"), "hide");
      await act.wait(1300);
      await act.click(A("sidebar-open"), "show");
      await act.wait(1200);
      await tickRows(act);
      await act.wait(400);
      await act.spot("count", page.getByText(/^\s*5 to enrich\s*$/));
      await act.move(page.getByText(/rows selected/).first(), "count");
      await act.wait(2500);
    });
  },

  async "l2-enrich-setup"() {
    await openProject();
    await record(page, "l2-enrich-setup", async (act) => {
      await act.wait(1000);
      await act.spot("columns", A("section:columns").locator("xpath=following-sibling::div[1]"));
      for (const id of ["titleTag", "marketingDescription", "productSpecifications", "faq"]) {
        await act.click(A(`col-toggle:${id}`), `on-${id}`, { hold: 450 });
      }
      await act.wait(600);
      const grip = (id) => A(`col-toggle:${id}`).locator("xpath=preceding-sibling::*[1]");
      await act.drag(grip("faq"), grip("productSpecifications"), "reorder");
      act.mark("enrich-2");
      await act.wait(800);
      await expand(act, "productSpecifications", true, "expand-specs");
      await act.wait(500);
      await setInstruction(
        act,
        "instruction:productSpecifications",
        "Write the specifications as an HTML table with two columns, Specification and Value. Only confirmed facts about this exact model, no marketing text.",
        "specs-instruction",
      );
      await expand(act, "productSpecifications", false, "collapse-specs");
      act.mark("enrich-3");
      await act.click(A("add-column"), "add-column");
      await act.type(A("add-column-name"), "Key selling points", { name: "column-name", delay: 60 });
      await act.click(A("add-column-confirm"), "add-column-confirm");
      await act.wait(700);
      await expand(act, "custom_key_selling_points", true, "expand-ksp");
      await setInstruction(
        act,
        "instruction:custom_key_selling_points",
        "Three to five short bullet points a shopper cares about. Lead each one with the benefit.",
        "ksp-instruction",
      );
      await expand(act, "custom_key_selling_points", false, "collapse-ksp");
      act.mark("enrich-4");
      await act.wait(400);
      await act.spot("sources", A("section:sources").locator("xpath=ancestor::div[2]"));
      await act.click(A("source-none"), "none");
      await act.wait(600);
      for (const col of ["SKU", "Product Name", "Brand", "Model"]) {
        await act.click(A(`source:${col}`), `src-${col}`, { hold: 300 });
      }
      act.mark("enrich-5");
      await act.wait(600);
      if ((await A("section:settings").getAttribute("aria-expanded")) !== "true") await act.click(A("section:settings"), "settings");
      await act.wait(500);
      await act.move(A("language"), "language");
      await act.wait(900);
      await setInstruction(act, "instruction:global", "Write in a clear, friendly voice for tech shoppers. Use metric units.", "global-instruction");
      await act.wait(500);
      await act.click(A("preset-save"), "preset-save");
      await A("preset-name").waitFor();
      await act.type(A("preset-name"), "Acme electronics", { name: "preset-name", delay: 60 });
      await act.click(A("preset-save-confirm"), "preset-save-confirm");
      await settle(page, 1200);
      act.mark("saved");
      await act.move(A("preset-select"), "preset");
      await act.wait(2200);
    });
    await waitSaved();
  },

  async "l2-enrich-run"() {
    await openProject();
    await record(page, "l2-enrich-run", async (act) => {
      await act.wait(800);
      await tickRows(act);
      await act.wait(500);
      await runAndWait(act, "enrich");
    });
  },

  async "l2-enrich-result"() {
    await openProject();
    await record(page, "l2-enrich-result", async (act) => {
      await act.wait(800);
      await showColumn(act, "enrich:titleTag", 470);
      await act.wait(1800);
      await showColumn(act, "enrich:productSpecifications", 520);
      await act.click(await cell("enrich:productSpecifications", 0), "specs-cell");
      await page.getByRole("dialog").waitFor();
      await act.wait(600);
      await act.spot("specs-dialog", page.getByRole("dialog"));
      await act.wait(3500);
      await act.press("Escape", "specs-close");
      await act.wait(600);
      await act.click(await cell("enrich:faq", 0), "faq-cell");
      await page.getByRole("dialog").waitFor();
      await act.wait(600);
      await act.spot("faq-dialog", page.getByRole("dialog"));
      await act.wait(3500);
      await act.press("Escape", "faq-close");
      await act.wait(600);
      await showColumn(act, "enrich:custom_key_selling_points", 700);
      await act.wait(2500);
    });
  },

  async "l2-categorize"() {
    await openProject();
    await record(page, "l2-categorize", async (act) => {
      await act.wait(800);
      await mode(act, "categories");
      await act.wait(800);
      const store = A("use-store-categories");
      await store.waitFor({ timeout: 30_000 });
      await act.spot("store", store.locator("xpath=ancestor::label[1]"));
      if (!(await store.isChecked())) await act.click(store, "store");
      else await act.move(store, "store");
      await act.wait(1800);
      await act.spot("format", page.getByText("Follows your store platform", { exact: false }).locator(".."));
      await act.move(page.getByText("Follows your store platform", { exact: false }), "format");
      await act.wait(1500);
      const max = A("max-categories");
      await act.move(max, "max");
      await max.fill("2");
      act.mark("max-set");
      await act.wait(1000);
      await setInstruction(act, "instruction:categories", "Pick the most specific collection first, then its broader one.", "cat-instruction");
      act.mark("categorize-2");
      await act.spot("sources", A("section:sources").locator("xpath=ancestor::div[2]"));
      await act.move(A("section:sources"), "sources");
      await act.wait(1200);
      await tickRows(act);
      await act.wait(400);
      await runAndWait(act, "categorize");
      await showColumn(act, "enrich:categories", 640).catch(async () => {
        const key = await page.locator('[data-agent-col^="enrich:"]').last().getAttribute("data-agent-col");
        await showColumn(act, key, 640);
      });
      await act.wait(3000);
    });
  },

  async "l2-sources"() {
    await openProject();
    await record(page, "l2-sources", async (act) => {
      await act.wait(800);
      await mode(act, "sources");
      await act.wait(800);
      await setInstruction(
        act,
        "instruction:sourceUrls",
        "Search by the model number first, then by brand and product name. Prefer the brand's own website and large electronics retailers.",
        "src-instruction",
      );
      await act.select(A("source-market"), { label: "United States" }, "market");
      await act.wait(1200);
      await tickRows(act);
      await act.wait(400);
      await runAndWait(act, "sources");
      const key = await page.locator('[data-agent-col^="enrich:"]').evaluateAll((els) => els.map((e) => e.dataset.agentCol).find((k) => /source/i.test(k)));
      await showColumn(act, key, 640);
      await act.wait(3000);
    });
  },

  async "l2-images"() {
    await openProject();
    await record(page, "l2-images", async (act) => {
      await act.wait(800);
      await mode(act, "images");
      await act.wait(800);
      await setInstruction(act, "instruction:imageUrls", "White background, front view first.", "img-instruction");
      await act.click(page.getByRole("button", { name: /Set website rules|Website rules set/ }), "rules");
      const dlg = page.getByRole("dialog");
      await dlg.waitFor();
      await act.spot("rules-dialog", dlg);
      const never = dlg.locator("textarea").nth(1);
      await act.click(never, "never");
      await act.type(never, "pinterest.com\naliexpress.com", { name: "never", delay: 50 });
      await act.click(dlg.getByRole("button", { name: "Save" }), "rules-save");
      await act.wait(800);
      await tickRows(act);
      await act.wait(400);
      await runAndWait(act, "images");
      const key = await page.locator('[data-agent-col^="enrich:"]').evaluateAll((els) => els.map((e) => e.dataset.agentCol).find((k) => /image/i.test(k)));
      await showColumn(act, key, 640);
      await act.wait(3500);
    });
  },

  async "l2-lens"() {
    await openProject();
    await record(page, "l2-lens", async (act) => {
      await act.wait(800);
      await mode(act, "lens");
      await act.wait(800);
      await act.move(A("lens-image-column"), "picture");
      await act.wait(1200);
      await act.move(A("lens-matches"), "matches");
      await act.wait(900);
      await act.select(A("lens-market"), { label: "United States" }, "market");
      await act.move(A("lens-product-pages"), "product-pages");
      await act.wait(900);
      await act.select(A("lens-pages"), "5", "pages");
      await act.wait(900);
      await tickRows(act);
      await act.wait(400);
      await runAndWait(act, "lens");
      const key = await page.locator('[data-agent-col^="enrich:"]').evaluateAll((els) => els.map((e) => e.dataset.agentCol).find((k) => /lens/i.test(k)));
      await showColumn(act, key, 640);
      await act.wait(3500);
    });
  },

  async "l2-protip"() {
    await openProject();
    await record(page, "l2-protip", async (act) => {
      await act.wait(800);
      await mode(act, "enrich");
      await act.wait(500);
      await tickRows(act, [0]);
      if ((await A("section:columns").getAttribute("aria-expanded")) === "true") await act.click(A("section:columns"), "fold-columns");
      await act.wait(600);
      const ai = page.locator('[data-agent-id^="source:"]').filter({ hasText: /Source URLs|Lens founds|Image/i });
      await act.spot("ai-sources", ai.first().locator("xpath=.."));
      for (let i = 0; i < (await ai.count()); i += 1) {
        const el = ai.nth(i);
        const on = await el.evaluate((n) => /bg-purple-50/.test(n.className));
        if (!on) await act.click(el, `ai-src-${i}`, { hold: 400 });
        else await act.move(el, `ai-src-${i}`);
      }
      await act.wait(2500);
    });
    await waitSaved();
  },

  async "l2-gallery-setup"() {
    await openProject();
    await record(page, "l2-gallery-setup", async (act) => {
      await act.wait(800);
      await mode(act, "gallery", "gallery");
      const panel = A("gallery-panel");
      await panel.waitFor();
      await act.wait(600);
      await act.click(panel.getByRole("button", { name: /Scraping/ }), "scraping");
      await act.wait(700);
      const orig = panel.locator('select[aria-label="Original product image column"]');
      const imageCol = await orig.locator("option").evaluateAll((os) => os.find((o) => /Image URLs/i.test(o.textContent))?.value);
      await act.select(orig, imageCol, "original");
      await act.wait(700);
      const count = panel.locator("select").nth(1);
      await act.select(count, "4", "count");
      await act.wait(500);
      const sIns = panel.locator('textarea[aria-label="Scraping instructions"]');
      await act.click(sIns, "scrape-instructions");
      await sIns.press("Control+A");
      await act.type(sIns, "Prefer the brand's own pages. Side, back and detail angles.", { name: "scrape-instructions", delay: 22 });
      await act.wait(500);
      await act.click(panel.getByRole("button", { name: /Advanced settings/ }), "advanced");
      await act.wait(500);
      await act.spot("advanced", panel.getByText("Selection filters").locator(".."));
      await act.wait(2500);
      await act.click(panel.getByRole("button", { name: /Advanced settings/ }), "advanced-close");
      act.mark("generate");
      await panel.evaluate((el) => el.closest(".overflow-y-auto")?.scrollTo({ top: 0, behavior: "smooth" }));
      await act.wait(600);
      await act.click(panel.getByRole("button", { name: /Generate/ }).first(), "generate");
      await act.wait(800);
      await act.click(panel.getByRole("button", { name: /^Standard$/ }), "standard");
      await act.move(panel.getByRole("button", { name: /^Premium$/ }), "premium");
      await act.wait(700);
      const gen = panel.locator("select");
      const n = await gen.count();
      for (let i = 0; i < n; i += 1) {
        const opts = await gen.nth(i).locator("option").evaluateAll((os) => os.map((o) => o.value));
        if (opts.includes("8") && opts.includes("1") && !opts.includes("10")) await act.select(gen.nth(i), "2", "gallery-count");
        if (opts.includes("1:1")) await act.select(gen.nth(i), "1:1", "aspect");
        if (opts.includes("studio")) await act.select(gen.nth(i), "lifestyle", "style");
      }
      await act.wait(500);
      const gIns = panel.locator('textarea[aria-label="Generation instructions"]');
      await act.click(gIns, "gen-instructions");
      await gIns.press("Control+A");
      await act.type(gIns, "The product on a modern wooden desk in soft daylight. Keep the product exactly as it is.", { name: "gen-instructions", delay: 20 });
      await act.wait(500);
      const scene = panel.getByRole("button", { name: /Upload a scene or model image|Scene or model reference/ });
      await act.upload(scene, ROOT_FILES.scene, "scene");
      await act.wait(3000);
      await act.move(panel.getByLabel("Toggle branding"), "branding");
      await act.spot("branding", panel.getByText("Branding").first().locator("xpath=ancestor::div[contains(@class,'rounded-md')][1]"));
      await act.wait(2500);
    });
    await waitSaved();
  },

  async "l2-gallery-run"() {
    await openProject();
    await record(page, "l2-gallery-run", async (act) => {
      await act.wait(800);
      await mode(act, "gallery", "gallery");
      await act.wait(600);
      await tickRows(act, [0, 1, 2]);
      await act.wait(400);
      await runAndWait(act, "gallery");
      const key = await page.locator('[data-agent-col^="enrich:"]').evaluateAll((els) => els.map((e) => e.dataset.agentCol).find((k) => /gallery/i.test(k)));
      await showColumn(act, key, 700);
      await act.wait(1200);
      await act.click(await cell(key, 0), "gallery-cell");
      await act.wait(1200);
      await act.spot("gallery-dialog", page.getByRole("dialog"));
      await act.wait(3500);
      await act.press("Escape", "gallery-close");
      await act.wait(800);
    });
  },

  async "l2-visualizer"() {
    await openProject();
    await record(page, "l2-visualizer", async (act) => {
      await act.wait(800);
      await mode(act, "visualizer", "visualizer");
      const panel = A("visualizer-panel");
      await panel.waitFor();
      await act.wait(700);
      const col = panel.locator('select[aria-label="Product image column"]');
      const imageCol = await col.locator("option").evaluateAll((os) => os.find((o) => /Image URLs/i.test(o.textContent))?.value);
      await act.select(col, imageCol, "image-column");
      await act.wait(600);
      await act.click(panel.getByRole("button", { name: /^Standard$/ }), "standard");
      await act.wait(500);
      const ins = panel.locator('textarea[aria-label="Custom instructions"]');
      await act.click(ins, "instructions");
      await ins.press("Control+A");
      await act.type(ins, "Friendly, confident tone for commuters and travellers. Lifestyle scenes in a city.", { name: "instructions", delay: 20 });
      await act.wait(500);
      await act.move(panel.getByLabel("Toggle branding"), "branding");
      await act.wait(1500);
      await tickRows(act, [0]);
      await act.wait(400);
      await runAndWait(act, "visualizer");
      const key = await page.locator('[data-agent-col^="enrich:"]').evaluateAll((els) => els.map((e) => e.dataset.agentCol).find((k) => /visual/i.test(k)));
      await showColumn(act, key, 700);
      await act.wait(1200);
      await act.click(await cell(key, 0), "visual-cell");
      await act.wait(1500);
      await act.spot("visual-dialog", page.getByRole("dialog"));
      await act.wait(2000);
      await act.scroll(500, { x: 800, y: 500 }, "visual-scroll");
      await act.wait(2000);
      await act.scroll(700, { x: 800, y: 500 }, "visual-scroll-2");
      await act.wait(2500);
      await act.press("Escape", "visual-close");
      await act.wait(800);
    });
  },

  async "l2-agent"() {
    await openProject();
    const pane = page.getByRole("complementary", { name: "Catalog Intelligence agent" });
    /** Waits until the chat has stopped changing for `quiet` ms (the agent finished its turn). */
    const idle = async (quiet = 7000, timeout = 15 * 60_000) => {
      const t0 = Date.now();
      let last = "";
      let since = Date.now();
      while (Date.now() - t0 < timeout) {
        const text = await pane.innerText().catch(() => "");
        const busy =
          (await pane.getByRole("button", { name: /^Stop/ }).count()) +
          (await page.getByLabel("Agent is working").count()) +
          (await A("stop-run").count());
        if (text !== last || busy) {
          last = text;
          since = Date.now();
        } else if (Date.now() - since > quiet) return;
        await page.waitForTimeout(1000);
      }
      throw new Error("agent never went idle");
    };
    // Off camera: close earlier chat tabs so the take starts on an empty chat, then fold the pane.
    if (await page.getByLabel("Open Agent Mode").isVisible()) await page.getByLabel("Open Agent Mode").click();
    await page.waitForTimeout(2000);
    for (let i = 0; i < 6; i += 1) {
      const text = await pane.innerText().catch(() => "");
      if (/What should we do with/.test(text)) break;
      const close = pane.getByRole("button", { name: "Close tab" }).first();
      if (await close.count()) await close.click();
      else await pane.getByRole("button", { name: "New chat" }).last().click();
      await page.waitForTimeout(1500);
    }
    if (!/What should we do with/.test(await pane.innerText().catch(() => ""))) throw new Error("could not get an empty chat");
    await pane.getByRole("button", { name: "Close Agent Mode" }).click();
    await page.waitForTimeout(1500);
    await record(page, "l2-agent", async (act) => {
      await act.wait(800);
      await mode(act, "enrich");
      await act.wait(600);
      await act.click(page.getByLabel("Open Agent Mode"), "open");
      await act.wait(1500);
      act.mark("opened");
      await act.spot("pane", pane);
      await act.wait(2000);
      const box = pane.getByPlaceholder(/Tell the agent what to do/);
      await act.click(box, "composer");
      await act.type(
        box,
        "Finish the last three products like the first five: title, description, FAQ, specifications and key selling points. Tell me the cost first.",
        { name: "request", delay: 28 },
      );
      await act.click(pane.getByRole("button", { name: "Send" }), "send");
      act.mark("sent");
      await idle();
      act.mark("plan");
      await page.screenshot({ path: "qa/course/agent-plan.png" });
      await act.wait(1500);
      await act.click(box, "composer-2");
      await act.type(box, "Full, go ahead.", { name: "go-ahead", delay: 45 });
      await act.press("Enter", "send-2");
      act.mark("approved");
      await page.getByText(/Agent is working/i).first().waitFor({ timeout: 180_000 }).catch(() => undefined);
      act.mark("working");
      await act.wait(4000);
      const take = page.getByRole("button", { name: /Take Control/i });
      if (await take.count()) {
        await act.spot("take", take.first());
        await act.move(take.first(), "take-hover");
        await act.wait(2500);
        await act.move(A("sheet").getByText("ACM-1007", { exact: true }), "away");
      }
      await idle(10_000, 25 * 60_000);
      act.mark("done");
      await page.screenshot({ path: "qa/course/agent-done.png" });
      await act.wait(1500);
      await showColumn(act, "enrich:titleTag", 470);
      await act.wait(3000);
    });
  },

  async "l2-export"() {
    await openProject();
    await record(page, "l2-export", async (act) => {
      await act.wait(800);
      await act.click(A("export"), "export");
      const dlg = page.getByRole("dialog");
      await dlg.waitFor();
      await act.spot("rows", dlg);
      await act.wait(1500);
      const next = dlg.getByRole("button", { name: /^Next$/ });
      for (let i = 0; i < 3 && (await next.count()); i += 1) {
        const desc = (await dlg.textContent()) ?? "";
        if (/Where will you upload/.test(desc)) {
          await act.spot("platform", dlg);
          await act.click(dlg.getByRole("button", { name: /As is/ }), "as-is");
        } else if (/Choose the file format/.test(desc)) {
          await act.spot("formats", dlg);
          await act.click(dlg.getByRole("button", { name: /Excel/ }), "excel");
        }
        await act.wait(1200);
        await act.click(next, `next-${i}`);
        await act.wait(900);
      }
      await act.spot("columns", dlg);
      await act.click(dlg.getByRole("button", { name: /Choose/ }), "choose");
      await act.wait(1800);
      const download = page.waitForEvent("download", { timeout: 120_000 });
      await act.click(dlg.getByRole("button", { name: /^Export \d+ rows/ }), "do-export");
      await download.catch(() => undefined);
      await dlg.getByText("Export ready").waitFor({ timeout: 120_000 });
      act.mark("ready");
      await act.wait(2500);
      await act.click(dlg.getByRole("button", { name: "Done" }), "done");
      await act.wait(800);
    });
  },
};

try {
  for (const name of process.argv.slice(2)) {
    if (!stages[name]) throw new Error(`Unknown stage ${name}`);
    await stages[name]();
  }
} finally {
  await browser.close();
}
