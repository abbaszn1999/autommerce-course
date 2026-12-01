import { goto, openSession, settle } from "./lib.mjs";
import { openTool } from "./workspace.mjs";

const SESSION_ID = "1161872c-8cdf-46ea-8015-c95f4bb8fc68";
const { browser, page } = await openSession();
try {
  await goto(page, `/catalog-intelligence/${SESSION_ID}`);
  await settle(page, 3000);
  await openTool(page, "Source / Image Finder");
  await page.waitForTimeout(1000);
  const sidebarText = await page.locator("aside").first().innerText().catch(() => "");
  const headers = await page.locator("th").allTextContents();
  const labels = await page.locator("label").allTextContents();
  console.log("HEADERS:", JSON.stringify(headers.map((h) => h.trim()).filter(Boolean)));
  console.log("LABELS:", JSON.stringify(labels.map((l) => l.trim().replace(/\s+/g, " "))));
  console.log("SIDEBAR:\n", sidebarText);
  await page.screenshot({ path: "out/qa/ci-probe.png" });
} finally {
  await browser.close();
}
