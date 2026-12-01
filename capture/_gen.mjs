import { readFileSync, writeFileSync } from "node:fs";
const src = readFileSync("capture/myholdal-ci-configure.mjs", "utf8");
const head = src.slice(0, src.search(/try \{\r?\n\s+await goto\(page/));
const body = String.raw`
const WORKSPACE_ID = "164c4c00-74b5-46fb-ae98-4265d6d40120";
const STEP = process.env.STEP; // source | image | lens | cat | enrich
const TEST = process.env.TEST === "1"; // run on ONE product only

async function pickRows() {
  const header = page.getByRole("checkbox", { name: "Select this page" }).first();
  if (TEST) {
    if (await header.isChecked().catch(() => false)) await header.click();
    // select the first data row
    const boxes = page.getByRole("checkbox");
    await boxes.nth(1).click();
  } else if (!(await header.isChecked().catch(() => false))) await header.click();
  await page.waitForTimeout(600);
}

async function waitForIdleRun(label, maxMinutes) {
  const started = Date.now();
  let seenRun = false;
  while (Date.now() - started < maxMinutes * 60_000) {
    const status = await page.evaluate(async ({ ws, sid }) => {
      const res = await fetch("/api/catalog-intelligence/status?workspaceId=" + ws + "&sessionId=" + sid);
      const data = await res.json();
      const rows = data.project?.rows || [];
      const counts = {};
      for (const r of rows) counts[r.status] = (counts[r.status] || 0) + 1;
      return { run: data.run ? { status: data.run.status, completed: data.run.completed, total: data.run.total } : null, counts };
    }, { ws: WORKSPACE_ID, sid: sessionId });
    if (status.run) seenRun = true;
    console.log("[RUN] " + label + " (" + Math.round((Date.now() - started) / 1000) + "s): run=" + JSON.stringify(status.run) + " counts=" + JSON.stringify(status.counts));
    if (!status.run && (seenRun || Date.now() - started > 20_000)) return status;
    await page.waitForTimeout(8000);
  }
  throw new Error(label + " timed out");
}

async function runJob(re, label, maxMinutes) {
  const btn = page.getByRole("button", { name: re });
  await btn.scrollIntoViewIfNeeded();
  console.log("[RUN] Starting: " + (await btn.innerText()).trim());
  await btn.click();
  await page.waitForTimeout(4000);
  await waitForIdleRun(label, maxMinutes);
}

try {
  await goto(page, "/catalog-intelligence/" + sessionId);
  await page.getByRole("checkbox", { name: "Select this page" }).first().waitFor({ timeout: 60_000 });
  await settle(page, 3000);
  const nt = page.getByRole("button", { name: /^New \(/ });
  if (await nt.count()) await nt.click();
  await page.waitForTimeout(600);

  if (STEP === "source") {
    await openTool(page, "Source Finder");
    await setInstructionInDialog(TEXT.source);
    await chooseSources(page, await onlyExisting(["NOMBRE EN", "COLOR EN", "REFERENCIAS", "SKU", "EAN", "Vendor"]));
    await pickRows();
    await runJob(/^Find Source URLs for \d+ Rows?/, "Source URLs", 40);
  } else if (STEP === "image") {
    await openTool(page, "Image Finder");
    await setInstructionInDialog(TEXT.image);
    await chooseSources(page, await onlyExisting(["NOMBRE EN", "COLOR EN", "REFERENCIAS", "SKU", "EAN", "Vendor", "Source URLs"]));
    await pickRows();
    await runJob(/^Find Images for \d+ Rows?/, "Images", 45);
  } else if (STEP === "lens") {
    await openTool(page, "Lens Source Checker");
    await page.waitForTimeout(600);
    const lensSelect = page.locator('select[data-agent-id="ci.lens.picture-column"]');
    if (await lensSelect.count()) {
      const opts = await lensSelect.locator("option").allTextContents();
      const preferred = opts.find((o) => /^Image URLs$/i.test(o.trim()));
      if (preferred) await lensSelect.selectOption({ label: preferred });
    } else await pickSource(page, "Image URLs");
    await pickRows();
    await runJob(/^Find Lens Matches for \d+ Rows?/, "Lens", 30);
  } else if (STEP === "cat") {
    await openTool(page, "Categorize");
    await page.waitForTimeout(600);
    const storeCat = page.locator("label").filter({ hasText: "Use my store categories" }).locator('input[type="checkbox"]');
    if ((await storeCat.count()) && (await storeCat.isChecked())) { await storeCat.click(); await page.waitForTimeout(400); }
    await setInstructionInDialog(TEXT.categorize);
    await chooseSources(page, await onlyExisting(["NOMBRE EN", "COLOR EN", "DESCRIPCIÓN EN", "COMPOSICIÓN EN", "Vendor", "Source URLs"]));
    await pickRows();
    await runJob(/^Categorize \d+ Rows?/, "Categorize", 30);
  } else if (STEP === "enrich") {
    await openTool(page, "Enrichment");
    await page.waitForTimeout(600);
    for (const [name, instruction] of CUSTOM) await addCustomColumn(name, instruction);
    await chooseSources(page, await onlyExisting(["NOMBRE EN", "COLOR EN", "DESCRIPCIÓN EN", "MEDIDAS EN", "COMPOSICIÓN EN", "CUIDADOS EN", "MADE IN", "REFERENCIAS", "Vendor", "Source URLs", "Image URLs", "Categories"]));
    await pickRows();
    await runJob(/^Enrich \d+ Rows?/, "Enrichment", 60);
  } else throw new Error("set STEP");
  await page.screenshot({ path: "out/qa/myholdal-run-" + STEP + (TEST ? "-test" : "") + ".png" });
  console.log("MYHOLDAL_STEP_DONE", STEP, TEST ? "(test)" : "");
} finally {
  await browser.close();
}
`;
writeFileSync("capture/myholdal-ci-run.mjs", head.replace('import { chooseSources, openTool }', 'import { chooseSources, openTool, pickSource }') + body);

