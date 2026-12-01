import { readFileSync, writeFileSync } from "node:fs";
const picked = JSON.parse(readFileSync("capture/files/myholdal-official-picked.json", "utf8"));
const bad = [];
let ok = 0;
const jobs = [];
for (const [ref, list] of Object.entries(picked)) for (const i of list) jobs.push({ ref, ...i });
async function check(j) {
  try {
    const res = await fetch(j.imageUrl, { headers: { "user-agent": "Mozilla/5.0 Chrome/131 Safari/537.36", referer: "https://www.bimbaylola.com/" }, signal: AbortSignal.timeout(30000) });
    const buf = Buffer.from(await res.arrayBuffer());
    const type = res.headers.get("content-type") || "";
    if (res.status === 200 && type.startsWith("image/") && buf.length > 5000) ok++;
    else bad.push({ ref: j.ref, url: j.imageUrl, status: res.status, type, bytes: buf.length });
  } catch (e) {
    bad.push({ ref: j.ref, url: j.imageUrl, error: e.message });
  }
}
const queue = [...jobs];
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await check(queue.shift()); }));
console.log("images", jobs.length, "ok", ok, "bad", bad.length);
for (const b of bad) {
  const l = picked[b.ref];
  const i = l.findIndex((x) => x.imageUrl === b.url);
  if (i >= 0) l.splice(i, 1);
  console.log("  dropped", b.ref, b.status || b.error, b.bytes || "");
}
writeFileSync("capture/files/myholdal-official-picked.json", JSON.stringify(picked, null, 1));
