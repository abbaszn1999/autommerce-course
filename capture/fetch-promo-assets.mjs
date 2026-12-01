// Downloads full-resolution product imagery for the promo: the AI-generated gallery shots
// (Supabase storage, read with the service key from the app .env, never printed) and the
// retailer photos the gallery scraped. Read-only. Output: public/promo/products/.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const env = Object.fromEntries(
  readFileSync("C:\\Users\\abbas\\Desktop\\projects\\Data entry\\.env", "utf8")
    .split(/\r?\n/)
    .filter((l) => /^[A-Z0-9_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")])
);
const base = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;
const out = join("public", "promo", "products");
mkdirSync(out, { recursive: true });

const rows = JSON.parse(readFileSync(process.argv[2], "utf8"));

async function fetchTo(url, file, headers = {}) {
  if (existsSync(file)) return "cached";
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0", ...headers } });
  if (!res.ok) return `HTTP ${res.status}`;
  const tmp = `${file}.src`;
  writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
  // Normalise everything (webp/avif/png) to high-quality JPEG or PNG for the renderer.
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", tmp, "-q:v", "2", file]);
  execFileSync("powershell", ["-NoProfile", "-Command", `Remove-Item -LiteralPath '${tmp}'`]);
  return "ok";
}

const manifest = [];
for (const row of rows) {
  const slug = row.slug;
  const paths = [row.main, ...(row.gallery ?? [])].filter(Boolean);
  for (const [i, p] of paths.entries()) {
    const file = join(out, `${slug}-${i}.jpg`);
    const isStorage = !/^https?:/.test(p);
    const url = isStorage ? `${base}/storage/v1/object/workspace-files/${p}` : p;
    const status = await fetchTo(url, file, isStorage ? { Authorization: `Bearer ${key}`, apikey: key } : {});
    manifest.push({ slug, i, kind: isStorage ? (i === 0 ? "generated-main" : "generated") : i === 0 ? "scraped-main" : "scraped", file: file.replace(/\\/g, "/").replace(/^public\//, ""), status });
    console.log(`${slug}-${i} ${isStorage ? "storage" : "web"} ${status}`);
  }
}
writeFileSync(join(out, "manifest.json"), JSON.stringify(manifest, null, 2));
