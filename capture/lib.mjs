// Shared helpers for capturing real app sessions: a logged-in page at a fixed
// 1600×900 viewport (2× pixels), screenshots with a manifest of named steps,
// and element boxes so the video's cursor clicks the real spot.
import { chromium } from "playwright";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const AUTH = join(here, ".auth");
export const FILES = join(here, "files");
export const { baseUrl: BASE_URL, slug: SLUG } = JSON.parse(readFileSync(join(AUTH, "workspace.json"), "utf8"));
export const VIEWPORT = { width: 1600, height: 900 };

const PROJECT_FILE = join(AUTH, "lesson-project.json");
export const loadProject = () => (existsSync(PROJECT_FILE) ? JSON.parse(readFileSync(PROJECT_FILE, "utf8")) : {});
export const saveProject = (data) => writeFileSync(PROJECT_FILE, JSON.stringify({ ...loadProject(), ...data }, null, 2));

/** Hides only presentation-sensitive chrome: the wallet and credit balance chips in the top bar. */
const CLEAN_CSS = `
  ::-webkit-scrollbar { display: none !important; }
  * { scrollbar-width: none !important; caret-color: transparent !important; }
  a[title="Wallet balance"] { visibility: hidden !important; }
  [data-capture-hide] { visibility: hidden !important; }
`;

export async function openSession() {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  const context = await browser.newContext({
    storageState: join(AUTH, "state.json"),
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    colorScheme: "light",
    acceptDownloads: true,
  });
  await context.addInitScript((css) => {
    const apply = () => {
      if (!document.head) return;
      if (!document.getElementById("__capture_css")) {
        const style = document.createElement("style");
        style.id = "__capture_css";
        style.textContent = css;
        document.head.appendChild(style);
      }
      // The credits chip links to /usage from the top bar; mark it so it hides too.
      for (const link of document.querySelectorAll('header a[href$="/usage"], a[href$="/usage"].rounded-md')) {
        if (/available|trial/i.test(link.textContent || "")) link.setAttribute("data-capture-hide", "");
      }
    };
    new MutationObserver(apply).observe(document, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", apply);
  }, CLEAN_CSS);
  const page = await context.newPage();
  return { browser, context, page };
}

/** Collects named screenshots and target boxes for one capture stage. */
export function recorder(stage) {
  const outDir = join(here, "..", "public", "captures", stage);
  mkdirSync(outDir, { recursive: true });
  const manifest = { stage, viewport: VIEWPORT, dpr: 2, steps: [] };
  const save = () => writeFileSync(join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
  return {
    outDir,
    /** Screenshot the page as step `name`; `targets` maps names to locators whose boxes are recorded. */
    async shot(page, name, targets = {}, note = "") {
      const boxes = {};
      for (const [key, locator] of Object.entries(targets)) {
        const box = await locator.boundingBox({ timeout: 3000 }).catch(() => null);
        if (box) boxes[key] = { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.width), h: Math.round(box.height) };
      }
      const file = `${String(manifest.steps.length + 1).padStart(2, "0")}-${name}.png`;
      await page.screenshot({ path: join(outDir, file) });
      manifest.steps.push({ name, file: `captures/${stage}/${file}`, url: page.url(), boxes, note });
      save();
      console.log(`  shot ${file}${Object.keys(boxes).length ? ` (${Object.keys(boxes).join(", ")})` : ""}`);
      return boxes;
    },
    data(key, value) {
      manifest[key] = value;
      save();
    },
  };
}

/** Waits for the app to settle after navigation or an action. */
export async function settle(page, ms = 1500) {
  await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => undefined);
  await page.waitForTimeout(ms);
}

export async function goto(page, path) {
  await page.goto(`${BASE_URL}/w/${SLUG}${path}`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await settle(page, 2200);
  if (page.url().includes("/login")) throw new Error("Session expired: run `node capture/login.mjs` again.");
}
