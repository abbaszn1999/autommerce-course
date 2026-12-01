// Opens the pilot grid, scrolls to the Image URLs column and reports which thumbnails are "Image unavailable".
import { goto, loadProject, openSession, settle } from "./lib.mjs";
import { scrollGrid } from "./workspace.mjs";

const sessionId = loadProject().myholdalCiSessionId;
const { browser, page } = await openSession();
const failures = [];
page.on("requestfailed", (r) => /image-proxy|elpalacio|elcorte|md-fashion|lfmall|nuumi/.test(r.url()) && failures.push("FAILED " + r.failure()?.errorText + " " + r.url().slice(0, 140)));
page.on("response", (r) => {
  if (/image-proxy|elpalacio|elcorte|md-fashion|lfmall|nuumi/.test(r.url()) && r.status() >= 400) failures.push(r.status() + " " + r.url().slice(0, 160));
});
try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await settle(page, 4000);
  const nt = page.getByRole("button", { name: /^New \(/ });
  if (await nt.count()) await nt.click();
  const hide = page.getByRole("button", { name: "Hide settings panel" });
  if (await hide.count()) await hide.click();
  await page.waitForTimeout(800);
  // find the column offset of Image URLs
  for (const frac of [0.55, 0.7, 0.85, "end"]) {
    await scrollGrid(page, frac === "end" ? "end" : Math.round(frac * 9000));
    await page.waitForTimeout(2500);
    const n = await page.getByText("Image unavailable").count();
    const q = await page.getByText("QUICK MATCH").count();
    console.log("scroll", frac, "unavailable tiles:", n, "quick-match badges:", q);
    await page.screenshot({ path: `out/qa/myholdal-grid-${frac}.png` });
  }
  console.log(failures.slice(0, 40).join("\n"));
} finally {
  await browser.close();
}
