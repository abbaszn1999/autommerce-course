import { goto, loadProject, openSession, settle } from "./lib.mjs";
import { openTool } from "./workspace.mjs";
const sessionId = loadProject().myholdalCiSessionId;
const { browser, page } = await openSession();
try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await settle(page, 4000);
  const nt = page.getByRole("button", { name: /^New \(/ });
  if (await nt.count()) await nt.click();
  for (const tool of ["Source Finder","Image Finder","Categorize","Enrichment"]) {
    await openTool(page, tool);
    await page.waitForTimeout(1000);
    const vals = await page.locator("textarea").evaluateAll(els => els.map(e => e.value.slice(0,140).replace(/\s+/g," ")));
    const inputs = await page.locator("input[type=text]").evaluateAll(els => els.map(e => e.value).filter(Boolean));
    console.log(`\n== ${tool}\nTEXTAREAS(${vals.length}):`, JSON.stringify(vals), "\nINPUTS:", JSON.stringify(inputs.slice(0,15)));
    const body = await page.locator("aside, [class*=panel]").first().innerText().catch(()=> "");
    console.log("PANEL:", body.replace(/\s+/g," ").slice(0,900));
    await page.screenshot({ path: `out/qa/myholdal-verify-${tool.replace(/\W+/g,"-").toLowerCase()}.png` });
  }
} finally { await browser.close(); }
