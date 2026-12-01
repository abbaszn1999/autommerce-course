// Stage local images on a short-lived public host so Featurebase can copy them into
// its own storage when an article is saved (formatter "default"). Litterbox (1 hour)
// first, uguu.se (3 hours) as the fallback. Prints "<file>\t<url>" per file.
// Usage: node kb/stage-image.mjs <file> [<file> ...]
import { readFileSync } from "node:fs";
import { basename } from "node:path";

const blob = (file) => new Blob([readFileSync(file)], { type: file.endsWith(".png") ? "image/png" : "image/jpeg" });

async function litterbox(file) {
  const form = new FormData();
  form.append("reqtype", "fileupload");
  form.append("time", "1h");
  form.append("fileToUpload", blob(file), basename(file));
  const res = await fetch("https://litterbox.catbox.moe/resources/internals/api.php", { method: "POST", body: form });
  const url = (await res.text()).trim();
  if (!res.ok || !url.startsWith("https://")) throw new Error(`litterbox ${res.status}`);
  return url;
}

async function uguu(file) {
  const form = new FormData();
  form.append("files[]", blob(file), basename(file));
  const res = await fetch("https://uguu.se/upload", { method: "POST", body: form });
  const json = await res.json().catch(() => ({}));
  const url = json?.files?.[0]?.url;
  if (!res.ok || !url) throw new Error(`uguu ${res.status}`);
  return url;
}

/** The link must serve the image bytes themselves, not an HTML landing page. */
async function servesImage(url) {
  const res = await fetch(url);
  const head = Buffer.from(await res.arrayBuffer()).subarray(0, 4).toString("hex");
  return res.ok && (head.startsWith("ffd8") || head.startsWith("89504e47"));
}

for (const file of process.argv.slice(2)) {
  let url = null;
  const errors = [];
  for (const host of [litterbox, litterbox, uguu, uguu]) {
    try {
      const candidate = await host(file);
      if (!(await servesImage(candidate))) throw new Error(`${host.name} served non-image`);
      url = candidate;
      break;
    } catch (e) {
      errors.push(e.message);
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  if (!url) throw new Error(`${file}: ${errors.join(", ")}`);
  console.log(`${basename(file)}\t${url}`);
}
