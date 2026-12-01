// Read-only: try booting the Featurebase messenger in the live page with a candidate appId.
import { BASE_URL, SLUG, openSession, settle } from "./lib.mjs";

const appId = process.argv[2];
const { browser, page } = await openSession();
const logs = [];
const responses = [];
page.on("console", (m) => {
  const t = m.text();
  if (/featurebase|messenger/i.test(t)) logs.push(`[${m.type()}] ${t.slice(0, 300)}`);
});
page.on("response", async (r) => {
  const u = r.url();
  if (/featurebase/i.test(u) && !/\.(css|js)(\?|$)/.test(u)) {
    let body = "";
    try {
      body = (await r.text()).slice(0, 260);
    } catch {}
    responses.push(`${r.status()} ${r.request().method()} ${u.slice(0, 110)} :: ${body.replace(/\s+/g, " ")}`);
  }
});
try {
  await page.goto(`${BASE_URL}/w/${SLUG}`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await settle(page, 6000);
  await page.evaluate((id) => {
    window.Featurebase("shutdown");
    window.Featurebase("boot", { appId: id, language: "en" });
  }, appId);
  await page.waitForTimeout(9000);
  console.log("appId:", appId);
  console.log("console:", logs.slice(-8));
  console.log("responses:", responses.slice(0, 6));
  console.log(
    "launcher nodes:",
    await page.evaluate(() => [...document.querySelectorAll("iframe, [id*='featurebase' i], [class*='featurebase' i], [id*='fb-' i]")].slice(0, 6).map((n) => `${n.tagName}#${n.id} ${(n.src || "").slice(0, 70)}`))
  );
  await page.screenshot({ path: "public/captures/kb-fibi/03-boot-test.png" });
} finally {
  await browser.close();
}
