// Helpers for the Catalog Intelligence workspace (sidebar tools + grid).

export const rail = (page, name) => page.getByRole("button", { name, exact: true });

/** Opens a tool from the rail. Clicking the tool that is already open hides the panel, so check first. */
export async function openTool(page, name) {
  const button = rail(page, name);
  if ((await button.getAttribute("aria-pressed")) !== "true") await button.click();
  await page.getByRole("button", { name: "Hide settings panel" }).waitFor({ timeout: 15_000 });
  await page.waitForTimeout(700);
}

/** Source Columns: untick everything, then tick exactly `names` (original or AI columns). */
export async function chooseSources(page, names) {
  await page.getByRole("button", { name: "None", exact: true }).first().click();
  await page.waitForTimeout(250);
  for (const name of names) {
    const label = page.locator("label").filter({ hasText: new RegExp(`^\\s*${escape(name)}\\b`) }).first();
    await label.scrollIntoViewIfNeeded();
    await label.click();
    await page.waitForTimeout(200);
  }
}

/** For Lens: the picture column is a single pick. */
export async function pickSource(page, name) {
  const label = page.locator("label").filter({ hasText: new RegExp(`^\\s*${escape(name)}\\b`) }).first();
  await label.scrollIntoViewIfNeeded();
  await label.click();
  await page.waitForTimeout(400);
}

export const sourceLabel = (page, name) =>
  page.locator("label").filter({ hasText: new RegExp(`^\\s*${escape(name)}\\b`) }).first();

export async function selectAllRows(page) {
  const header = page.getByRole("checkbox", { name: "Select this page" }).first();
  if (!(await header.isChecked().catch(() => false))) await header.click();
  await page.waitForTimeout(500);
  return header;
}

/**
 * Clicks the run button and screenshots the run until it finishes (the run
 * button comes back). Returns the number of progress shots taken.
 */
export async function runAndWatch(page, rec, runButton, name, { everyMs = 7000, maxMs = 25 * 60_000 } = {}) {
  const label = (await runButton.innerText()).trim();
  await runButton.click();
  const started = Date.now();
  let shots = 0;
  await page.getByRole("button", { name: /^Stop$|Stop/ }).first().waitFor({ timeout: 60_000 }).catch(() => undefined);
  while (Date.now() - started < maxMs) {
    await page.waitForTimeout(everyMs);
    const running = await page.getByText(/Finding|Enriching\.\.\.|Categorizing\.\.\.|Stopping/).first().isVisible().catch(() => false);
    shots += 1;
    await rec.shot(page, `${name}-progress-${String(shots).padStart(2, "0")}`);
    if (!running) break;
  }
  console.log(`  ${name}: "${label}" finished in ${Math.round((Date.now() - started) / 1000)}s`);
  await page.waitForTimeout(2500);
  return shots;
}

/** Scrolls the sheet grid horizontally: "end" for the newest AI columns, or a pixel offset. */
export async function scrollGrid(page, to = "end") {
  await page.evaluate((target) => {
    const candidates = [...document.querySelectorAll("div")].filter(
      (el) => el.scrollWidth > el.clientWidth + 40 && /overflow|auto|scroll/.test(getComputedStyle(el).overflowX) && el.clientHeight > 300
    );
    const grid = candidates.sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0];
    if (!grid) return;
    grid.scrollTo({ left: target === "end" ? grid.scrollWidth : target, behavior: "instant" });
  }, to);
  await page.waitForTimeout(600);
}

/**
 * The "results" view a user makes: settings panel hidden, tools rail as icons,
 * sheet scrolled so the new AI columns fill the screen. Restores afterwards.
 */
export async function revealResults(page, rec, name, scrollTo = "end", targets = {}) {
  const hide = page.getByRole("button", { name: "Hide settings panel" });
  if (await hide.count()) await hide.click();
  const names = page.getByRole("button", { name: "Hide tool names" });
  if (await names.count()) await names.click();
  await page.waitForTimeout(700);
  await scrollGrid(page, scrollTo);
  const boxes = await rec.shot(page, name, targets);
  await scrollGrid(page, 0);
  const show = page.getByRole("button", { name: "Show tool names" });
  if (await show.count()) await show.click();
  await page.waitForTimeout(400);
  return boxes;
}

function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
