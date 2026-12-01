// Signs in as DEMO_USER and reports only: how many workspaces the account sees and which
// blocked client patterns appear on the workspaces page. Prints no names, values or page text.
import { BASE_URL, demoLogin, openSession, settle } from "../../capture/course/rec.mjs";

const PATTERNS = { waha: /waha/i, katranji: /katranji/i, holdal: /holdal/i, kaystore: /kaystore/i, zoughaib: /zoughaib/i, "sports experts": /sports\s?experts/i, "pearl brands": /pearl\s?brands/i, hicart: /hicart/i };
const { browser, page } = await openSession({ signedIn: false });
try {
  const { email, password } = demoLogin();
  await page.goto(`${BASE_URL}/login`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 90_000 });
  await page.goto(`${BASE_URL}/workspaces`, { waitUntil: "domcontentloaded" });
  await settle(page, 2500);
  const text = await page.locator("body").innerText();
  const hits = Object.entries(PATTERNS).filter(([, re]) => re.test(text)).map(([k]) => k);
  const cards = await page.locator('a[href^="/w/"]').evaluateAll((els) => new Set(els.map((e) => e.getAttribute("href").split("/")[2])).size);
  const isAdminLike = /admin/i.test(new URL(page.url()).pathname);
  console.log(`workspaces visible: ${cards}`);
  console.log(`blocked patterns on page: ${hits.length ? hits.join(", ") : "none"}`);
  console.log(`landing path kind: ${isAdminLike ? "admin" : "user"}`);
} finally {
  await browser.close();
}
