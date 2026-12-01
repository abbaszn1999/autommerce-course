// Probe: does the saved login still open the app? Prints only domains, URLs and titles (never cookie values).
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const out = path.join(here, "out", "promo2");
fs.mkdirSync(out, { recursive: true });

for (const name of ["state.json", "workspace.json", "lesson-project.json"]) {
  const file = path.join(here, ".auth", name);
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  const domains = [...new Set((raw.cookies ?? []).map((c) => c.domain))];
  const origins = (raw.origins ?? []).map((o) => o.origin);
  console.log(name, "keys:", Object.keys(raw).join(","), "| cookie domains:", domains.join(", ") || "-", "| origins:", origins.join(", ") || "-");
}

const base = process.argv[2] || "https://data-enrichment-ai.onrender.com";
const browser = await chromium.launch();
const ctx = await browser.newContext({ storageState: path.join(here, ".auth", "state.json"), viewport: { width: 1600, height: 900 } });
const page = await ctx.newPage();
try {
  await page.goto(base + "/workspaces", { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForTimeout(6000);
  console.log("landed:", page.url(), "|", await page.title());
  await page.screenshot({ path: path.join(out, "probe.png") });
  const links = await page.$$eval("a[href^='/w/']", (as) => [...new Set(as.map((a) => a.getAttribute("href")))].slice(0, 12));
  console.log("workspace links:", links.join(" "));
} catch (e) {
  console.log("error:", String(e).slice(0, 300));
}
await browser.close();
