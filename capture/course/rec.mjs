// Course capture kit: a signed-in headless page on the live platform, recorded as real video
// (Chrome screencast at 2x pixels, rebuilt into a 30 fps MP4), plus a log of every pointer move,
// click and keystroke with the element's box, so the edit can draw the cursor and zoom on the
// exact spot. Privacy guards: the support widget is blocked, credit and plan figures are blurred,
// and a recording stops if any client name appears on the page.
//
// Sign-in reads DEMO_USER / DEMO_PASS from the environment (the Windows User scope is checked
// too, so a value set after this shell started still works). Values are never printed.
import { chromium } from "playwright";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(here, "..", "..");
export const BASE_URL = "https://platform.autommerce.com";
export const VIEWPORT = { width: 1600, height: 900 };
export const DPR = 2;
const AUTH = join(here, "..", ".auth");
const STATE = join(AUTH, "course-state.json");
const WORKSPACES = join(AUTH, "course-workspaces.json");

/** Names that must never appear in the course (client and prospect workspaces). */
const BLOCKED = [/waha/i, /katranji/i, /holdal/i, /kaystore/i, /zoughaib/i, /sports\s?experts/i, /pearl\s?brands/i, /hicart/i, /rundholz/i];

function userEnv(name) {
  if (process.env[name]) return process.env[name];
  if (process.platform !== "win32") return undefined;
  const r = spawnSync("powershell", ["-NoProfile", "-Command", `[Environment]::GetEnvironmentVariable('${name}','User')`], { encoding: "utf8" });
  const value = r.stdout.replace(/\r?\n$/, "");
  return value || undefined;
}

export const hasLogin = () => Boolean(userEnv("DEMO_USER") && userEnv("DEMO_PASS"));
/** The demo login, for typing into the form only; never log it. */
export const demoLogin = () => ({ email: userEnv("DEMO_USER"), password: userEnv("DEMO_PASS") });
export const loadWorkspaces = () => (existsSync(WORKSPACES) ? JSON.parse(readFileSync(WORKSPACES, "utf8")) : {});
export const saveWorkspaces = (data) => {
  mkdirSync(AUTH, { recursive: true });
  writeFileSync(WORKSPACES, JSON.stringify({ ...loadWorkspaces(), ...data }, null, 2));
};

const CLEAN_CSS = `
  ::-webkit-scrollbar { display: none !important; }
  * { scrollbar-width: none !important; }
  .welcome-gift-ticker { visibility: hidden !important; }
  [data-capture-blur] { filter: blur(7px) !important; }
  [data-capture-hide] { visibility: hidden !important; }
`;

/** Marks credit and plan figures for blurring; runs on every DOM change. */
function markSensitive() {
  const blur = (el) => el && !el.hasAttribute("data-capture-blur") && el.setAttribute("data-capture-blur", "");
  // Credit chips and the credits card link to Usage from the header and the sidebar (the plain "Usage" menu item stays sharp).
  for (const a of document.querySelectorAll('header a[href$="/usage"], aside a[href$="/usage"]')) {
    if (/\d|credit/i.test(a.textContent || "")) blur(a);
  }
  // Any figure that sits in a card whose label mentions credits or the plan.
  for (const label of document.querySelectorAll("p, span, h2, h3, div")) {
    if (label.children.length > 0) continue;
    const text = (label.textContent || "").trim();
    if (!/^(AI credits|Credits used|credits|Current plan|Plan)\b/i.test(text) && !/credits (available|remaining|until)/i.test(text)) continue;
    const card = label.closest('[class*="rounded"]');
    if (!card) continue;
    for (const fig of card.querySelectorAll('[class*="tabular-nums"], [class*="text-[22px]"], [class*="text-2xl"], [class*="text-3xl"]')) blur(fig);
  }
  // Account figures (Usage, Subscription): in any card that talks about the balance, the month's use
  // or the current plan, every figure and the plan's name are blurred. Public plan cards stay sharp.
  const PLAN = /^(Core|Growth|Pro|Enterprise)( Plan)?$/i;
  const ACCOUNT = /credits remaining|used this month|bonus credits|^current plan$|^used \((month|all time)\)$|^ai operations$|^avg \/ op$|^monthly credits$|^price$/i;
  for (const label of document.querySelectorAll("p, span, h2, h3, h4, div")) {
    if (label.children.length > 0 || !ACCOUNT.test((label.textContent || "").trim())) continue;
    const card = label.closest('[class*="rounded-2xl"], [class*="rounded-xl"], [class*="rounded-3xl"]') || label.closest('[class*="rounded"]');
    if (!card) continue;
    for (const leaf of card.querySelectorAll("p, span, div, h2, h3, h4")) {
      if (leaf.children.length > 0) continue;
      const t = (leaf.textContent || "").trim();
      if (/\d/.test(t) || PLAN.test(t) || /credits remaining|bonus/i.test(t)) blur(leaf);
    }
  }
  for (const b of document.querySelectorAll("button")) if (/^\s*Current Plan\s*$/i.test(b.textContent || "")) blur(b);
  for (const el of document.querySelectorAll("[data-capture-blur-text]")) blur(el);
  // Credit amounts written inline ("33.741 credits · 30d"), the "Where credits went" legend, and the
  // owner's email address (any address except the reserved example.com ones used on camera).
  for (const leaf of document.querySelectorAll("p, span, div, a, li, td")) {
    if (leaf.children.length > 0) continue;
    const t = (leaf.textContent || "").trim();
    if (/\d[\d.,]*\s*credits?\b/i.test(t)) blur(leaf);
    if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(t) && !/@example\.com/i.test(t)) blur(leaf);
  }
  for (const label of document.querySelectorAll("p, span, div, h3")) {
    if (label.children.length > 0 || !/^Where credits went/i.test((label.textContent || "").trim())) continue;
    const box = label.parentElement;
    const own = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("");
    if (box) for (const el of box.querySelectorAll("span, p, div")) if (el !== label && /\d/.test(own(el))) blur(el);
  }
  // Tables with a Credits column (the Usage transaction log): every amount in that column.
  for (const table of document.querySelectorAll("table")) {
    const heads = [...table.querySelectorAll("thead th")];
    const i = heads.findIndex((th) => /^\s*credits\s*$/i.test(th.textContent || ""));
    if (i < 0) continue;
    for (const row of table.querySelectorAll("tbody tr")) blur(row.children[i]);
  }
  // Agent chat lines that quote the balance ("Credits left: 7,368.27 ..."); cost estimates stay sharp.
  for (const p of document.querySelectorAll("p, li, td")) {
    const t = p.textContent || "";
    if (/(credits left|credit balance|your balance|balance:|credits available|available credits)[^.\n]{0,40}\d/i.test(t) || /\d[\d,.]*\s*(AI )?credits (left|remaining|available)/i.test(t)) blur(p);
  }
}

