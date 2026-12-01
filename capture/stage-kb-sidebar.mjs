// Read-only: the full sidebar as an owner sees it, with every group expanded.
import { BASE_URL, openSession, recorder, settle } from "./lib.mjs";

const rec = recorder("kb-sidebar");
const { browser, page } = await openSession();
try {
  await page.setViewportSize({ width: 1600, height: 1250 });
  await page.goto(`${BASE_URL}/w/waha-lifestyle`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await settle(page, 2500);
  for (const group of ["Visual Intelligence", "Growth engine", "Analytics"]) {
    const toggle = page.locator("aside, nav").getByRole("button", { name: group, exact: true }).first();
    if (await toggle.count()) {
      await toggle.click();
      await page.waitForTimeout(500);
    } else {
      console.log("  no toggle for", group);
    }
  }
  await page.mouse.move(900, 500);
  await page.waitForTimeout(400);
  await rec.shot(page, "sidebar-expanded");
} finally {
  await browser.close();
}
