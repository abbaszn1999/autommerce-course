// Read-only: open the signed-in app and check that the Featurebase messenger (Fibi) boots on its own.
import { BASE_URL, SLUG, openSession, settle } from "./lib.mjs";
import { mkdirSync } from "node:fs";

const out = "public/captures/kb-fibi";
mkdirSync(out, { recursive: true });
const { browser, page } = await openSession();
const logs = [];
let fibi = "";
page.on("console", (m) => {
  const t = m.text();
  if (/featurebase|messenger/i.test(t) && m.type() === "error") logs.push(`[${m.type()}] ${t.slice(0, 220)}`);
});
page.on("response", async (r) => {
  if (r.url().includes("/v1/messenger/widget/config")) {
    try {
      const j = await r.json();
      fibi = JSON.stringify({ status: r.status(), fibiEnabled: j?.messenger?.fibi?.enabled, name: j?.messenger?.fibi?.name, sources: j?.messenger?.fibi?.trainingDataSources });
    } catch {}
  }
});
try {
  await page.goto(`${BASE_URL}/w/${SLUG}`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await settle(page, 12000);
  console.log("config:", fibi || "none");
  console.log("errors:", logs);
  console.log(
    "nodes:",
    await page.evaluate(() => ["fb-messenger-root", "featurebase-messenger-container"].map((id) => `${id}=${!!document.getElementById(id)}`))
  );
  await page.screenshot({ path: `${out}/04-live-launcher.png` });
} finally {
  await browser.close();
}