/** A fresh browser on the live platform, signed in as the demo user. */
export async function openSession({ signedIn = true } = {}) {
  // Windows: Microsoft Edge. Linux/cloud: Playwright's bundled Chromium (npx playwright install chromium).
  const browser = await chromium.launch(process.platform === "win32" ? { channel: "msedge", headless: true } : { headless: true });
  const context = await browser.newContext({
    storageState: signedIn && existsSync(STATE) ? STATE : undefined,
    viewport: VIEWPORT,
    deviceScaleFactor: DPR,
    colorScheme: "light",
    acceptDownloads: true,
  });
  // The support chat is being retired; never load it into the course.
  await context.route(/featurebase\.app|\/api\/featurebase\//, (route) => route.abort());
  // Never load a client workspace: pages, prefetches and server-component fetches under /w/<slug>
  // are refused unless the slug is a demo workspace.
  await context.route(
    (url) => url.origin === BASE_URL && /^\/w\/[^/]+/.test(url.pathname),
    (route) => {
      const slug = new URL(route.request().url()).pathname.split("/")[2];
      return demoSlugs().has(slug) ? route.fallback() : route.abort("blockedbyclient");
    }
  );
  const init = (css, mark) => {
    const apply = () => {
      if (document.head && !document.getElementById("__capture_css")) {
        const style = document.createElement("style");
        style.id = "__capture_css";
        style.textContent = css;
        document.head.appendChild(style);
      }
      if (document.body) mark();
    };
    new MutationObserver(apply).observe(document, { childList: true, subtree: true, characterData: true });
    document.addEventListener("DOMContentLoaded", apply);
  };
  await context.addInitScript({ content: `(${init})(${JSON.stringify(CLEAN_CSS)}, ${markSensitive});` });
  const page = await context.newPage();
  page.setDefaultTimeout(30_000);
  return { browser, context, page };
}

/** Signs in through the real form (used by the lesson itself and to refresh the saved session). */
export async function signIn(page, { onType } = {}) {
  const email = userEnv("DEMO_USER");
  const password = userEnv("DEMO_PASS");
  if (!email || !password) throw new Error("DEMO_USER / DEMO_PASS are not set");
  await page.goto(`${BASE_URL}/login`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await page.locator("#email").waitFor();
  if (onType) {
    await onType({ email, password });
  } else {
    await page.locator("#email").fill(email);
    await page.locator("#password").fill(password);
    await page.locator('button[type="submit"]').click();
  }
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 90_000 });
  await settle(page, 2500);
  mkdirSync(AUTH, { recursive: true });
  await page.context().storageState({ path: STATE });
}

export async function settle(page, ms = 1200) {
  await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => undefined);
  await page.waitForTimeout(ms);
}

