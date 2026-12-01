// Read-only: capture the Usage page's own API response and summarise credits per
// operation and per Catalog Intelligence tool (from each charge's details).
import { writeFileSync } from "node:fs";
import { goto, openSession } from "./lib.mjs";

const { browser, page } = await openSession();
const bodies = [];
page.on("response", async (res) => {
  if (/\/api\/credits\?workspaceId=/.test(res.url())) bodies.push(await res.json().catch(() => null));
});
try {
  await goto(page, "/usage");
  await page.waitForTimeout(3000);
} finally {
  await browser.close();
}
const data = bodies.filter(Boolean).at(-1);
writeFileSync("kb/usage-dump.json", JSON.stringify(data, null, 1));
const tx = data?.transactions ?? [];
console.log("transactions", tx.length, "keys", Object.keys(tx[0] ?? {}).join(","));
const groups = {};
for (const t of tx) {
  const amount = Math.abs(Number(t.amount ?? t.credits ?? 0));
  if (!amount || /topup|reset/.test(t.operation)) continue;
  const d = t.details ?? {};
  const tool = t.operation === "catalog_intelligence" ? `ci:${d.model ?? "?"}:${(d.enabledColumns ?? []).join("+") || d.tool || ""}` : t.operation;
  (groups[tool] ??= []).push(amount);
}
for (const [k, v] of Object.entries(groups).sort()) {
  v.sort((a, b) => a - b);
  const avg = v.reduce((a, b) => a + b, 0) / v.length;
  console.log(`${k.padEnd(60)} n=${String(v.length).padStart(3)} avg=${avg.toFixed(3)} median=${v[Math.floor(v.length / 2)].toFixed(3)} min=${v[0].toFixed(3)} max=${v.at(-1).toFixed(3)}`);
}
