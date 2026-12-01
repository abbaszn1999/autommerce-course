// Read-only probe: lists workspaces, and the Visual Intelligence projects in
// the lesson workspace and in ABC. Screenshots go to out/qa/probe.
import { mkdirSync } from "node:fs";
import { BASE_URL, SLUG, openSession, settle } from "./lib.mjs";

const OUT = "out/qa/probe";
mkdirSync(OUT, { recursive: true });
const { browser, page } = await openSession();

const visit = async (path, name) => {
  await page.goto(`${BASE_URL}${path}`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await settle(page, 2500);
  await page.screenshot({ path: `${OUT}/${name}.png` });
};

try {
  await visit("/workspaces", "workspaces");
  const workspaces = await page.locator("a[href^='/w/'], button").evaluateAll((els) =>
    els.map((el) => ({ text: (el.textContent || "").trim().slice(0, 60), href: el.getAttribute("href") })).filter((x) => x.text),
  );
  console.log("WORKSPACES", JSON.stringify(workspaces.filter((w) => w.href?.startsWith("/w/"))));

  const slugs = [SLUG];
  const abc = workspaces.find((w) => w.href?.startsWith("/w/") && /^ABC\b/i.test(w.text));
  if (abc) slugs.push(abc.href.split("/")[2]);
  for (const slug of slugs) {
    for (const tool of ["image-classify", "products-gallery", "products-visualizer"]) {
      await visit(`/w/${slug}/${tool}`, `${slug}-${tool}`);
      const cards = await page.locator("h3").allTextContents();
      console.log("LIST", slug, tool, JSON.stringify(cards));
    }
  }
} finally {
  await browser.close();
}
