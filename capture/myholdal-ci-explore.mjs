// Confirms matching, opens the Enrichment workspace and dumps the settings panel of each tool (no runs).
import { goto, loadProject, openSession, settle } from "./lib.mjs";
import { openTool } from "./workspace.mjs";

const sessionId = loadProject().myholdalCiSessionId;
const { browser, page } = await openSession();
try {
  await goto(page, `/catalog-intelligence/${sessionId}/rules`);
  await settle(page, 2500);
  await page.getByRole("button", { name: /Preview Match Results/i }).click();
  await page.getByText(/Match Quality Score/i).waitFor({ timeout: 60_000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: "out/qa/myholdal-ci-match-preview.png", fullPage: true });
  await page.getByRole("button", { name: /Confirm & Review Results/i }).click();
  await page.waitForURL(/\/review/, { timeout: 120_000 });
  await settle(page, 2500);
  await page.screenshot({ path: "out/qa/myholdal-ci-review.png", fullPage: true });
  await page.getByRole("button", { name: /Continue to Enrichment Tool/i }).click();
  await page.waitForURL(new RegExp(`/catalog-intelligence/${sessionId}$`), { timeout: 120_000 });
  await settle(page, 3500);
  const newTab = page.getByRole("button", { name: /^New \(/ });
  if (await newTab.count()) await newTab.click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: "out/qa/myholdal-ci-workspace.png" });

  const rail = await page.locator("button").allTextContents();
  console.log("RAIL/BUTTONS:", rail.map((t) => t.trim().replace(/\s+/g, " ")).filter(Boolean).slice(0, 60).join(" | "));
  for (const tool of ["Source Finder", "Image Finder", "Lens Source Checker", "Categorize", "Enrichment"]) {
    if (!(await page.getByRole("button", { name: tool, exact: true }).count())) {
      console.log("no tool", tool);
      continue;
    }
    await openTool(page, tool);
    await page.waitForTimeout(800);
    const labels = (await page.locator("label").allTextContents()).map((l) => l.trim().replace(/\s+/g, " ")).filter(Boolean);
    console.log(`\n== ${tool}\nLABELS: ${labels.join(" | ")}`);
    await page.screenshot({ path: `out/qa/myholdal-ci-tool-${tool.replace(/\W+/g, "-").toLowerCase()}.png` });
  }
} finally {
  await browser.close();
}
