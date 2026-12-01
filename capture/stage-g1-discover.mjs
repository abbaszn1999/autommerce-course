// Stage G1 (Lesson 03): the Growth Engine entry, the projects panel, then
// tabs 1-3 (Niches, Catalog, Seed terms) of the finished "test" project.
// Read-only: the project is locked after extract, nothing is re-run.
import { goto, openSession, recorder, settle } from "./lib.mjs";
import { openTab, openTest, tabBox } from "./gx.mjs";

const rec = recorder("g1-discover");
const { browser, page } = await openSession();
const navLink = (name) => page.locator("aside a, nav a").filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) }).first();

try {
  // The app navigation, where the Growth Engine lives.
  await goto(page, "/growth-sync");
  await settle(page, 2000);
  const group = page.getByText("Growth engine", { exact: true }).first();
  await rec.shot(page, "nav", {
    group,
    research: navLink("Market research"),
    customize: navLink("Customize"),
    sync: navLink("Growth Sync"),
    wallet: navLink("Wallet"),
  });

  await openTest(page);
  await rec.shot(page, "landing", { toggle: page.getByRole("button", { name: "Open projects sidebar" }) });
  await page.getByRole("button", { name: "Open projects sidebar" }).click();
  await page.waitForTimeout(1200);
  const panel = page.getByText("Projects", { exact: true }).first().locator("xpath=ancestor::*[self::aside or self::section or self::div][3]");
  const project = (name) => page.locator("button, a, [role=button]").filter({ hasText: new RegExp(`^${name}Stage`) }).first();
  await rec.shot(page, "projects", {
    panel,
    test: project("test"),
    yyy: project("yyy"),
    third: project("Autommmerce"),
    newProject: page.getByRole("button", { name: "New project" }).first(),
    limit: page.getByText(/Limit 3\/3/).first(),
  });
  await page.getByRole("button", { name: "Collapse projects sidebar" }).click().catch(() => undefined);
  await page.waitForTimeout(900);

  // Tab 1: Niches (the chat with the research agent sits on the left).
  await openTab(page, 1);
  const chat = page.locator("section.mr-pane-brief").first();
  await rec.shot(page, "niches", {
    tab: await tabBox(page, 1),
    stepper: page.locator("section.mr-pane-brief [role=tablist]").first(),
    card: page.getByText("Consumer Electronics", { exact: true }).last().locator("xpath=ancestor::div[2]"),
    heading: page.getByText("Parent niches", { exact: true }).first(),
    chat: page.locator(".mr-pane-cell").first(),
    locked: page.getByText("Locked", { exact: true }).first(),
  });
  console.log("chat pane", JSON.stringify(await chat.boundingBox()));

  // Tab 2: Catalog scope, then the "dominate" tip.
  await openTab(page, 2);
  const niche = page.getByText("Consumer Electronics", { exact: true }).last();
  await rec.shot(page, "catalog", {
    tab: await tabBox(page, 2),
    tip: page.getByRole("button", { name: /recommendation on how to pick/ }),
    niche: niche.locator("xpath=ancestor::div[1]"),
    products: page.getByText("255 products").first(),
    firstRows: page.locator("li").filter({ hasText: "AI - Bbk Electronics Smartphones" }).first(),
    summary: page.getByText(/collections selected/).first().locator("xpath=ancestor::div[2]"),
  });
  const counts = page.locator("li").filter({ hasText: "/collections/" }).first();
  await rec.shot(page, "catalog-counts", { row: counts, count: counts.locator("span").last() });

  await page.getByRole("button", { name: /recommendation on how to pick/ }).click();
  await page.locator("[role=dialog]").first().waitFor();
  await page.waitForTimeout(900);
  const dialog = page.locator("[role=dialog]").first();
  await rec.shot(page, "tip", {
    dialog,
    recommendation: dialog.getByText("Our recommendation").locator("xpath=ancestor::div[1]"),
    example: dialog.getByText("Example", { exact: true }).locator("xpath=ancestor::div[1]"),
  });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);

  // Tab 3: Seed terms.
  await openTab(page, 3);
  const totals = page.getByText(/3 seeds selected/).first().locator("xpath=ancestor::div[2]");
  await rec.shot(page, "seeds", {
    tab: await tabBox(page, 3),
    market: page.getByText("United States · English").first().locator("xpath=ancestor::div[1]"),
    cap: page.getByText(/raw keywords$/).first(),
    family: page.getByText("Smartphones", { exact: true }).first().locator("xpath=ancestor::tr[1]"),
    rows: page.locator("tr").filter({ hasText: "Mobile phones" }).first(),
    totals,
    raw: page.getByText("RAW KEYWORDS", { exact: false }).first().locator("xpath=ancestor::div[1]"),
    price: page.getByText("PRICE", { exact: true }).first().locator("xpath=ancestor::div[1]"),
  });

  // The three selected seeds (highlighted rows); open one to see its sample.
  const selected = page.locator("tr.bg-primary\\/5");
  console.log("selected seed rows", await selected.count());
  const first = selected.first();
  await first.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await rec.shot(page, "seeds-selected", { row: first, rows: selected.nth(1), totals });
  await first.click();
  await page.waitForTimeout(2200);
  const sample = page.getByText("Sample of what this seed returns").first().locator("xpath=ancestor::td[1]");
  await sample.scrollIntoViewIfNeeded().catch(() => undefined);
  await page.waitForTimeout(800);
  await rec.shot(page, "seeds-sample", { row: first, sample, totals });

  // Scroll the table right: raw keywords, volume and price per seed.
  await page.evaluate(() => {
    const wraps = [...document.querySelectorAll("section.mr-pane-brief div")].filter((el) => el.scrollWidth > el.clientWidth + 40 && /auto|scroll/.test(getComputedStyle(el).overflowX));
    for (const el of wraps) el.scrollLeft = el.scrollWidth;
  });
  await page.waitForTimeout(800);
  await rec.shot(page, "seeds-right", { row: first, sample, totals });
  const headers = await page.$$eval("section.mr-pane-brief th", (ths) => ths.map((th) => th.textContent.trim()));
  console.log("seed headers", JSON.stringify(headers));
  console.log("STAGE_G1_DONE");
} finally {
  await browser.close();
}
