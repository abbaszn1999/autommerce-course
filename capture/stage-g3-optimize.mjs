// Stage G3 (Lesson 03): tab 6 On-page and tab 7 Content strategy of the
// finished "test" project. Read-only: dialogs are opened and closed, nothing is saved.
import { openSession, recorder } from "./lib.mjs";
import { openTab, openTest, tabBox } from "./gx.mjs";

const rec = recorder("g3-optimize");
const { browser, page } = await openSession();
const deep = () => page.locator(".mr-pane-deep").first();
const th = (text) => deep().locator("th").filter({ hasText: new RegExp(`^\\s*${text}`) }).first();
const dialog = () => page.locator("[role=dialog]").first();
const close = async () => {
  await page.keyboard.press("Escape");
  await page.waitForTimeout(800);
};
const scrollDialog = async (by) => {
  await dialog().evaluate((el, dy) => {
    const scroller = [el, ...el.querySelectorAll("*")].find((n) => n.scrollHeight > n.clientHeight + 30 && /auto|scroll/.test(getComputedStyle(n).overflowY));
    if (scroller) scroller.scrollTop += dy;
  }, by);
  await page.waitForTimeout(900);
};

try {
  await openTest(page);
  await openTab(page, 6);
  const row = deep().locator("tbody tr").first();
  const onpage = async () => ({
    tab: await tabBox(page, 6),
    title: deep().getByText("On-page Copywriting & Internal Links").first(),
    sitemap: deep().getByRole("button", { name: "Sitemap" }),
    widgets: deep().getByRole("button", { name: "Customize Widgets" }),
    sync: deep().getByRole("button", { name: /Sync SEO to Store/ }),
    start: deep().getByRole("button", { name: /^Start$/ }).first(),
    table: deep().locator("table").first(),
    nameTh: th("Collection"),
    titleTh: th("SEO title"),
    descTh: th("SEO description"),
    colDescTh: th("Collection description"),
    faqTh: th("FAQ"),
    linksTh: th("Internal"),
    row,
    rows5: deep().locator("tbody tr").nth(4),
    faq: row.getByRole("button", { name: /questions$/ }),
    links: row.getByRole("button", { name: /links$/ }),
  });
  await rec.shot(page, "onpage", await onpage());

  // A column's custom instruction (the sparkle on the header).
  await th("FAQ").locator("button").click();
  await dialog().waitFor();
  await page.waitForTimeout(1000);
  await rec.shot(page, "instruction", { dialog: dialog(), input: dialog().locator("textarea").first() });
  await close();

  // The full SEO title / description of the first collection.
  await row.locator("td").nth(3).locator("button, [role=button], div").first().click().catch(() => undefined);
  await page.waitForTimeout(1200);
  if (await dialog().isVisible().catch(() => false)) {
    await rec.shot(page, "seo-text", { dialog: dialog() });
    await close();
  }

  // FAQ and internal links of the first collection.
  await row.getByRole("button", { name: /questions$/ }).click();
  await dialog().waitFor();
  await page.waitForTimeout(1200);
  await rec.shot(page, "faq", { dialog: dialog() });
  await close();
  await row.getByRole("button", { name: /links$/ }).click();
  await dialog().waitFor();
  await page.waitForTimeout(1200);
  await rec.shot(page, "links", { dialog: dialog() });
  await close();

  // The page preview with the widgets.
  await deep().getByRole("button", { name: "Customize Widgets" }).click();
  await dialog().waitFor();
  await page.waitForTimeout(2500);
  await rec.shot(page, "preview", { dialog: dialog() });
  for (let i = 1; i <= 3; i += 1) {
    await scrollDialog(420);
    await rec.shot(page, `preview-${i}`, { dialog: dialog() });
  }
  await close();

  await deep().getByRole("button", { name: "Sitemap" }).click();
  await dialog().waitFor();
  await page.waitForTimeout(1200);
  await rec.shot(page, "sitemap", { dialog: dialog() });
  await close();

  // Scroll the sheet right: internal links and store sync status.
  await page.evaluate(() => {
    const wraps = [...document.querySelectorAll(".mr-pane-deep div")].filter((el) => el.scrollWidth > el.clientWidth + 40 && /auto|scroll/.test(getComputedStyle(el).overflowX));
    for (const el of wraps) el.scrollLeft = el.scrollWidth;
  });
  await page.waitForTimeout(800);
  await rec.shot(page, "onpage-right", { linksTh: th("Internal"), storeTh: th("Store"), row, links: row.getByRole("button", { name: /links$/ }) });

  // Tab 7: Content strategy.
  await openTab(page, 7);
  const first = deep().locator("tbody tr").first();
  await rec.shot(page, "strategy", {
    tab: await tabBox(page, 7),
    title: deep().getByText("Content plan").first(),
    count: deep().getByText(/articles ·/).first(),
    types: deep().getByRole("button", { name: "All types" }).locator("xpath=ancestor::div[1]"),
    table: deep().locator("table").first(),
    titleTh: th("Title"),
    infoTh: th("Informational"),
    typeTh: th("Type"),
    categoryTh: th("Category"),
    volumeTh: th("Volume"),
    priorityTh: th("Priority"),
    statusTh: th("Status"),
    first,
    rows3: deep().locator("tbody tr").nth(2),
    scheduled: deep().getByRole("button", { name: "Open scheduled article" }).first(),
  });
  await first.locator("td").nth(1).click();
  await page.waitForTimeout(1400);
  await rec.shot(page, "strategy-row", { first, table: deep().locator("table").first() });
  await first.locator("td").nth(1).click();
  await page.waitForTimeout(900);

  await deep().getByRole("button", { name: "Open scheduled article" }).first().click();
  await page.waitForTimeout(3000);
  const drawer = page.locator("[role=dialog]").first();
  await rec.shot(page, "article", { drawer });
  for (let i = 1; i <= 4; i += 1) {
    await scrollDialog(520);
    await rec.shot(page, `article-${i}`, { drawer });
  }
  await close();
  console.log("STAGE_G3_DONE");
} finally {
  await browser.close();
}
