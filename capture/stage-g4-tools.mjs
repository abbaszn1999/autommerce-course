// Stage G4 (Lesson 03): the article drawer (clean), then Customize, Growth Sync
// and Wallet. Read-only: dialogs open and close, templates are never saved.
import { goto, openSession, recorder, settle } from "./lib.mjs";
import { openTab, openTest } from "./gx.mjs";

const rec = recorder("g4-tools");
const { browser, page } = await openSession();
const dialog = () => page.locator("[role=dialog]").first();
const close = async () => {
  await page.keyboard.press("Escape");
  await page.waitForTimeout(800);
};
const button = (name) => page.getByRole("button", { name }).or(page.getByRole("tab", { name })).first();

try {
  if (process.argv.includes("--skip-article")) {
    await openTest(page);
  } else {
  // The article: no text selected, then scroll down to the body and its links.
  await openTest(page);
  await openTab(page, 7);
  await page.locator(".mr-pane-deep").getByRole("button", { name: "Open scheduled article" }).first().click();
  await dialog().waitFor();
  await page.waitForTimeout(3000);
  await dialog().getByText("Article draft").first().click();
  await page.evaluate(() => window.getSelection()?.removeAllRanges());
  await page.waitForTimeout(500);
  await rec.shot(page, "article", { drawer: dialog(), meta: dialog().getByText(/^Targeting/).first(), seo: dialog().getByText("SEO title", { exact: true }).locator("xpath=ancestor::div[2]") });
  const scrollers = await dialog().evaluate((el) =>
    [el, ...el.querySelectorAll("*")]
      .filter((n) => n.scrollHeight > n.clientHeight + 30 && /auto|scroll/.test(getComputedStyle(n).overflowY))
      .map((n, i) => {
        n.setAttribute("data-capture-scroll", String(i));
        return { i, h: n.scrollHeight, c: n.clientHeight, cls: n.className.toString().slice(0, 60) };
      })
  );
  console.log("drawer scrollers", JSON.stringify(scrollers));
  const outer = scrollers[0];
  const inner = scrollers[1];
  if (outer) {
    await page.locator(`[data-capture-scroll="${outer.i}"]`).evaluate((n) => (n.scrollTop = n.scrollHeight));
    await page.waitForTimeout(900);
    await rec.shot(page, "article-body", { drawer: dialog() });
  }
  if (inner) {
    for (let i = 1; i <= 3; i += 1) {
      await page.locator(`[data-capture-scroll="${inner.i}"]`).evaluate((n) => (n.scrollTop += 380));
      await page.waitForTimeout(800);
      const link = dialog().locator("a").filter({ hasText: /Chargers|Cables/ }).first();
      await rec.shot(page, `article-body-${i}`, { drawer: dialog(), link });
    }
  }
  const links = await dialog().locator("a").evaluateAll((as) => as.map((a) => `${a.textContent.trim()} -> ${a.getAttribute("href")}`));
  console.log("article links", JSON.stringify(links.slice(0, 12)));
  await close();
  }

  // Customize: FAQ and internal-link widget templates.
  await goto(page, "/customize");
  await settle(page, 2500);
  const templates = page.getByText("Templates", { exact: true }).first().locator("xpath=ancestor::div[2]");
  const preview = page.getByText("Collection page · FAQ", { exact: false }).first().locator("xpath=ancestor::div[2]");
  const custom = async () => ({
    faqTab: button(/^FAQ$/),
    linksTab: button(/^Internal links$/),
    templates,
    preview,
    save: button(/Save Changes/),
    hero: page.getByText("Widgets styled,").first().locator("xpath=ancestor::div[2]"),
    basics: page.getByText("Basics & Style").first().locator("xpath=ancestor::div[1]"),
  });
  await rec.shot(page, "customize", await custom());
  for (const name of ["Cards", "Accent bar"]) {
    await page.getByText(name, { exact: true }).first().click();
    await page.waitForTimeout(1200);
    await rec.shot(page, `customize-${name.toLowerCase().replace(/\s+/g, "-")}`, await custom());
  }
  await button(/^Internal links$/).click();
  await page.waitForTimeout(1500);
  await rec.shot(page, "customize-links", await custom());
  const linkTemplates = await page.locator("button, [role=button]").evaluateAll((els) => els.map((e) => e.textContent.trim().slice(0, 40)).filter(Boolean));
  console.log("customize buttons", JSON.stringify(linkTemplates.slice(0, 40)));
  for (const name of ["Image tiles", "Circles"]) {
    const tpl = page.getByText(name, { exact: true }).first();
    if (await tpl.count()) {
      await tpl.click();
      await page.waitForTimeout(1200);
      await rec.shot(page, `customize-links-${name.toLowerCase().replace(/\s+/g, "-")}`, await custom());
    }
  }

  // Growth Sync.
  await goto(page, "/growth-sync");
  await settle(page, 2500);
  const rule = page.getByText("testtt", { exact: true }).first().locator("xpath=ancestor::div[4]");
  await rec.shot(page, "sync", {
    hero: page.getByText("New products,").first().locator("xpath=ancestor::div[2]"),
    stats: page.getByText("ACTIVE RULES", { exact: false }).first().locator("xpath=ancestor::div[3]"),
    rule,
    mode: button(/Auto · 24h/),
    run: button(/Run now/),
    activity: page.getByText("Recent Sync activity").first().locator("xpath=ancestor::div[2]"),
    newRule: button(/New sync rule/),
  });
  await button(/New sync rule/).click();
  await dialog().waitFor({ timeout: 10_000 }).catch(() => undefined);
  await page.waitForTimeout(1500);
  await rec.shot(page, "sync-new", { dialog: dialog() });
  console.log("SYNC DIALOG\n" + (await dialog().innerText().catch(() => "")).slice(0, 900));
  await close();

  // Wallet.
  await goto(page, "/wallet");
  await settle(page, 2500);
  await rec.shot(page, "wallet", {
    hero: page.getByText("Pay only for").first().locator("xpath=ancestor::div[2]"),
    balance: page.getByText("Available balance").first().locator("xpath=ancestor::div[1]"),
    spent: page.getByText(/Spent · last 30 days/).first().locator("xpath=ancestor::div[1]"),
    how: page.getByText("How billing works").first().locator("xpath=ancestor::div[2]"),
    transactions: page.getByText("Transactions", { exact: true }).first().locator("xpath=ancestor::div[2]"),
    add: button(/Add funds/),
  });
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(1000);
  await rec.shot(page, "wallet-transactions", { table: page.locator("table").first() });
  await page.mouse.wheel(0, -800);
  await page.waitForTimeout(800);
  await button(/Add funds/).click();
  await dialog().waitFor({ timeout: 10_000 }).catch(() => undefined);
  await page.waitForTimeout(1200);
  await rec.shot(page, "wallet-add", { dialog: dialog() });
  console.log("ADD FUNDS\n" + (await dialog().innerText().catch(() => "")).slice(0, 600));
  await close();
  console.log("STAGE_G4_DONE");
} finally {
  await browser.close();
}

