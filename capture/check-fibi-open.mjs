// Read-only: open the Fibi launcher on the live app (no message is sent) and screenshot the panel.
import { BASE_URL, SLUG, openSession, settle } from "./lib.mjs";

const { browser, page } = await openSession();
try {
  await page.goto(`${BASE_URL}/w/${SLUG}`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await settle(page, 12000);
  const launcher = page.locator("#featurebase-messenger-container button, #fb-messenger-root button, #featurebase-messenger-container [role='button']").first();
  console.log("launcher found:", (await launcher.count()) > 0);
  if (await launcher.count()) {
    await launcher.click();
    await page.waitForTimeout(4000);
  } else {
    await page.mouse.click(1570, 860);
    await page.waitForTimeout(4000);
  }
  await page.screenshot({ path: "public/captures/kb-fibi/05-opened.png" });
} finally {
  await browser.close();
}
