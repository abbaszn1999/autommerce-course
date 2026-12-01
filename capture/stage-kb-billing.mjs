// Read-only captures of the billing pages for the help center: Subscription (plans,
// yearly, extra credits) from a workspace this account owns, then Usage and Wallet.
// Nothing is purchased: dialogs are opened and closed.
import { BASE_URL, goto, openSession, recorder, settle } from "./lib.mjs";

const OWNED = "waha-lifestyle";
const rec = recorder("kb-billing");
const { browser, page } = await openSession();
const box = (locator) => locator;
try {
  await page.goto(`${BASE_URL}/w/${OWNED}/subscription`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await settle(page, 2500);
  const toggle = page.locator('span:text-is("Monthly") + button').first();
  await page.evaluate(() => window.scrollTo(0, 260));
  await page.waitForTimeout(500);
  await rec.shot(page, "subscription-plans", { toggle: box(toggle), growth: page.getByText("Most Popular").first() });
  await toggle.click();
  await page.waitForTimeout(700);
  await rec.shot(page, "subscription-yearly", { toggle: box(toggle) });
  await toggle.click();
  await page.waitForTimeout(500);
  const extra = page.getByRole("heading", { name: "Buy Extra Credits" });
  if (await extra.count()) {
    await extra.scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 160);
    await page.waitForTimeout(700);
    await rec.shot(page, "extra-credits", { panel: extra, buy: page.getByRole("button", { name: /^Buy .*Credits$/ }).first() });
  } else {
    console.log("  no Buy Extra Credits panel (plan not active or trialing)");
  }

  await goto(page, "/usage");
  await rec.shot(page, "usage-top");
  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(700);
  await rec.shot(page, "usage-log");

  await goto(page, "/wallet");
  await rec.shot(page, "wallet");
  const add = page.getByRole("button", { name: /add funds/i }).first();
  if (await add.count()) {
    await add.click();
    await page.waitForTimeout(900);
    await rec.shot(page, "wallet-add-funds", { dialog: page.getByRole("dialog").first() });
    await page.keyboard.press("Escape");
  }
} finally {
  await browser.close();
}
