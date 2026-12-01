// 262BACH38.10621 has no official product page we can open, but the official image CDN serves its files by name.
// Probe the known slot names (as seen on the other products) and keep real, distinct images only.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const ref = "262BACH38.10621";
const key = ref.replace(".", "_");
const slots = [];
for (const t of ["L", "LH", "D", "P", "PH"]) for (let n = 1; n <= 12; n++) slots.push(`${t}_${n}`);
const seenHash = new Set();
const found = [];
for (const slot of slots) {
  const url = `https://www.bimbaylola.com/dw/image/v2/BDXG_PRD/on/demandware.static/-/Sites-byl-master-catalog/default/dw00000000/images/26/2/B/${key}_${slot}.jpg?sw=1200&sh=1800`;
  try {
    const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 Chrome/131 Safari/537.36", referer: "https://www.bimbaylola.com/" }, signal: AbortSignal.timeout(30000) });
    if (res.status !== 200) continue;
    const buf = Buffer.from(await res.arrayBuffer());
    const h = createHash("md5").update(buf).digest("hex");
    if (seenHash.has(h)) {
      console.log("dup", slot);
      continue;
    }
    seenHash.add(h);
    found.push({ imageUrl: url, pageUrl: "https://www.bimbaylola.com/", base: `${key}_${slot}`, idx: Number(slot.split("_")[1]) });
    console.log("ok", slot, buf.length);
  } catch (e) {
    console.log("err", slot, e.message);
  }
}
const picked = JSON.parse(readFileSync("capture/files/myholdal-official-picked.json", "utf8"));
picked[ref] = found;
writeFileSync("capture/files/myholdal-official-picked.json", JSON.stringify(picked, null, 1));
console.log("saved", found.length);