/**
 * Throws if client data could be on screen. The owner allows other workspace names on the
 * Workspaces page and in the workspace switcher only; anywhere else, a blocked name, or any
 * workspace that is not a demo one, stops the recording.
 */
export async function guard(page) {
  const path = new URL(page.url()).pathname;
  if (path === "/workspaces") return;
  const slug = path.match(/^\/w\/([^/]+)/)?.[1];
  if (slug && !demoSlugs().has(slug)) throw new Error(`Not a demo workspace (${slug}); recording stopped.`);
  const text = await page
    .evaluate(() => {
      const skip = [...document.querySelectorAll('[role="menu"], [data-radix-popper-content-wrapper]')];
      const all = document.body.innerText;
      return skip.reduce((t, el) => t.replace(el.innerText, ""), all);
    })
    .catch(() => "");
  const hit = BLOCKED.find((re) => re.test(text));
  if (hit) throw new Error(`Blocked name on screen (${hit}); recording stopped. URL: ${page.url()}`);
}

/** Workspaces the course may open: the demo ones it creates. */
export const DEMO_SLUGS = ["acme-electronics", "northline-apparel"];
const demoSlugs = () => new Set([...DEMO_SLUGS, ...Object.values(loadWorkspaces()).map((w) => w.slug)]);

const box = async (locator) => {
  const b = await locator.boundingBox({ timeout: 10_000 }).catch(() => null);
  return b ? { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } : null;
};

/**
 * Records one stage: real video of the page plus a timed log of what was done.
 * Output: public/captures/course/<stage>/video.mp4 and src/course/captures/<stage>.json.
 */
