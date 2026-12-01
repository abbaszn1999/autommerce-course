// Stage C5: Sheet Tools (a +35% markup with live preview, then a plain-English
// AI function) and the Export dialog.
import { goto, loadProject, openSession, recorder } from "./lib.mjs";
import { openTool, revealResults, selectAllRows } from "./workspace.mjs";

const { sessionId } = loadProject();
const rec = recorder("c5-tools-export");
const { browser, page } = await openSession();

try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await page.waitForTimeout(2000);
  const header = await selectAllRows(page);
  await openTool(page, "Sheet Tools");
  await rec.shot(page, "tools-open", { header });

  const column = page.locator("select").first();
  await column.selectOption("Cost Price");
  await page.waitForTimeout(500);
  await rec.shot(page, "column-picked", { column });

  const math = page.getByRole("button", { name: /Math/ }).first();
  if (!(await page.getByRole("button", { name: /Add %/ }).count())) await math.click();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: /Add %/ }).first().click();
  await page.waitForTimeout(400);
  const amount = page.getByPlaceholder("e.g. 10");
  await amount.fill("35");
  await page.waitForTimeout(600);
  const apply = page.getByRole("button", { name: /^Apply to \d+ Rows?/ });
  await rec.shot(page, "markup-preview", { math, amount, apply, preview: page.getByText("Before").first() });
  await apply.click();
  await page.waitForTimeout(1500);
  await rec.shot(page, "markup-applied", { apply });

  // Smart AI function in plain English.
  const ask = page.getByPlaceholder(/Describe what to do with/);
  await ask.scrollIntoViewIfNeeded();
  const command = "Create a URL handle from the Title tag: lowercase, words joined by dashes.";
  for (const n of [18, 40, command.length]) {
    await ask.fill(command.slice(0, n));
    await rec.shot(page, `ai-typing-${n}`, { ask });
  }
  await page.getByTitle("Send").click();
  await page.getByText(/Preview —/).waitFor({ timeout: 120_000 }).catch(() => undefined);
  await page.waitForTimeout(800);
  const runAi = page.getByRole("button", { name: /^Apply to \d+ rows?/ });
  await rec.shot(page, "ai-plan", { plan: page.getByText(/Preview —/).first(), runAi });
  if (await runAi.count()) {
    await runAi.click();
    await page.waitForTimeout(2500);
    await rec.shot(page, "ai-applied");
  }
  await revealResults(page, rec, "tools-results", 0);

  // Export.
  await openTool(page, "Enrichment");
  const exportButton = page.getByRole("button", { name: /^Export \(/ });
  await rec.shot(page, "export-button", { exportButton });
  await exportButton.click();
  await page.locator("[role=dialog]").first().waitFor({ timeout: 15_000 });
  await page.waitForTimeout(800);
  await rec.shot(page, "export-dialog", { dialog: page.locator("[role=dialog]").first() });
  await page.keyboard.press("Escape");
  console.log("STAGE_C5_DONE");
} finally {
  await browser.close();
}
