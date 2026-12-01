// Stage V3 (Lesson 02): Products Visualizer on the existing "paktat" project in
// ABC (no new project). Settings walk-through (the layout dialog is cancelled,
// branding is switched back off, the demo instruction is cleared afterwards),
// one run on rows 1-3 only, then the Showcase of the last two products.
import { goto, openSession, recorder, settle } from "./lib.mjs";

const PROJECT = "129e0a96-c47c-4f01-9917-2dac3b76c2f6";
const rec = recorder("v3-visualizer");
const { browser, page } = await openSession();
const INSTRUCTION = "Playful, parent-friendly tone. Mention the age range and safety. SEO keywords: kids toys, educational gift.";
const aside = () => page.locator("aside").first();
const dialog = () => page.locator("[role=dialog]").first();
const runButton = () => page.getByRole("button", { name: /^Generate( \(\d+\))?$/ });
const stopButton = () => page.getByRole("button", { name: /^(Stop|Stopping…)$/ });
const type = async (locator, text, name, targets, steps = 3) => {
  for (let i = 1; i <= steps; i += 1) {
    await locator.fill(text.slice(0, Math.round((text.length * i) / steps)));
    await rec.shot(page, `${name}-${i}`, targets);
  }
};

/** Opens the eye of row `index` (0-based), then walks the Showcase: hero, scroll, carousel swipes. */
async function showcase(index, name) {
  const eye = page.getByRole("button", { name: "Review AI description" }).nth(index);
  await eye.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await rec.shot(page, `${name}-row`, { eye, row: eye.locator("xpath=ancestor::tr[1]") });
  await eye.click();
  await dialog().waitFor();
  await page.waitForTimeout(4000);
  const frame = page.frameLocator("iframe[title='Generated description preview']");
  const iframe = page.locator("iframe[title='Generated description preview']");
  await rec.shot(page, `${name}-hero`, { dialog: dialog(), iframe, tabs: dialog().getByRole("tablist").first() });
  const height = await frame.locator("body").evaluate((b) => b.ownerDocument.scrollingElement.scrollHeight - b.ownerDocument.defaultView.innerHeight);
  for (const [i, y] of [[1, Math.round(height * 0.5)], [2, height]].entries()) {
    await frame.locator("body").evaluate((b, top) => b.ownerDocument.scrollingElement.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(1200);
    await rec.shot(page, `${name}-scroll-${i + 1}`, { dialog: dialog(), iframe });
  }
  const swipes = await frame.locator("body").evaluate((b) => {
    const strip = [...b.ownerDocument.querySelectorAll("*")].find((el) => getComputedStyle(el).scrollSnapType.startsWith("x"));
    if (!strip) return 0;
    strip.setAttribute("data-capture-strip", "");
    return Math.max(0, Math.ceil((strip.scrollWidth - strip.clientWidth) / (strip.clientWidth * 0.8)));
  });
  console.log(`  ${name}: iframe scroll ${height}px, carousel swipes ${swipes}`);
  for (let i = 1; i <= Math.min(3, swipes); i += 1) {
    await frame.locator("[data-capture-strip]").evaluate((el) => el.scrollBy({ left: el.clientWidth * 0.8, behavior: "instant" }));
    await page.waitForTimeout(1000);
    const strip = await frame.locator("[data-capture-strip]").boundingBox();
    const box = await iframe.boundingBox();
    await rec.shot(page, `${name}-swipe-${i}`, { dialog: dialog(), iframe }, strip && box ? JSON.stringify({ x: Math.round(box.x + strip.x), y: Math.round(box.y + strip.y), w: Math.round(strip.width), h: Math.round(strip.height) }) : "");
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(900);
}

try {
  await goto(page, "/products-visualizer");
  const card = page.locator("article, a, div").filter({ has: page.locator("h3", { hasText: /^paktat$/ }) }).last();
  await rec.shot(page, "list", { navItem: page.getByRole("link", { name: "Products Visualizer" }).first(), card, newProject: page.getByRole("button", { name: /New project/ }).first() });
  await page.locator("h3", { hasText: /^paktat$/ }).click();
  await page.waitForURL(/[?&]project=/, { timeout: 60_000 });
  await settle(page, 4000);
  await rec.shot(page, "open", { aside: aside(), grid: page.locator("table").first(), imageSelect: aside().locator("select").first() });

  const columns = aside().getByText("Column from worksheet").locator("xpath=ancestor::div[contains(@class,'rounded')][1]");
  await rec.shot(page, "columns", { imageSelect: aside().locator("select").first(), columns });

  const quality = aside().locator("section").filter({ has: page.getByRole("heading", { name: "Image quality" }) }).first();
  await quality.evaluate((el) => el.scrollIntoView({ block: "start" }));
  await page.waitForTimeout(600);
  const layoutButton = quality.getByRole("button").filter({ hasText: /Edit/ }).first();
  await rec.shot(page, "quality", { quality, standard: quality.getByRole("button", { name: "Standard", exact: true }), premium: quality.getByRole("button", { name: "Premium", exact: true }), layoutButton });

  // The layout dialog: everything here is a draft until Apply, and it is cancelled.
  await layoutButton.click();
  await dialog().waitFor();
  await page.waitForTimeout(1800);
  const rail = dialog().locator("aside");
  const layoutTargets = () => ({ dialog: dialog(), rail, toggle: dialog().getByRole("button", { name: "With images", exact: true }), stage: dialog().locator("div.flex-1").first(), cancel: dialog().getByRole("button", { name: "Cancel" }) });
  await rec.shot(page, "layout-zigzag", layoutTargets());
  await dialog().getByRole("button", { name: "With images", exact: true }).click();
  await page.waitForTimeout(1200);
  await rec.shot(page, "layout-zigzag-images", layoutTargets());
  for (const [id, label] of [["feature-grid", "Feature Grid"], ["carousel", "Carousel"], ["showcase", "Showcase"]]) {
    await rail.getByRole("button").filter({ hasText: label }).first().click();
    await page.waitForTimeout(1400);
    await rec.shot(page, `layout-${id}`, { ...layoutTargets(), item: rail.getByRole("button").filter({ hasText: label }).first() });
  }
  const more = dialog().getByRole("button", { name: "More images" });
  if (await more.isEnabled()) await more.click();
  else await dialog().getByRole("button", { name: "Fewer images" }).click();
  await page.waitForTimeout(900);
  await rec.shot(page, "layout-count", { ...layoutTargets(), more: dialog().getByRole("button", { name: "More images" }), fewer: dialog().getByRole("button", { name: "Fewer images" }) });
  const themeButton = dialog().getByRole("button").filter({ hasText: /^Theme/ }).first();
  await themeButton.click();
  await page.waitForTimeout(900);
  await rec.shot(page, "layout-themes", { ...layoutTargets(), themeButton, panel: dialog().getByText("Image theme").locator("xpath=ancestor::div[contains(@class,'absolute')][1]") });
  // Escape closes the theme panel or the whole dialog; either way nothing is applied.
  await page.keyboard.press("Escape");
  await page.waitForTimeout(1200);
  if (await dialog().isVisible().catch(() => false)) {
    await dialog().getByRole("button", { name: "Cancel" }).click({ timeout: 5000 }).catch(() => page.keyboard.press("Escape"));
  }
  await dialog().waitFor({ state: "detached", timeout: 10_000 }).catch(() => undefined);
  await page.waitForTimeout(600);

  const instructions = aside().locator("textarea").first();
  await instructions.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const original = await instructions.inputValue();
  await type(instructions, INSTRUCTION, "instruct", { instructions });
  const branding = aside().getByRole("switch", { name: "Toggle branding" });
  await branding.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const brandingWasOn = (await branding.getAttribute("aria-checked")) === "true";
  if (!brandingWasOn) await branding.click();
  await page.waitForTimeout(900);
  await rec.shot(page, "branding", { branding, panel: aside().getByText("Brand logo").locator("xpath=ancestor::div[contains(@class,'rounded-md')][1]") });
  if (!brandingWasOn) await branding.click();
  await page.waitForTimeout(1500);

  // One run on three samples only: rows 1-3.
  for (let i = 1; i <= 3; i += 1) await page.getByRole("checkbox", { name: `Select row ${i}`, exact: true }).check();
  await page.waitForTimeout(900);
  const label = (await runButton().textContent())?.trim();
  console.log("RUN_LABEL", label);
  if (label !== "Generate (3)") throw new Error(`Unexpected run button: ${label}`);
  await rec.shot(page, "rows-selected", { run: runButton(), firstRow: page.getByRole("checkbox", { name: "Select row 1", exact: true }) });
  const started = Date.now();
  await runButton().click();
  await stopButton().waitFor({ timeout: 90_000 });
  let n = 0;
  while (await stopButton().count()) {
    if (Date.now() - started > 25 * 60_000) throw new Error("Visualizer run did not finish in 25 minutes");
    await page.waitForTimeout(n < 6 ? 6000 : 15000);
    await rec.shot(page, `progress-${String(++n).padStart(2, "0")}`);
  }
  const seconds = Math.round((Date.now() - started) / 1000);
  rec.data("runSeconds", seconds);
  console.log(`VISUALIZED in ${seconds}s`);
  await settle(page, 3000);
  await rec.shot(page, "results", { grid: page.locator("table").first(), eye: page.getByRole("button", { name: "Review AI description" }).first() });

  // Leave the project's instruction as it was.
  await instructions.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await instructions.fill(original);
  await page.waitForTimeout(2500);

  await showcase(6, "robot");
  await showcase(7, "kitchen");
  console.log("STAGE_V3_DONE");
} finally {
  await browser.close();
}
