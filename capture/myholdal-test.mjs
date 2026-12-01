import { goto, loadProject, openSession, settle } from "./lib.mjs";
import { openTool } from "./workspace.mjs";
const sessionId = loadProject().myholdalCiSessionId;
const { browser, page } = await openSession();
try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await settle(page, 4000);
  const nt = page.getByRole("button", { name: /^New \(/ });
  if (await nt.count()) await nt.click();
  await openTool(page, "Enrichment");
  await page.waitForTimeout(800);
  const addBtn = page.getByRole("button", { name: /Add custom column/i });
  await addBtn.click();
  const nameInput = page.getByPlaceholder("Column name (e.g. Target Audience)");
  await nameInput.fill("Title");
  await nameInput.press("Enter");
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "out/qa/myholdal-test1.png" });
  await page.getByRole("button",{name:"Save",exact:true}).click(); await page.waitForTimeout(800); await page.screenshot({ path: "out/qa/myholdal-test2.png" }); console.log(await page.locator("div[role=dialog]").allInnerTexts());
} finally { await browser.close(); }

