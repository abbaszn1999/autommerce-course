// Deletes the lesson's own demo classification project (by its exact name), so a
// fresh run doesn't leave a duplicate card. Touches nothing else.
import { goto, openSession } from "./lib.mjs";

const NAME = process.argv[2] ?? "Acme supplier photos · Q4";
const { browser, page } = await openSession();
try {
  await goto(page, "/image-classify");
  const cards = page.locator("article").filter({ has: page.locator("h3", { hasText: new RegExp(`^${NAME.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`) }) });
  const count = await cards.count();
  console.log("MATCHING_CARDS", count);
  if (count !== 1) throw new Error(`Expected exactly one "${NAME}" card, found ${count}; nothing deleted`);
  await cards.first().getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete permanently" }).click();
  await page.waitForTimeout(2500);
  console.log("REMAINING", JSON.stringify(await page.locator("article h3").allTextContents()));
} finally {
  await browser.close();
}
