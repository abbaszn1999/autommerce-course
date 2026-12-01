// A signed-in page for course captures and probes; signs in again (off camera) when the saved session expired.
import { BASE_URL, guard, openSession, settle, signIn } from "./rec.mjs";

export const ACME = "acme-electronics";
export const NORTHLINE = "northline-apparel";
export const ws = (slug, path = "") => `${BASE_URL}/w/${slug}${path}`;

export async function signedIn() {
  const s = await openSession({ signedIn: true });
  await s.page.goto(ws(ACME), { waitUntil: "domcontentloaded", timeout: 90_000 });
  await settle(s.page, 1200);
  if (new URL(s.page.url()).pathname.startsWith("/login")) {
    await signIn(s.page);
    await s.page.goto(ws(ACME), { waitUntil: "domcontentloaded", timeout: 90_000 });
    await settle(s.page, 1500);
  }
  await guard(s.page);
  return s;
}

/** Opens a workspace page and waits for it to settle; throws if anything off-limits shows. */
export async function open(page, slug, path = "", ms = 1500) {
  await page.goto(ws(slug, path), { waitUntil: "domcontentloaded", timeout: 90_000 });
  await settle(page, ms);
  await guard(page);
}

/** The balance in the header's credits link ("N available"), for the credit budget only; never shown. */
export async function headerCredits(page) {
  const text = await page.locator('header a[href*="/usage"], a[href*="/usage"]').filter({ hasText: /available/i }).first().textContent({ timeout: 15_000 });
  return Number(String(text).replace(/[^\d.]/g, ""));
}

/** The AI credit balance as a number, read from the dashboard (for the credit budget only; never shown). */
export async function creditBalance(page) {
  const back = page.url();
  await open(page, ACME, "", 2500);
  const n = await page.evaluate(() => {
    const label = [...document.querySelectorAll("p, span, div")].find((el) => el.children.length === 0 && /^AI credits available$/i.test(el.textContent.trim()));
    const card = label?.closest('[class*="rounded"]');
    const fig = card?.querySelector('[class*="tabular-nums"], [class*="text-2xl"], [class*="text-3xl"], [class*="text-[22px]"]');
    return fig ? Number(fig.textContent.replace(/[^\d.]/g, "")) : NaN;
  });
  if (back !== page.url()) await page.goto(back, { waitUntil: "domcontentloaded" }).catch(() => undefined);
  return n;
}
