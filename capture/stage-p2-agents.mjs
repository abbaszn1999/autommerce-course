// Stage P2 (OS promo): Store Assistant running one read-only quick prompt (load products,
// show those missing SEO fields), then the Website Restructure preview with its menu open.
// Nothing is written to the store.
import { goto, openSession, recorder, settle } from "./lib.mjs";

const rec = recorder("p2-agents");
const { browser, page } = await openSession();
const button = (name) => page.getByRole("button", { name }).first();
const only = process.argv[2];

try {
  if (!only || only === "assistant") {
    await goto(page, "/store-assistant");
    await settle(page, 3500);
    await page.getByText("Missing SEO title/description", { exact: true }).first().click();
    await page.waitForTimeout(1500);
    await rec.shot(page, "assistant-typed");
    await page.keyboard.press("Enter");
    const started = Date.now();
    let i = 0;
    let idle = 0;
    while (Date.now() - started < 300_000) {
      await page.waitForTimeout(3000);
      i += 1;
      await rec.shot(page, `assistant-progress-${String(i).padStart(2, "0")}`);
      const busy = await page.locator("button:has(svg.lucide-square), button[aria-label*='stop' i], button:has-text('Stop')").count();
      idle = busy ? 0 : idle + 1;
      if (idle >= 3 && i > 3) break;
    }
    await page.waitForTimeout(2500);
    await rec.shot(page, "assistant-done");
    console.log("ASSISTANT\n" + (await page.locator("main").first().innerText().catch(() => "")).replace(/\n{2,}/g, "\n").slice(0, 3000));
  }

  if (!only || only === "restructure") {
    for (const project of ["test 1", "autommerce"]) {
      await goto(page, "/website-restructure");
      await settle(page, 4000);
      await page.getByText(project, { exact: true }).last().click();
      await settle(page, 6000);
      const slug = project.replace(/\s+/g, "");
      await rec.shot(page, `restructure-${slug}`);
      const frame = page.frameLocator("iframe").first();
      const burger = frame.locator("button").first();
      await burger.click({ timeout: 4000 }).catch((e) => console.log("burger", e.message.slice(0, 80)));
      await page.waitForTimeout(2500);
      await rec.shot(page, `restructure-${slug}-open`);
      const labels = await frame.locator("a, button").evaluateAll((els) => els.map((e) => e.textContent.trim()).filter((t) => t && t.length < 30)).catch(() => []);
      console.log(project, "preview labels", JSON.stringify(labels.slice(0, 40)));
      const firstNav = frame.locator("nav a, nav button").filter({ hasText: /\w{3,}/ }).first();
      await firstNav.hover({ timeout: 3000 }).catch(() => undefined);
      await page.waitForTimeout(1800);
      await rec.shot(page, `restructure-${slug}-hover`);
    }
  }
  console.log("STAGE_P2_DONE");
} finally {
  await browser.close();
}
