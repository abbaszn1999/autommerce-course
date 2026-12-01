// Stage G2 (Lesson 03): tab 4 Extract and tab 5 Collections of the finished
// "test" project, read-only: sheets, filters, matched products, the proposal.
import { openSession, recorder } from "./lib.mjs";
import { openTab, openTest, tabBox } from "./gx.mjs";

const rec = recorder("g2-build");
const { browser, page } = await openSession();
const deep = () => page.locator(".mr-pane-deep").first();
const th = (text) => deep().locator("th").filter({ hasText: new RegExp(`^\\s*${text}`) }).first();
const sheetTab = (re) => deep().getByRole("button", { name: re }).first();

try {
  await openTest(page);
  await openTab(page, 4);
  const table = deep().locator("table").first();
  const extractTargets = () => ({
    tab: tabBox(page, 4),
    summary: deep().getByText(/keywords pulled/).first(),
    csv: deep().getByText("Download all keywords (CSV)").first(),
    sheets: sheetTab(/^All \(/).locator("xpath=ancestor::div[1]"),
    all: sheetTab(/^All \(/),
    suitable: sheetTab(/^Suitable for categories/),
    informational: sheetTab(/^Informational/),
    excluded: sheetTab(/^Excluded/),
    filters: deep().getByText("Word count").first().locator("xpath=ancestor::div[2]"),
    table,
    keywordTh: th("Keyword"),
    seedTh: th("Seed"),
    volumeTh: th("Volume"),
    kdTh: th("KD"),
    classTh: th("Classification"),
    reasonTh: th("Reason"),
    next: deep().getByRole("button", { name: /^Next · Collections/ }),
    cleaned: deep().getByRole("button", { name: /^Cleaned terms/ }),
  });
  const resolve = async (targets) => Object.fromEntries(await Promise.all(Object.entries(targets).map(async ([k, v]) => [k, await v])));
  await rec.shot(page, "extract", await resolve(extractTargets()));

  for (const [name, re] of [["suitable", /^Suitable for categories/], ["informational", /^Informational/], ["excluded", /^Excluded/]]) {
    await sheetTab(re).click();
    await page.waitForTimeout(1600);
    await rec.shot(page, `extract-${name}`, await resolve(extractTargets()));
  }
  await sheetTab(/^All \(/).click();
  await page.waitForTimeout(1200);

  // Tab 5: Collections.
  await openTab(page, 5);
  const bottom = deep().getByText(/collections selected/).first().locator("xpath=ancestor::div[2]");
  const colTargets = async () => ({
    tab: await tabBox(page, 5),
    title: deep().getByText("Collection Discovery & Taxonomy").first(),
    subtitle: deep().getByText(/commercial collection opportunities discovered/).first(),
    sheetToggle: deep().getByRole("button", { name: /^Collections Sheet/ }).locator("xpath=ancestor::div[1]"),
    filters: deep().getByPlaceholder(/Filter collections/).locator("xpath=ancestor::div[2]"),
    table: deep().locator("table").first(),
    titleTh: th("Collection Title"),
    volumeTh: th("Search Volume"),
    kdTh: th("KD"),
    matchedTh: th("Matched Products"),
    dupTh: th("Duplicate Check"),
    statusTh: th("Status"),
    firstRow: deep().locator("tbody tr").first(),
    firstMatched: deep().locator("tbody tr").first().getByRole("button", { name: /Products?$/ }),
    firstDup: deep().locator("tbody tr").first().getByText("New", { exact: true }),
    firstStatus: deep().locator("tbody tr").first().getByText("Pushed", { exact: true }),
    bottom,
    proposal: deep().getByRole("button", { name: "Open proposal" }),
    push: deep().getByRole("button", { name: /Push to Store/ }),
  });
  await rec.shot(page, "collections", await colTargets());

  // Matched products for the first collection.
  await deep().locator("tbody tr").first().getByRole("button", { name: /Products?$/ }).click();
  await page.locator("[role=dialog]").first().waitFor();
  await page.waitForTimeout(1800);
  await rec.shot(page, "matched", { dialog: page.locator("[role=dialog]").first() });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(800);

  // A collection with more products, for a fuller modal.
  const five = deep().locator("tbody tr").nth(1).getByRole("button", { name: /Products?$/ });
  await five.click();
  await page.locator("[role=dialog]").first().waitFor();
  await page.waitForTimeout(1800);
  await rec.shot(page, "matched-5", { dialog: page.locator("[role=dialog]").first() });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(800);

  // Products sheet.
  await deep().getByRole("button", { name: /^Products Sheet/ }).click();
  await page.waitForTimeout(1800);
  await rec.shot(page, "products-sheet", { table: deep().locator("table").first(), sheetToggle: deep().getByRole("button", { name: /^Products Sheet/ }) });
  await deep().getByRole("button", { name: /^Collections Sheet/ }).click();
  await page.waitForTimeout(1500);

  // The proposal.
  await deep().getByRole("button", { name: "Open proposal" }).click();
  const dialog = page.locator("[role=dialog]").first();
  await dialog.waitFor();
  await page.waitForTimeout(1800);
  const proposalTargets = () => ({
    dialog,
    aov: dialog.getByLabel(/Average order value/),
    cro: dialog.locator("#proposal-cro, input").nth(1),
    s5: dialog.getByText("5%", { exact: true }).first().locator("xpath=ancestor::div[2]"),
    s12: dialog.getByText("12%", { exact: true }).first().locator("xpath=ancestor::div[2]"),
    s25: dialog.getByText("25%", { exact: true }).first().locator("xpath=ancestor::div[2]"),
  });
  await rec.shot(page, "proposal", proposalTargets());
  const text = await dialog.innerText();
  console.log("PROPOSAL TEXT\n" + text.slice(0, 1800));
  // Scroll inside the dialog if it overflows.
  await dialog.evaluate((el) => {
    const scroller = [el, ...el.querySelectorAll("*")].find((n) => n.scrollHeight > n.clientHeight + 30 && /auto|scroll/.test(getComputedStyle(n).overflowY));
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  });
  await page.waitForTimeout(900);
  await rec.shot(page, "proposal-end", proposalTargets());
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
  console.log("STAGE_G2_DONE");
} finally {
  await browser.close();
}
