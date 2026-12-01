// Reproduces the crash seen when opening a row preview, with console errors captured.
import { goto, loadProject, openSession } from "./lib.mjs";

const { sessionId } = loadProject();
const { browser, page } = await openSession();
const errors = [];
page.on("pageerror", (error) => errors.push(`PAGEERROR ${error.name}: ${error.message}\n${(error.stack || "").split("\n").slice(0, 8).join("\n")}`));
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(`CONSOLE ${msg.text().slice(0, 600)}`);
});

try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await page.waitForTimeout(2500);
  // The row-number cell of the first row (the "#" column shows 1..n).
  const rowNum = page.locator("tbody tr, [role=row]").first().locator("td, [role=cell]").filter({ hasText: /^\s*1\s*$/ }).first();
  console.log("rowNum cells:", await rowNum.count());
  const target = (await rowNum.count()) ? rowNum : page.getByText("1", { exact: true }).first();
  const box = await target.boundingBox();
  console.log("clicking", JSON.stringify(box));
  await target.click();
  await page.waitForTimeout(2500);
  const crashed = await page.getByText(/Application error/).count();
  console.log("crashed:", crashed > 0);
  await page.screenshot({ path: "out/debug-row-preview.png" });
} finally {
  console.log(errors.join("\n---\n") || "no errors");
  await browser.close();
}
