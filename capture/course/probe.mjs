// Probe a workspace page: screenshot plus every visible interactive element (role, label, box).
// Usage: node capture/course/probe.mjs <slug> <path> <name> [steps.mjs]
//   steps.mjs (optional) default-exports async (page) => {} run before the dump.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT } from "./rec.mjs";
import { open, signedIn } from "./session.mjs";

const [slug, path, name, steps] = process.argv.slice(2);
const out = join(ROOT, "qa", "course", "probe");
mkdirSync(out, { recursive: true });
const { browser, page } = await signedIn();
try {
  await open(page, slug, path === "/" ? "" : path, 2500);
  if (steps) await (await import(pathToFileURL(resolve(steps)).href)).default(page);
  await page.screenshot({ path: join(out, `${name}.png`) });
  const items = await page.evaluate(() => {
    const vis = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 2 && r.height > 2 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && s.visibility !== "hidden" && s.display !== "none";
    };
    const sel = 'a, button, input, textarea, select, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="menuitem"], [role="option"], [role="combobox"], label, h1, h2, h3';
    return [...document.querySelectorAll(sel)].filter(vis).map((el) => {
      const r = el.getBoundingClientRect();
      const label = (el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.textContent || el.getAttribute("title") || "").trim().replace(/\s+/g, " ").slice(0, 70);
      return `${el.tagName.toLowerCase()}${el.getAttribute("role") ? `[${el.getAttribute("role")}]` : ""}${el.id ? `#${el.id}` : ""}${el.getAttribute("type") ? `(${el.getAttribute("type")})` : ""} [${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}] ${label}`;
    });
  });
  const agentIds = await page.evaluate(() =>
    [...document.querySelectorAll("[data-agent-id], [data-agent-col]")].map((el) => {
      const r = el.getBoundingClientRect();
      return `${el.dataset.agentId ? `id=${el.dataset.agentId}` : `col=${el.dataset.agentCol}`} [${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}] ${(el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 50)}`;
    }),
  );
  writeFileSync(join(out, `${name}.txt`), `${page.url()}\n${items.join("\n")}\n\n== data-agent\n${agentIds.join("\n")}\n`);
  console.log(`PROBE ${name}: ${items.length} elements -> qa/course/probe/${name}.txt / .png`);
} finally {
  await browser.close();
}
