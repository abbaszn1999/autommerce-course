// Lesson 2, part A: Categories (one collection by hand, then the sheet with Merge) and the new
// Catalog Intelligence project "Acme Electronics Q4". Stages: l2-categories, l2-new-project.
// Usage: node capture/course/l2-a.mjs [l2-categories] [l2-new-project]   (no args = both)
import { join } from "node:path";
import { record, ROOT, saveWorkspaces, loadWorkspaces, settle } from "./rec.mjs";
import { ACME, open, signedIn } from "./session.mjs";

const FILES = join(ROOT, "capture", "files", "course");
const want = process.argv.slice(2);
const run = (name) => want.length === 0 || want.includes(name);

const { browser, page } = await signedIn();
try {
  if (run("l2-categories")) {
    await open(page, ACME, "/categories", 2000);
    await record(page, "l2-categories", async (act) => {
      await act.wait(1500);
      await act.spot("hero", page.getByRole("heading", { name: /Category intelligence/i }));
      await act.wait(1500);
      await act.click(page.getByRole("button", { name: /^New collection$/i }).first(), "new");
      await act.wait(600);
      const dialog = page.locator("div.max-w-md").filter({ hasText: /Add Collection/i });
      await act.spot("form", dialog);
      await act.type(dialog.locator("input").first(), "Audio", { name: "name", delay: 80 });
      await act.click(dialog.locator("textarea"), "desc");
      await act.type(dialog.locator("textarea"), "Headphones, earbuds and speakers.", { name: "desc", delay: 35 });
      await act.wait(400);
      await act.click(dialog.getByRole("button", { name: /^Create$/ }), "create");
      await settle(page, 1200);
      act.mark("added");
      await act.wait(1200);
      await act.click(page.getByRole("button", { name: /Upload sheet/i }).first(), "upload");
      await act.wait(700);
      const up = page.locator("div.max-w-3xl").filter({ hasText: /Upload Categories Sheet/i });
      await act.spot("upload-dialog", up);
      await act.upload(up.getByText(/Drag & drop or click to browse/i), join(FILES, "Acme Collections.xlsx"), "drop");
      await page.getByText(/rows · \d+ columns/i).waitFor();
      act.mark("mapped");
      await act.wait(900);
      await act.spot("mapping", up.locator(".grid").first());
      await act.wait(1800);
      await act.click(up.getByRole("button", { name: /^Continue/ }), "continue");
      await act.wait(700);
      await act.spot("modes", up.getByText(/^Merge$/).locator("xpath=ancestor::div[contains(@class,'grid')][1]"));
      await act.click(up.getByText(/^Merge$/), "merge");
      await act.wait(1200);
      await act.click(up.getByRole("button", { name: /Start Import/i }), "import");
      await up.getByText(/Import Complete/i).waitFor({ timeout: 60_000 });
      act.mark("imported");
      await act.wait(1800);
      const close = up.getByRole("button", { name: /^(Done|Close)$/i });
      if (await close.count()) await act.click(close.first(), "done");
      else await act.press("Escape", "close");
      await settle(page, 1500);
      act.mark("list");
      await act.wait(2500);
    });
  }

  if (run("l2-new-project")) {
    await open(page, ACME, "/catalog-intelligence", 2000);
    await record(page, "l2-new-project", async (act) => {
      await act.wait(1200);
      await act.click(page.getByRole("link", { name: /New project/i }).first(), "new");
      await page.waitForURL(/catalog-intelligence\/new/);
      await settle(page, 1500);
      act.mark("form");
      const parent = page.getByRole("button", { name: /Parent products/i });
      const variable = page.getByRole("button", { name: /Variable products/i });
      await act.spot("modes", parent.locator(".."));
      await act.move(parent, "parent");
      await act.wait(1600);
      await act.move(variable, "variable");
      await act.wait(1800);
      await act.click(parent, "parent-pick");
      await act.click(page.getByPlaceholder("e.g. Samsung Q3 Shipment"), "name");
      await act.type(page.getByPlaceholder("e.g. Samsung Q3 Shipment"), "Acme Electronics Q4", { name: "name", delay: 60 });
      await act.select(page.locator("select").first(), "__new__", "supplier");
      await act.click(page.getByPlaceholder("Enter new supplier name"), "supplier-name");
      await act.type(page.getByPlaceholder("Enter new supplier name"), "Acme Distribution", { name: "supplier-name", delay: 60 });
      await act.upload(page.getByText(/Drag & drop or click to browse/i), join(FILES, "Acme Electronics Q4.xlsx"), "file");
      await page.getByText(/Preview \(first/i).waitFor();
      act.mark("preview");
      await act.wait(500);
      await act.scroll(420, { x: 700, y: 600 }, "to-preview");
      await act.spot("stats", page.getByText(/^Rows$/).locator("xpath=ancestor::div[contains(@class,'grid')][1]"));
      await act.spot("preview", page.locator("table").first());
      await act.wait(2500);
      await act.click(page.getByRole("button", { name: /Continue to Enrichment/i }), "continue");
      await page.waitForURL(/catalog-intelligence\/[0-9a-f-]{8,}/, { timeout: 120_000 });
      act.mark("opened");
      saveWorkspaces({ acmeProject: { id: page.url().split("/").pop(), name: "Acme Electronics Q4" } });
      await settle(page, 3000);
      act.mark("project");
      await act.wait(2500);
    });
  }
} finally {
  await browser.close();
}
void loadWorkspaces;
