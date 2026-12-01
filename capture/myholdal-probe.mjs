import { goto, loadProject, openSession, settle } from "./lib.mjs";
const sessionId = loadProject().myholdalCiSessionId;
const { browser, page } = await openSession();
try {
  await goto(page, `/catalog-intelligence/${sessionId}`);
  await settle(page, 4000);
  const nt = page.getByRole("button", { name: /^New \(/ }); if (await nt.count()) await nt.click();
  const info = await page.evaluate(() => {
    const cb = [...document.querySelectorAll('input[type=checkbox],[role=checkbox]')];
    const el = cb[2]; let p = el; const chain = [];
    for (let i=0;i<6 && p;i++){ chain.push(p.tagName+"."+(p.getAttribute("role")||"")+"."+String(p.className).slice(0,60)+" text="+(p.innerText||"").slice(0,40).replace(/\n/g," ")); p = p.parentElement; }
    return { n: cb.length, chain };
  });
  console.log(JSON.stringify(info,null,1));
} finally { await browser.close(); }
