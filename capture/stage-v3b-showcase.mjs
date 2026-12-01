// Stage V3b (Lesson 02): the Showcase of the last two "paktat" products, read-only:
// open the eye, scroll inside the preview with the mouse wheel, swipe the carousel.
import { goto, openSession, recorder, settle } from "./lib.mjs";

const PROJECT = "129e0a96-c47c-4f01-9917-2dac3b76c2f6";
const rec = recorder("v3b-showcase");
const { browser, page } = await openSession();
const dialog = () => page.locator("[role=dialog]").first();
const IFRAME = "iframe[title='Generated description preview']";

async function showcase(index, name) {
  const eye = page.getByRole("button", { name: "Review AI description" }).nth(index);
  await eye.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await rec.shot(page, `${name}-row`, { eye, row: eye.locator("xpath=ancestor::tr[1]") });
  await eye.click();
  await dialog().waitFor();
  await page.waitForTimeout(6000);
  const iframe = page.locator(IFRAME);
  const frame = page.frameLocator(IFRAME);
  const box = await iframe.boundingBox();
  await rec.shot(page, `${name}-hero`, { dialog: dialog(), iframe });

  const scrollTop = () => frame.locator("html").evaluate((el) => el.ownerDocument.scrollingElement.scrollTop);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  for (let i = 1; i <= 3; i += 1) {
    await page.mouse.wheel(0, 260);
    await page.waitForTimeout(1100);
    console.log(`  ${name} scroll ${i}: top=${await scrollTop()}`);
    await rec.shot(page, `${name}-scroll-${i}`, { dialog: dialog(), iframe });
  }

  // The carousel at the bottom: a horizontal scroll-snap strip.
  const strip = await frame.locator("html").evaluate((el) => {
    const found = [...el.ownerDocument.querySelectorAll("*")].find((node) => getComputedStyle(node).scrollSnapType.startsWith("x"));
    if (!found) return null;
    found.setAttribute("data-capture-strip", "");
    found.scrollIntoView({ block: "center" });
    const r = found.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height, max: found.scrollWidth - found.clientWidth };
  });
  await page.waitForTimeout(900);
  console.log(`  ${name} strip`, JSON.stringify(strip), "top", await scrollTop());
  if (strip) {
    const stripBox = { x: Math.round(box.x + strip.x), y: Math.round(box.y + strip.y), w: Math.round(strip.w), h: Math.round(strip.h) };
    await rec.shot(page, `${name}-carousel`, { dialog: dialog(), iframe }, JSON.stringify(stripBox));
    for (let i = 1; i <= 3; i += 1) {
      const left = await frame.locator("[data-capture-strip]").evaluate((el) => {
        el.scrollBy({ left: Math.ceil((el.scrollWidth - el.clientWidth) / 2), behavior: "instant" });
        return el.scrollLeft;
      });
      await page.waitForTimeout(1000);
      console.log(`  ${name} swipe ${i}: left=${left}/${strip.max}`);
      await rec.shot(page, `${name}-swipe-${i}`, { dialog: dialog(), iframe }, JSON.stringify(stripBox));
      if (left >= strip.max - 2) break;
    }
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(900);
}

try {
  await goto(page, `/products-visualizer?project=${PROJECT}`);
  await settle(page, 4000);
  await showcase(6, "robot");
  await showcase(7, "kitchen");
  console.log("STAGE_V3B_DONE");
} finally {
  await browser.close();
}