export async function record(page, stage, script) {
  const tmp = join(ROOT, "capture", "course", ".frames", stage);
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    const file = join(tmp, `${String(frames.length).padStart(6, "0")}.jpg`);
    writeFileSync(file, Buffer.from(data, "base64"));
    frames.push({ file, t: metadata.timestamp });
    cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => undefined);
  });
  const events = [];
  const now = () => Date.now() / 1000;
  let pointer = { x: VIEWPORT.width * 0.62, y: VIEWPORT.height * 0.78 };

  /** Glides the real mouse to a point in real time, eased, so hover states land when the drawn cursor arrives. */
  const glide = async (x, y, ms = 650) => {
    const from = pointer;
    const t0 = Date.now();
    for (;;) {
      const p = Math.min(1, (Date.now() - t0) / ms);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      await page.mouse.move(from.x + (x - from.x) * e, from.y + (y - from.y) * e);
      if (p >= 1) break;
      await page.waitForTimeout(16);
    }
    pointer = { x, y };
  };
  const act = {
    page,
    mark: (name, extra = {}) => events.push({ t: now(), type: "mark", name, ...extra }),
    wait: (ms) => page.waitForTimeout(ms),
    settle: (ms) => settle(page, ms),
    guard: () => guard(page),
    box,
    /** Logs a region to call out later (no pointer move). */
    async spot(name, locator) {
      events.push({ t: now(), type: "spot", name, box: await box(locator) });
    },
    async move(locator, name = "") {
      await locator.scrollIntoViewIfNeeded().catch(() => undefined);
      const b = await box(locator);
      if (!b) throw new Error(`Not found: ${name || locator}`);
      events.push({ t: now(), type: "move", name, box: b, from: pointer, ms: 650 });
      await glide(b.x + b.w / 2, b.y + b.h / 2);
    },
    async click(locator, name = "", { hold = 350 } = {}) {
      await locator.scrollIntoViewIfNeeded().catch(() => undefined);
      const b = await box(locator);
      if (!b) throw new Error(`Not found: ${name || locator}`);
      events.push({ t: now(), type: "move", name, box: b, from: pointer, ms: 650 });
      await glide(b.x + b.w / 2, b.y + b.h / 2);
      await page.waitForTimeout(120);
      events.push({ t: now(), type: "click", name, box: b, x: b.x + b.w / 2, y: b.y + b.h / 2 });
      await page.mouse.click(b.x + b.w / 2, b.y + b.h / 2);
      await page.waitForTimeout(hold);
    },
    /** Clicks something that opens a file picker and answers it with `file`. */
    async upload(locator, file, name = "") {
      const chooser = page.waitForEvent("filechooser", { timeout: 15_000 });
      await act.click(locator, name);
      await (await chooser).setFiles(file);
    },
    /** Moves to a native <select> and picks an option (the native list itself never renders headless). */
    async select(locator, value, name = "") {
      await act.move(locator, name);
      events.push({ t: now(), type: "click", name, box: await box(locator), x: pointer.x, y: pointer.y });
      await locator.selectOption(value);
      await page.waitForTimeout(350);
    },
    /** Scrolls the wheel over a point (logged so the edit knows the page moved). */
    async scroll(dy, at = pointer, name = "") {
      if (at !== pointer) await glide(at.x, at.y, 400);
      events.push({ t: now(), type: "mark", name: name || "scroll" });
      const steps = Math.max(1, Math.round(Math.abs(dy) / 120));
      for (let i = 0; i < steps; i += 1) {
        await page.mouse.wheel(0, Math.sign(dy) * Math.min(120, Math.abs(dy)));
        await page.waitForTimeout(40);
      }
      await page.waitForTimeout(500);
    },
    /** Presses on a locator and drags by (dx, dy) or onto another locator, slowly enough to watch. */
    async drag(locator, to, name = "") {
      await act.move(locator, name);
      const b = await box(locator);
      const tb = typeof to === "object" && "dx" in to ? null : await box(to);
      const x = tb ? tb.x + tb.w / 2 : b.x + b.w / 2 + to.dx;
      const y = tb ? tb.y + tb.h / 2 : b.y + b.h / 2 + to.dy;
      events.push({ t: now(), type: "click", name: `${name}:down`, box: b, x: pointer.x, y: pointer.y });
      await page.mouse.down();
      await page.waitForTimeout(150);
      events.push({ t: now(), type: "move", name: `${name}:drag`, box: { x: x - 2, y: y - 2, w: 4, h: 4 }, from: pointer, ms: 900 });
      await glide(x, y, 900);
      await page.waitForTimeout(150);
      await page.mouse.up();
      events.push({ t: now(), type: "mark", name: `${name}:up`, x, y });
      await page.waitForTimeout(400);
    },
    /** Presses a key (or chord), logged. */
    async press(key, name = "") {
      events.push({ t: now(), type: "mark", name: name || `key:${key}` });
      await page.keyboard.press(key);
      await page.waitForTimeout(250);
    },
    /** Types like a person; `secret` text is typed but never logged. */
    async type(locator, text, { name = "", delay = 55, secret = false } = {}) {
      const b = await box(locator);
      events.push({ t: now(), type: "type", name, box: b, chars: secret ? text.length : text });
      await locator.pressSequentially(text, { delay });
      events.push({ t: now(), type: "typed", name });
    },
  };

  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: VIEWPORT.width * DPR, maxHeight: VIEWPORT.height * DPR, everyNthFrame: 1 });
  const started = now();
  events.push({ t: started, type: "start" });
  try {
    await script(act);
    await page.waitForTimeout(800);
  } finally {
    events.push({ t: now(), type: "end" });
    await cdp.send("Page.stopScreencast").catch(() => undefined);
    await page.waitForTimeout(300);
  }
  if (frames.length === 0) throw new Error("No frames recorded");

  // Rebuild a constant 30 fps video: each frame holds until the next one arrives.
  const t0 = Math.min(started, frames[0].t);
  const end = events[events.length - 1].t;
  const list = ["ffconcat version 1.0"];
  frames.forEach((f, i) => {
    const next = i + 1 < frames.length ? frames[i + 1].t : end;
    const lead = i === 0 ? f.t - t0 : 0;
    list.push(`file '${f.file.replace(/\\/g, "/")}'`, `duration ${Math.max(0.001, next - f.t + lead).toFixed(4)}`);
  });
  list.push(`file '${frames[frames.length - 1].file.replace(/\\/g, "/")}'`);
  writeFileSync(join(tmp, "list.ffconcat"), list.join("\n"));
  const outDir = join(ROOT, "public", "captures", "course", stage);
  mkdirSync(outDir, { recursive: true });
  const video = join(outDir, "video.mp4");
  const ff = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(tmp, "list.ffconcat"),
      "-vf", `fps=30,scale=${VIEWPORT.width * DPR}:${VIEWPORT.height * DPR}:flags=lanczos,format=yuv420p`,
      "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-g", "30", "-movflags", "+faststart", video],
    { encoding: "utf8" }
  );
  if (ff.status !== 0) throw new Error(`ffmpeg failed: ${ff.stderr.slice(-400)}`);
  const duration = end - t0;
  const log = {
    stage,
    video: `captures/course/${stage}/video.mp4`,
    viewport: VIEWPORT,
    duration: Math.round(duration * 1000) / 1000,
    frames: frames.length,
    events: events.map((e) => ({ ...e, t: Math.round((e.t - t0) * 1000) / 1000 })),
  };
  const logDir = join(ROOT, "src", "course", "captures");
  mkdirSync(logDir, { recursive: true });
  writeFileSync(join(logDir, `${stage}.json`), JSON.stringify(log, null, 1) + "\n");
  rmSync(tmp, { recursive: true, force: true });
  console.log(`RECORDED ${stage}: ${duration.toFixed(1)}s, ${frames.length} frames, ${events.length} events`);
  return log;
}
