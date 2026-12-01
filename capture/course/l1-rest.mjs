// The rest of Lesson 1 (switching, header, sidebar, dashboard, settings, team, usage, subscription)
// plus Lesson 2's variants clip, all inside Acme Electronics.
// Usage: node capture/course/l1-rest.mjs <stage> [<stage> ...]
// Never clicks a client workspace, Google Ads or Meta Ads, Sign out, Manage Billing or Send invite.
import { record, settle, loadWorkspaces, BASE_URL, guard } from "./rec.mjs";
import { ACME, open, signedIn } from "./session.mjs";

const { browser, page } = await signedIn();
const A = (id) => page.locator(`[data-agent-id="${id}"]`);
const userMenu = () => page.getByText("Sign Out", { exact: true }).first()
  .locator("xpath=ancestor::div[.//*[normalize-space(text())='Switch Workspace']][1]");
const nav = (name) => page.locator("aside").getByRole("link", { name, exact: true });

const stages = {
  async "l2-variants"() {
    const id = loadWorkspaces().variantsProject.id;
    await open(page, ACME, `/catalog-intelligence/${id}`, 1500);
    await A("sheet").waitFor({ timeout: 120_000 });
    await settle(page, 2500);
    await record(page, "l2-variants", async (act) => {
      await act.wait(1500);
      const badge = page.locator("div, span, p").filter({ hasText: /^\s*3\s*products\s*·\s*7\s*rows\s*$/ }).last();
      await act.spot("badge", badge);
      await act.move(badge, "badge");
      await act.wait(1500);
      const first = A("sheet").getByText(/^3 variants$/).first();
      await act.spot("variants-badge", first);
      await act.move(first, "variants-badge");
      await act.wait(1500);
      const row = A("sheet").getByText("ACM-WH5", { exact: true }).first()
        .locator("xpath=ancestor::*[.//input[@type='checkbox']][1]");
      await act.click(row.locator("button").first(), "expand");
      await act.wait(800);
      act.mark("expanded");
      await act.spot("variants", A("sheet").getByText(/ACM-WH5-(BLK|SLV|BLU)/).first());
      await act.wait(3000);
      await act.click(page.getByRole("button", { name: /Expand all/i }), "expand-all");
      await act.wait(800);
      act.mark("all");
      await act.wait(3000);
    });
  },

  async "l1-switch"() {
    await open(page, ACME, "", 2500);
    await record(page, "l1-switch", async (act) => {
      await act.wait(1200);
      await act.click(page.getByRole("button", { name: "Switch workspace" }), "switcher");
      await act.wait(700);
      const menu = page.getByRole("menu");
      await act.spot("menu", menu);
      await act.move(menu.getByText("Acme Electronics", { exact: true }), "acme-item");
      await act.wait(1500);
      await act.click(menu.getByText("All workspaces", { exact: true }), "all");
      await page.waitForURL(/\/workspaces/, { timeout: 30_000 });
      await settle(page, 1500);
      act.mark("workspaces");
      await act.wait(1800);
      const card = page.getByText("Acme Electronics", { exact: true }).first();
      await act.click(card, "acme-card");
      await page.waitForURL(/\/w\/acme-electronics/, { timeout: 60_000 });
      await settle(page, 2000);
      await guard(page);
      act.mark("back");
      await act.wait(1200);
      await act.click(page.getByRole("button", { name: /Abbas/ }).first(), "user-menu");
      await act.wait(700);
      const sw = page.getByText("Switch Workspace", { exact: true }).first();
      await act.spot("user-menu", userMenu());
      await act.move(sw, "switch-item");
      await act.wait(2200);
      await act.press("Escape", "close");
      await act.wait(1000);
    });
  },

  async "l1-header"() {
    await open(page, ACME, "", 2500);
    await record(page, "l1-header", async (act) => {
      await act.wait(1200);
      await act.spot("header", page.locator("header").first());
      await act.move(page.getByRole("link", { name: /Autommerce/ }).first(), "logo");
      await act.wait(1500);
      await act.move(page.getByRole("button", { name: "Switch workspace" }), "workspace");
      await act.wait(1500);
      await act.move(page.getByRole("button", { name: "Messages" }), "messages");
      await act.wait(2200);
      const t = page.getByRole("button", { name: "Messages" }).locator("xpath=following::button[1]");
      await act.click(t, "theme");
      await act.wait(2200);
      act.mark("dark");
      await act.click(t, "theme-back");
      await act.wait(1200);
      await act.click(page.getByRole("button", { name: /Abbas/ }).first(), "user-menu");
      await act.wait(700);
      await act.spot("user-menu", userMenu());
      await act.move(page.getByText("Sign Out", { exact: true }).first(), "signout");
      await act.wait(1800);
      await act.press("Escape", "close");
      await act.wait(800);
    });
  },

  async "l1-sidebar"() {
    await open(page, ACME, "", 2500);
    await record(page, "l1-sidebar", async (act) => {
      await act.wait(1000);
      await act.spot("sidebar", page.locator("aside").first());
      await act.move(page.getByRole("button", { name: /Search/ }).first(), "search");
      await act.wait(900);
      await act.press("Control+K", "palette");
      await act.wait(900);
      await page.keyboard.type("cat", { delay: 110 });
      act.mark("typed-cat");
      await act.wait(2000);
      await act.press("Escape", "palette-close");
      await act.wait(600);
      for (const name of ["Dashboard", "Catalog Intelligence", "Categories"]) {
        await act.move(nav(name), name);
        await act.wait(900);
      }
      act.mark("agents");
      for (const name of ["Vera", "Google Ads", "Meta Ads"]) {
        await act.move(nav(name), name);
        await act.wait(1000);
      }
      act.mark("workspace");
      for (const name of ["Team", "Settings", "Usage", "Subscription"]) {
        await act.move(nav(name), name);
        await act.wait(900);
      }
      await act.wait(1000);
    });
  },

  async "l1-dash"() {
    await open(page, ACME, "", 3000);
    await record(page, "l1-dash", async (act) => {
      await act.wait(1200);
      await act.spot("attention", page.getByRole("heading", { name: "Needs your attention" }).locator("xpath=ancestor::*[contains(@class,'rounded')][1]"));
      await act.move(page.getByRole("link", { name: "Connect" }).first(), "connect");
      await act.wait(2500);
      act.mark("numbers");
      await act.move(page.getByText("Catalogs started · 7 days").first(), "cards");
      await act.wait(2500);
      await act.spot("agents", page.getByRole("heading", { name: "Agents" }).locator("xpath=ancestor::*[contains(@class,'rounded')][1]"));
      await act.move(page.getByRole("heading", { name: "Agents" }), "agents");
      await act.wait(1800);
      await act.spot("runs", page.getByRole("heading", { name: "Catalog runs" }).locator("xpath=ancestor::*[contains(@class,'rounded')][1]"));
      await act.move(page.getByRole("heading", { name: "Catalog runs" }), "runs");
      await act.wait(1800);
      await act.scroll(500, { x: 900, y: 600 }, "down");
      await act.wait(500);
      const tax = page.getByText(/One catalog, one taxonomy/).first();
      await act.spot("taxonomy", tax.locator("xpath=ancestor::a[1]"));
      await act.move(tax, "taxonomy");
      await act.wait(2000);
      await act.scroll(-800, { x: 900, y: 400 }, "up");
      await act.wait(500);
      await act.move(page.getByRole("link", { name: "New import" }), "new-import");
      await act.wait(1300);
      await act.move(page.getByRole("link", { name: "Ask Vera" }), "ask-vera");
      await act.wait(1800);
    });
  },

  async "l1-settings"() {
    await open(page, ACME, "/settings", 2500);
    await record(page, "l1-settings", async (act) => {
      await act.wait(1200);
      await act.spot("general", page.getByRole("heading", { name: "General" }).locator("xpath=ancestor::section[1]"));
      await act.move(page.getByText("Workspace Name", { exact: true }), "name");
      await act.wait(1200);
      await act.move(page.getByText("CMS / Platform", { exact: true }), "platform");
      await act.wait(1200);
      await act.scroll(380, { x: 900, y: 600 }, "to-integrations");
      act.mark("integrations");
      await act.spot("integrations", page.getByRole("heading", { name: "Integrations" }).locator("xpath=ancestor::section[1]"));
      await act.click(page.getByRole("button", { name: "Connect" }), "connect");
      const dlg = page.getByRole("dialog");
      await dlg.waitFor();
      await act.wait(900);
      await act.spot("providers", dlg);
      await act.click(dlg.getByRole("button", { name: /Shopify/ }).first(), "shopify");
      await act.wait(900);
      act.mark("shopify");
      await act.spot("shopify-form", dlg);
      await act.move(dlg.getByPlaceholder("yourstore.myshopify.com"), "store-url");
      await act.wait(1400);
      await act.move(dlg.getByPlaceholder(/shpat_/), "token");
      await act.spot("token", dlg.getByPlaceholder(/shpat_/).locator("xpath=ancestor::div[2]"));
      await act.wait(2200);
      const scroller = dlg.locator("xpath=.//*[contains(@class,'overflow-y-auto')]").first();
      if (await scroller.count()) await act.scroll(400, await act.box(scroller).then((b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 })), "scopes");
      else await act.scroll(400, { x: 800, y: 500 }, "scopes");
      act.mark("scopes");
      await act.wait(2500);
      const back = dlg.getByRole("button", { name: /back/i }).first();
      await act.click((await back.count()) ? back : dlg.locator("button").first(), "back");
      await act.wait(900);
      await act.click(dlg.getByRole("button", { name: /WooCommerce/ }).first(), "woo");
      await act.wait(900);
      act.mark("woo");
      await act.spot("woo-form", dlg);
      await act.move(dlg.getByText(/WordPress Username/).first(), "wp-user");
      await act.wait(1300);
      await act.move(dlg.getByText(/Application Password/).first(), "wp-pass");
      await act.wait(2500);
      await act.press("Escape", "close");
      await act.wait(1000);
    });
  },

  async "l1-team"() {
    await open(page, ACME, "/team", 2500);
    await record(page, "l1-team", async (act) => {
      await act.wait(1200);
      await act.click(page.getByRole("button", { name: "Invite member" }), "invite");
      await act.wait(800);
      const email = page.getByPlaceholder("colleague@example.com");
      await act.spot("invite-form", email.locator("xpath=ancestor::section[1]"));
      await act.click(email, "email");
      await act.type(email, "sara@example.com", { name: "email", delay: 70 });
      const role = email.locator("xpath=ancestor::section[1]").locator("select");
      await act.select(role, "editor", "role");
      await act.move(page.getByRole("button", { name: "Send invite" }), "send");
      await act.wait(1800);
      await act.scroll(520, { x: 900, y: 600 }, "to-roles");
      act.mark("roles");
      await act.spot("roles", page.getByRole("heading", { name: "Role permissions" }).locator("xpath=ancestor::section[1]"));
      await act.move(page.getByRole("heading", { name: "Role permissions" }), "roles");
      await act.wait(2500);
      await act.scroll(350, { x: 900, y: 600 }, "roles-more");
      await act.wait(3500);
    });
  },

  async "l1-usage"() {
    await open(page, ACME, "/usage", 3000);
    await record(page, "l1-usage", async (act) => {
      await act.wait(1500);
      await act.scroll(560, { x: 900, y: 600 }, "to-uses");
      await act.spot("uses", page.getByRole("heading", { name: "What Uses Credits" }).locator("xpath=ancestor::section[1]"));
      await act.move(page.getByRole("heading", { name: "What Uses Credits" }), "uses");
      await act.wait(2500);
      await act.scroll(420, { x: 900, y: 600 }, "to-log");
      await act.spot("log", page.getByRole("heading", { name: "Credit Transaction Log" }).locator("xpath=ancestor::section[1]"));
      await act.move(page.getByRole("heading", { name: "Credit Transaction Log" }), "log");
      await act.wait(3500);
    });
  },

  async "l1-subscription"() {
    await open(page, ACME, "/subscription", 3000);
    await record(page, "l1-subscription", async (act) => {
      await act.wait(1500);
      const toggle = page.locator("button").filter({ hasText: /^$/ }).filter({ has: page.locator("span") });
      const sw = page.getByRole("switch").first();
      const t = (await sw.count()) ? sw : page.locator("main button").nth(1);
      await act.click(t, "yearly");
      await act.wait(2200);
      await act.click(t, "monthly");
      await act.wait(1200);
      await act.move(page.getByRole("button", { name: "Switch to Pro" }), "pro");
      await act.wait(1500);
      const extra = page.getByRole("button", { name: /Buy (extra )?credits/i });
      if (!(await extra.count())) await act.scroll(600, { x: 900, y: 600 }, "down");
      if (await extra.count()) {
        await act.spot("extra", extra.first());
        await act.move(extra.first(), "extra");
        act.mark("extra-found");
        await act.wait(1800);
      }
      await act.scroll(-1200, { x: 900, y: 500 }, "top");
      await act.move(page.getByRole("button", { name: "Manage Billing" }), "billing");
      await act.wait(2200);
      void toggle;
    });
  },
};

try {
  for (const name of process.argv.slice(2)) {
    if (!stages[name]) throw new Error(`Unknown stage ${name}`);
    await stages[name]();
  }
} finally {
  await browser.close();
}
void BASE_URL;
