// Stage G4b (Lesson 03): Customize > Internal links, scrolled to the links
// widget under the product grid. Templates are clicked, never saved.
import { goto, openSession, recorder, settle } from "./lib.mjs";

const rec = recorder("g4b-links");
const { browser, page } = await openSession();
try {
  await goto(page, "/customize");
  await settle(page, 2500);
  await page.getByRole("tab", { name: "Internal links" }).or(page.getByRole("button", { name: "Internal links" })).first().click();
  await page.waitForTimeout(1500);
  const heading = page.getByText("Shop related", { exact: true }).last();
  for (const name of ["Image tiles", "Pills", "Circles", "Editorial"]) {
    await page.getByText(name, { exact: true }).first().click();
    await page.waitForTimeout(1300);
    await heading.scrollIntoViewIfNeeded().catch(() => undefined);
    await page.evaluate(() => window.scrollBy(0, -120));
    await page.waitForTimeout(900);
    const widget = heading.locator("xpath=ancestor::div[2]");
    await rec.shot(page, `links-${name.toLowerCase().replace(/\s+/g, "-")}`, {
      widget,
      heading,
      template: page.getByText(name, { exact: true }).first().locator("xpath=ancestor::*[self::button or @role='button'][1]"),
    });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
  }
  console.log("STAGE_G4B_DONE");
} finally {
  await browser.close();
}
