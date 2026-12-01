// Builds the "supplier photo dump" for Lesson 02: the real product photos found
// for the eight Acme Electronics products, as JPEGs named the way suppliers send
// them (mostly by SKU, a few straight off the camera).
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SRC = JSON.parse(readFileSync("capture/files/photo-urls.json", "utf8"));
const OUT = "capture/files/supplier-photos";
const RAW = "capture/files/.photo-raw";
mkdirSync(OUT, { recursive: true });
mkdirSync(RAW, { recursive: true });

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36 Edg/130.0";
const bigger = (url) => url.replace(/odnHeight=\d+&odnWidth=\d+/, "odnHeight=900&odnWidth=900").replace(/s-l(500|640)\./, "s-l1600.");

// Every fifth photo keeps a camera name, so the AI groups it by what it shows.
let camera = 4810;
const results = [];
for (const [sku, urls] of Object.entries(SRC)) {
  let n = 0;
  for (const url of urls) {
    n += 1;
    const raw = join(RAW, `${sku}-${n}`);
    if (!existsSync(raw)) {
      const res = await fetch(bigger(url), { headers: { "User-Agent": UA, Accept: "image/avif,image/webp,image/*,*/*" } }).catch(() => null);
      if (!res?.ok) {
        console.log(`skip ${sku} #${n} (${res?.status ?? "network"})`);
        continue;
      }
      writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
    }
    const name = results.length % 5 === 3 ? `IMG_${camera++}.jpg` : `${sku}_${String(n).padStart(2, "0")}.jpg`;
    const out = join(OUT, name);
    const r = spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", raw, "-vf", "scale='min(1200,iw)':-2,format=yuvj420p", "-q:v", "3", "-frames:v", "1", "-update", "1", out]);
    if (r.status !== 0) {
      console.log(`convert failed ${sku} #${n}: ${r.stderr}`);
      rmSync(out, { force: true });
      continue;
    }
    results.push({ sku, name, url });
  }
}
writeFileSync(join(OUT, "..", "supplier-photos.json"), JSON.stringify(results, null, 2));
console.log(`PHOTOS ${results.length}`, Object.entries(results.reduce((a, r) => ({ ...a, [r.sku]: (a[r.sku] ?? 0) + 1 }), {})).map(([k, v]) => `${k}:${v}`).join(" "));
