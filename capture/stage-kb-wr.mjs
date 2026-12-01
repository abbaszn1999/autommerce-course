// Read-only: open an existing, already-built Website Restructure project and capture its preview.
import { BASE_URL, openSession, recorder, settle } from "./lib.mjs";

const rec = recorder("kb-wr");
const { browser, page } = await openSession();
try {
  await page.goto(`${BASE_URL}/w/abc/website-restructure`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await settle(page, 4000);
  await rec.shot(page, "landing");
  const ready = page.getByText("Ready", { exact: true }).first();
  if (await ready.count()) {
    await ready.click();
    await settle(page, 6000);
  } else {
    console.log("  no Ready project in the list");
  }
  await page.mouse.move(800, 860);
  await page.waitForTimeout(500);
  await rec.shot(page, "built");
} finally {
  await browser.close();
}
