// Read-only: list the workspaces this account can open, with its role in each.
import { BASE_URL, openSession, settle } from "./lib.mjs";

const { browser, page } = await openSession();
try {
  await page.goto(`${BASE_URL}/workspaces`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await settle(page, 2500);
  await page.screenshot({ path: "public/captures/kb-billing/00-workspaces.png" });
  const links = await page.locator('a[href^="/w/"]').evaluateAll((els) => [...new Set(els.map((e) => `${e.getAttribute("href")} | ${e.textContent?.replace(/\s+/g, " ").trim().slice(0, 90)}`))]);
  console.log(links.join("\n"));
} finally {
  await browser.close();
}
