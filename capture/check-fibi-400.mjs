// Read-only: show what the messenger config request sends and why it returns 400.
import { BASE_URL, SLUG, openSession, settle } from "./lib.mjs";

const { browser, page } = await openSession();
try {
  page.on("response", async (r) => {
    if (!r.url().includes("/v1/messenger/widget/config")) return;
    let body = "";
    try {
      body = (await r.text()).slice(0, 500);
    } catch {}
    const req = r.request().postData() || "";
    // Redact personal values before printing the payload shape.
    const shape = req.replace(/("(?:email|name|userId|jwt|userHash)"\s*:\s*")[^"]*(")/g, "$1<redacted>$2").slice(0, 500);
    console.log(`${r.status()} body: ${body}\nrequest: ${shape}`);
  });
  await page.goto(`${BASE_URL}/w/${SLUG}`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await settle(page, 12000);
} finally {
  await browser.close();
}
