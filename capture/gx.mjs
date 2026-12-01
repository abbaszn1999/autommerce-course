// Helpers for the Growth Engine (Market research) workspace, read-only.
import { goto, settle } from "./lib.mjs";

export const TABS = [
  [1, "Niches"],
  [2, "Catalog"],
  [3, "Seed terms"],
  [4, "Extract"],
  [5, "Collections"],
  [6, "On-page"],
  [7, "Content strategy"],
];

/** Opens the "test" project on its default (Extract) tab. */
export async function openTest(page) {
  await goto(page, "/market-research");
  await settle(page, 3500);
}

/** Clicks stage tab n whichever pane (brief chat view or full workspace) is showing. */
export async function openTab(page, n) {
  const label = TABS.find(([i]) => i === n)[1];
  await page.locator("[role=tab]").filter({ hasText: label }).first().waitFor({ state: "attached", timeout: 45_000 });
  for (let attempt = 0; attempt < 3; attempt += 1) {
    for (const pane of [".mr-pane-deep", "section.mr-pane-brief"]) {
      const tab = page.locator(`${pane} [role=tab]`).filter({ hasText: label }).first();
      if (!(await tab.count())) continue;
      try {
        await tab.click({ timeout: 5000 });
        await settle(page, 2200);
        return tab;
      } catch {
        /* the other pane is the visible one */
      }
    }
    await page.waitForTimeout(2500);
  }
  throw new Error(`Could not open tab ${n} ${label}`);
}

/** The visible stepper tab for n (for boxes). */
export async function tabBox(page, n) {
  const label = TABS.find(([i]) => i === n)[1];
  const all = page.locator("[role=tab]").filter({ hasText: label });
  const count = await all.count();
  for (let i = 0; i < count; i += 1) {
    const box = await all.nth(i).boundingBox();
    if (box && (await all.nth(i).isVisible())) {
      const top = await all.nth(i).evaluate((el) => {
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return el.contains(hit);
      });
      if (top) return all.nth(i);
    }
  }
  return all.last();
}
