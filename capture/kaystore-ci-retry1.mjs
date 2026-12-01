import { goto, openSession, settle } from "./lib.mjs";
import { chooseSources, openTool, scrollGrid } from "./workspace.mjs";

const WORKSPACE_ID = "164c4c00-74b5-46fb-ae98-4265d6d40120";
const SESSION_ID = "c6b7a699-8b2f-407a-a4f3-da6c68d344be";
const { browser, page } = await openSession();

try {
  await goto(page, `/catalog-intelligence/${SESSION_ID}`);
  await page.getByRole("checkbox", { name: "Select this page" }).first().waitFor({ timeout: 60_000 });
  await settle(page, 2500);
  await openTool(page, "Enrichment");
  await page.waitForTimeout(600);

  const retryBtn = page.getByRole("button", { name: /Retry \d+ Failed/i });
  if (await retryBtn.count()) {
    await retryBtn.click();
    await page.waitForTimeout(800);
  }

  // Choose text + Source URLs (without Image URLs so hotlink-protected external image doesn't block OpenAI vision fetch)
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
  ].filter((name) => availLabels.some((l) => new RegExp(`^${name}\\b`).test(l)));
  await chooseSources(page, desiredSources);

  const errIdx = await page.evaluate(
    async ({ ws, sid }) => {
      const res = await fetch(`/api/catalog-intelligence/status?workspaceId=${ws}&sessionId=${sid}`);
      const data = await res.json();
      const rows = data.project?.rows || [];
      return rows.findIndex((r) => r.status !== "done");
    },
    { ws: WORKSPACE_ID, sid: SESSION_ID }
  );
  console.log("Row needing retry index:", errIdx);
  if (errIdx >= 0) {
    const checkboxes = page.locator('input[type="checkbox"]');
    await checkboxes.nth(errIdx + 1).click();
    await page.waitForTimeout(500);
    const runEnrich = page.getByRole("button", { name: /^Enrich \d+ Rows?/ });
    console.log("Clicking:", await runEnrich.innerText());
    await runEnrich.click();
    await page.waitForTimeout(4000);
    for (let i = 0; i < 30; i += 1) {
      const st = await page.evaluate(
        async ({ ws, sid }) => {
          const res = await fetch(`/api/catalog-intelligence/status?workspaceId=${ws}&sessionId=${sid}`);
          const data = await res.json();
          const rows = data.project?.rows || [];
          const counts = {};
          for (const r of rows) counts[r.status] = (counts[r.status] || 0) + 1;
          return { run: data.run ? data.run.status : null, counts };
        },
        { ws: WORKSPACE_ID, sid: SESSION_ID }
      );
      console.log("Retry poll:", JSON.stringify(st));
      if (!st.run && i >= 1) break;
      await page.waitForTimeout(6000);
    }
  }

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
} finally {
  await browser.close();
}
