// Read-only probe of the existing "paktat" visualizer project: the page, the
// last rows, the robot's review dialog, and the layout dialog (cancelled).
import { mkdirSync } from "node:fs";
import { goto, openSession } from "./lib.mjs";

const OUT = "out/qa/probe";
mkdirSync(OUT, { recursive: true });
const PROJECT = "129e0a96-c47c-4f01-9917-2dac3b76c2f6";
const { browser, page } = await openSession();
const shot = (name) => page.screenshot({ path: `${OUT}/vz-${name}.png` });

try {
  await goto(page, `/products-visualizer?project=${PROJECT}`);
  await page.waitForTimeout(3000);
  await shot("open");
  const buttons = await page.locator("aside button, aside label").allTextContents();
  console.log("ASIDE", JSON.stringify(buttons.map((t) => t.trim()).filter(Boolean)));

  const eyes = page.getByRole("button", { name: "Review AI description" });
  console.log("EYES", await eyes.count());
  await eyes.last().scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await shot("bottom");

  await eyes.last().click();
  await page.locator("[role=dialog]").first().waitFor();
  await page.waitForTimeout(3500);
  await shot("robot-dialog");
  const frame = page.frameLocator("iframe[title='Generated description preview']");
  await frame.locator("body").evaluate((b) => b.ownerDocument.scrollingElement.scrollTo(0, 700)).catch((e) => console.log("scroll", e.message));
  await page.waitForTimeout(1200);
  await shot("robot-dialog-700");
  await frame.locator("body").evaluate((b) => b.ownerDocument.scrollingElement.scrollTo(0, 1500)).catch(() => undefined);
  await page.waitForTimeout(1200);
  await shot("robot-dialog-1500");
  const html = await frame.locator("body").evaluate((b) => b.ownerDocument.documentElement.scrollHeight).catch(() => -1);
  console.log("IFRAME_HEIGHT", html);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(800);

  const layout = page.getByRole("button", { name: /Layout/ }).first();
  console.log("LAYOUT_BTN", await layout.count(), await layout.textContent().catch(() => ""));
  await layout.click();
  await page.waitForTimeout(2500);
  await shot("layout-dialog");
  await page.getByRole("button", { name: "Cancel" }).last().click();
  await page.waitForTimeout(800);
  await shot("after-cancel");
} finally {
  await browser.close();
}
