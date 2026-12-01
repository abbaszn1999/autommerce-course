import { goto, openSession, settle } from "./lib.mjs";
import { chooseSources, openTool } from "./workspace.mjs";

const SESSION_ID = "c6b7a699-8b2f-407a-a4f3-da6c68d344be";
const { browser, page } = await openSession();

page.on("response", async (res) => {
  if (res.url().includes("/api/catalog-intelligence") && res.request().method() !== "GET") {
    const txt = await res.text().catch(() => "");
    console.log("POST/PATCH:", res.status(), res.request().method(), res.url(), txt.slice(0, 400));
  }
});

try {
  await goto(page, `/catalog-intelligence/${SESSION_ID}`);
  await page.getByRole("checkbox", { name: "Select this page" }).first().waitFor({ timeout: 60_000 });
  await settle(page, 2500);

  await openTool(page, "Categorize");
  await page.waitForTimeout(800);

  const catLabels = (await page.locator("label").allTextContents()).map((l) => l.trim().replace(/\s+/g, " "));
  const catSources = ["Product Name", "Brand", "Model", "Department", "Category", "Material & Dimensions", "Source URLs"].filter((name) =>
    catLabels.some((l) => new RegExp(`^${name}\\b`).test(l))
  );
  await chooseSources(page, catSources);

  const header = page.getByRole("checkbox", { name: "Select this page" }).first();
  if (!(await header.isChecked().catch(() => false))) await header.click();
  await page.waitForTimeout(500);

  const runCat = page.getByRole("button", { name: /^Categorize \d+ Rows?/ });
  console.log("Clicking:", await runCat.innerText());
  await runCat.click();
  await page.waitForTimeout(6000);
} finally {
  await browser.close();
}
