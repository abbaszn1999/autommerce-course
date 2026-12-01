import { goto, openSession } from "./lib.mjs";
const { browser, page } = await openSession();
try {
  await goto(page, "/catalog-intelligence");
  console.log("URL", page.url());
  const txt = (await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 400);
  console.log(txt);
  const projects = await page.evaluate(async () => {
    const r = await fetch("/api/catalog-intelligence/sessions?workspaceId=164c4c00-74b5-46fb-ae98-4265d6d40120").then((x) => x.text());
    return r.slice(0, 300);
  });
  console.log(projects);
} finally {
  await browser.close();
}
