// Builds before/after product page demos styled like pearlbrandsonline.com (WooCommerce), from the finished pearlbrands
// Catalog Intelligence + Products Gallery + Products Visualizer projects (capture/files/pearl/*.json).
// Images are downloaded and embedded as data URIs (resized JPEG) so each HTML is a single, email-ready file.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { chromium } from "playwright";

const ROWS = (process.env.ROWS || "1,3,12,15").split(",").map(Number);
const OUT = "out/pearl-demo";
const CACHE = join("capture/files/pearl", "img-cache");
mkdirSync(OUT, { recursive: true });
mkdirSync(CACHE, { recursive: true });
mkdirSync("out/qa", { recursive: true });

const picked = JSON.parse(readFileSync("capture/files/pearl/picked.json", "utf8"));
const ci = JSON.parse(readFileSync("capture/files/pearl/ci.json", "utf8"));
const gal = JSON.parse(readFileSync("capture/files/pearl/gal.json", "utf8"));
const viz = JSON.parse(readFileSync("capture/files/pearl/viz.json", "utf8"));
const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36" };

const decode = (s) => String(s ?? "").replace(/&#038;|&amp;/g, "&").replace(/&#8211;/g, "–").replace(/&#8217;/g, "’").replace(/&#8220;|&#8221;/g, '"').replace(/&nbsp;/g, " ");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = (h) => decode(String(h || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

async function fetchRetry(url, tries = 4) {
  let last;
  for (let i = 1; i <= tries; i += 1) {
    try {
      const res = await fetch(url, { headers: UA });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
      return res;
    } catch (err) {
      last = err;
      await new Promise((ok) => setTimeout(ok, 1500 * i));
    }
  }
  throw last;
}

const browser = await chromium.launch({ channel: "msedge", headless: true });
const worker = await browser.newPage();
await worker.goto("about:blank");

/** Downloads an image once, shrinks it (max 1100px JPEG) and returns a data: URI. */
async function embed(url) {
  const hash = createHash("sha1").update(url.split("?")[0]).digest("hex").slice(0, 14);
  const cacheFile = join(CACHE, `${hash}.txt`);
  if (existsSync(cacheFile)) return readFileSync(cacheFile, "utf8");
  const buf = Buffer.from(await (await fetchRetry(url)).arrayBuffer());
  const ext = (extname(new URL(url).pathname).replace(".", "") || "jpeg").toLowerCase();
  const mime = ext === "jpg" ? "jpeg" : ext;
  const uri = await worker.evaluate(
    async ({ b64, mime }) => {
      const img = new Image();
      await new Promise((ok, bad) => {
        img.onload = ok;
        img.onerror = bad;
        img.src = `data:image/${mime};base64,${b64}`;
      });
      const scale = Math.min(1, 1100 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * scale);
      c.height = Math.round(img.naturalHeight * scale);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", 0.82);
    },
    { b64: buf.toString("base64"), mime }
  );
  writeFileSync(cacheFile, uri);
  return uri;
}

const fmt = (n) => `${Number(n).toFixed(2)} $`;

async function liveProduct(url) {
  const slug = new URL(url).pathname.split("/").filter(Boolean).pop();
  const res = await fetchRetry(`https://pearlbrandsonline.com/wp-json/wc/store/v1/products?slug=${slug}`);
  return (await res.json())[0];
}

function firstSentences(text, n = 2) {
  const parts = text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]+/g) || [text];
  return parts.slice(0, n).join(" ").trim();
}

function page(d) {
  const faq = (d.faqs || [])
    .map((f, i) => `<details class="pb-faq" ${i === 0 ? "open" : ""}><summary>${esc(f.question)}</summary><div class="pb-faq-a">${esc(f.answer)}</div></details>`)
    .join("\n");
  const steps = String(d.gear || "")
    .split(/\n+/)
    .filter(Boolean)
    .map((l) => `<div class="pb-step">${esc(l.replace(/^\d+\.\s*/, ""))}</div>`)
    .join("\n");
  const thumbs = (list, cls) =>
    list.map((src, i) => `<button type="button" class="pb-thumb ${i === 0 ? "active" : ""}" data-src="${i}" onclick="pick(${i}, this, '${cls}')"><img src="${src}" alt="View ${i + 1}" /></button>`).join("");
  const sizeOpts = d.sizes.map((s) => `<option>${esc(s)}</option>`).join("");
  const beforeAttrs = d.beforeAttrs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(d.titleTag)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>
  :root { --ink:#111; --muted:#6b7280; --line:#e5e7eb; --soft:#f7f6f4; --gold:#a8864a; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:'Jost','Futura',Arial,sans-serif; font-size:15px; letter-spacing:.5px; color:#374151; background:#fff; line-height:1.6; }
  .demo-bar { position:sticky; top:0; z-index:9999; background:linear-gradient(90deg,#161326 0%,#2b1454 100%); color:#fff; padding:10px 24px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; box-shadow:0 4px 18px rgba(0,0,0,.22); font-size:13px; }
  .demo-pill { background:#a855f7; color:#fff; font-weight:700; font-size:11px; padding:3px 9px; border-radius:999px; letter-spacing:.06em; text-transform:uppercase; margin-right:10px; }
  .demo-toggle { display:inline-flex; background:rgba(255,255,255,.12); border-radius:999px; padding:3px; gap:4px; }
  .demo-toggle button { border:0; background:transparent; color:rgba(255,255,255,.8); font:600 12px 'Jost',sans-serif; padding:6px 16px; border-radius:999px; cursor:pointer; }
  .demo-toggle button.active { background:#fff; color:#1f1235; box-shadow:0 2px 8px rgba(0,0,0,.2); }
  .pb-top { background:#000; color:#fff; font-size:12px; font-weight:500; }
  .pb-top .row { max-width:1360px; margin:0 auto; padding:5px 28px; display:grid; grid-template-columns:1fr auto 1fr; }
  .pb-top .mid { text-align:center; } .pb-top .right { text-align:right; text-decoration:underline; font-size:11px; }
  .pb-wrap { max-width:1360px; margin:0 auto; padding:0 28px; }
  .pb-menu { display:flex; gap:26px; padding:22px 0 24px; font-size:12px; text-transform:uppercase; letter-spacing:.6px; color:#111; }
  .pb-nav { border-top:1px solid var(--line); border-bottom:1px solid var(--line); }
  .pb-nav .row { max-width:1360px; margin:0 auto; padding:0 28px; display:flex; align-items:center; gap:38px; }
  .pb-logo { font-weight:500; font-size:19px; letter-spacing:4px; color:#000; padding:24px 0; white-space:nowrap; }
  .pb-links { display:flex; flex-wrap:wrap; gap:14px 26px; font-size:14px; color:#222; flex:1; padding:14px 0; }
  .pb-icons { font-size:16px; letter-spacing:14px; color:#222; }
  .pb-main { padding:42px 0 72px; }
  .pb-grid { display:grid; grid-template-columns:47% 40%; gap:5%; justify-content:center; align-items:start; }
  @media (max-width:900px){ .pb-grid{grid-template-columns:1fr;} }
  .pb-gallery-main { position:relative; background:#fff; aspect-ratio:1/1; display:flex; align-items:center; justify-content:center; overflow:hidden; border:1px solid #f1f1f1; }
  .pb-gallery-main img { width:100%; height:100%; object-fit:contain; display:block; }
  .pb-zoom { position:absolute; top:14px; right:14px; width:36px; height:36px; border-radius:50%; background:#f3f4f6; display:flex; align-items:center; justify-content:center; font-size:14px; }
  .pb-badge { position:absolute; top:12px; left:12px; background:rgba(17,17,17,.86); color:#fff; font-size:11px; font-weight:600; padding:4px 10px; letter-spacing:.04em; }
  .pb-thumbs { display:grid; grid-template-columns:repeat(5,1fr); gap:10px; margin-top:10px; }
  .pb-thumb { border:1px solid var(--line); padding:0; background:#fff; cursor:pointer; aspect-ratio:1/1; overflow:hidden; }
  .pb-thumb.active, .pb-thumb:hover { border-color:#111; }
  .pb-thumb img { width:100%; height:100%; object-fit:cover; display:block; }
  .pb-brand { font-size:20px; font-weight:600; color:#000; margin:0 0 6px; }
  .pb-chip { display:inline-block; background:#f3e8ff; color:#6b21a8; border:1px solid #d8b4fe; font-size:11px; font-weight:600; padding:3px 9px; margin:0 0 12px; }
  .pb-title { font-size:20px; font-weight:400; color:#6b7280; margin:0 0 18px; line-height:1.35; }
  .pb-price { font-size:16px; font-weight:600; color:#111827; margin:0 0 18px; }
  .pb-pitch { font-size:15px; color:#444; margin:0 0 14px; }
  .pb-highlights { background:var(--soft); border-left:3px solid #000; padding:12px 18px; margin-bottom:18px; }
  .pb-highlights ul { margin:0; padding-left:18px; font-size:13.5px; }
  .pb-highlights li { margin-bottom:6px; } .pb-highlights li:last-child { margin-bottom:0; }
  .pb-label { font-size:13px; margin-bottom:6px; }
  .pb-select { width:100%; max-width:255px; height:44px; border:1px solid #d1d5db; padding:0 12px; font:400 13px 'Jost',sans-serif; margin-bottom:18px; background:#fff; }
  .pb-deliver { max-width:255px; border:1px solid #e5e7eb; background:#f9fafb; border-radius:6px; padding:10px 12px; font-size:12px; margin-bottom:18px; }
  .pb-deliver b { display:block; margin-bottom:4px; }
  .pb-qty { display:inline-flex; border:1px solid #d1d5db; border-radius:4px; height:34px; width:84px; align-items:center; justify-content:space-between; padding:0 10px; margin-bottom:18px; font-size:12px; color:#555; }
  .pb-cart { display:block; width:100%; max-width:255px; height:44px; background:#000; color:#fff; border:0; font:400 14px 'Jost',sans-serif; letter-spacing:.7px; text-transform:uppercase; cursor:pointer; margin-bottom:22px; }
  .pb-meta { font-size:12px; color:#374151; } .pb-meta div { margin-bottom:3px; } .pb-meta a { color:#111; font-weight:500; }
  .pb-tabs { margin-top:50px; max-width:980px; margin-left:auto; margin-right:auto; }
  .pb-tab-head { display:flex; gap:34px; border-bottom:1px solid var(--line); overflow-x:auto; }
  .pb-tab-btn { border:0; background:transparent; font:500 14px 'Jost',sans-serif; color:#111; padding:14px 6px; cursor:pointer; border-bottom:2px solid transparent; white-space:nowrap; margin-bottom:-1px; }
  .pb-tab-btn.active { border-bottom-color:#000; }
  .pb-panel { display:none; padding:30px 0; } .pb-panel.active { display:block; }
  .pb-specs table, .pb-attrs table { width:100%; border-collapse:collapse; font-size:14px; }
  .pb-specs th, .pb-specs td, .pb-attrs th, .pb-attrs td { padding:12px 16px; border-bottom:1px solid var(--line); text-align:left; }
  .pb-specs thead th { background:var(--soft); font-weight:600; }
  .pb-specs tbody td:first-child, .pb-attrs th { width:30%; font-weight:600; color:#111; }
  .pb-grid2 { display:grid; grid-template-columns:1.3fr 1fr; gap:24px; margin-top:28px; }
  @media (max-width:800px){ .pb-grid2{grid-template-columns:1fr;} }
  .pb-card { border:1px solid var(--line); padding:22px 24px; background:#fff; }
  .pb-card h3 { margin:0 0 12px; font-size:19px; font-weight:500; color:#111; letter-spacing:1px; }
  .pb-step { font-size:14px; margin-bottom:10px; padding-bottom:10px; border-bottom:1px dashed #e5e5e5; }
  .pb-step:last-child { border:0; margin:0; padding:0; }
  .pb-faq { border:1px solid var(--line); margin-bottom:10px; background:#fff; }
  .pb-faq summary { padding:15px 18px; font-weight:500; font-size:15px; cursor:pointer; list-style:none; display:flex; justify-content:space-between; }
  .pb-faq summary::after { content:"+"; font-size:18px; color:var(--gold); }
  .pb-faq[open] summary::after { content:"\\2212"; }
  .pb-faq-a { padding:12px 18px 16px; font-size:14px; color:#555; border-top:1px solid #f2f2f2; }
  .pb-foot { background:#000; color:#aaa; text-align:center; font-size:12px; padding:22px; }
  .mode-before .after-only { display:none !important; }
  .mode-after .before-only { display:none !important; }
</style>
</head>
<body class="mode-after">
<div class="demo-bar">
  <div><span class="demo-pill">Autommerce Demo</span>Pearl Brands product page transformation &mdash; <strong>${esc(d.sku)}</strong> (<a href="${d.liveUrl}" target="_blank" style="color:#d8b4fe">View live URL</a>)</div>
  <div class="demo-toggle">
    <button type="button" id="btn-before" onclick="setMode('before')">Before (current pearlbrandsonline.com)</button>
    <button type="button" id="btn-after" class="active" onclick="setMode('after')">After (Autommerce enriched)</button>
  </div>
</div>
<div class="pb-top"><div class="row"><span></span><span class="mid">Express Delivery Available in Beirut</span><span class="right">Sign In / Register</span></div></div>
<div class="pb-wrap"><div class="pb-menu"><span>Luxury</span><span>Women</span><span>Men</span><span>Kids</span><span>Beauty</span><span>Home</span><span>Jewelry</span><span>Concept Stores</span><span>Gift Cards</span></div></div>
<div class="pb-nav"><div class="row">
  <div class="pb-logo">PEARL BRANDS</div>
  <div class="pb-links"><span>New Arrivals</span><span>Bath &amp; Body &#9662;</span><span>Candle &#9662;</span><span>Diffuser &#9662;</span><span>Fragrance &#9662;</span><span>Haircare &#9662;</span><span>Home &#9662;</span><span>Home Fragrance &#9662;</span><span>Kits</span><span>Makeup &#9662;</span><span>Skincare &#9662;</span></div>
  <span class="pb-icons">&#9906; &#9711;</span>
</div></div>

<main class="pb-wrap pb-main">
  <div class="pb-grid">
    <div>
      <div class="pb-gallery-main">
        <span class="pb-zoom before-only">&#9906;</span>
        <span class="pb-badge after-only" id="badge">Autommerce AI Gallery &middot; 1 of ${d.afterImages.length}</span>
        <img id="main-img" src="${d.afterImages[0]}" alt="${esc(d.afterTitle)}" />
      </div>
      <div class="pb-thumbs after-only">${thumbs(d.afterImages, "after")}</div>
      ${d.beforeImages.length > 1 ? `<div class="pb-thumbs before-only">${thumbs(d.beforeImages, "before")}</div>` : ""}
    </div>
    <div>
      <div class="pb-brand before-only">${esc(d.brandName)}</div>
      <div class="pb-brand after-only">${esc(d.brandName)}</div>
      <div class="pb-chip after-only">SEO title tag: ${esc(d.titleTag)}</div>
      <h1 class="pb-title after-only">${esc(d.afterTitle)}</h1>
      <h1 class="pb-title before-only">${esc(d.beforeTitle)}</h1>
      <div class="pb-price">${esc(d.priceText)}</div>
      <div class="after-only">
        <p class="pb-pitch">${esc(d.pitch)}</p>
        <div class="pb-highlights">${d.highlightsHtml}</div>
      </div>
      ${d.sizes.length ? `<div class="pb-label">${esc(d.sizeLabel)}</div><select class="pb-select"><option>Choose an option</option>${sizeOpts}</select>` : ""}
      <div class="pb-deliver"><b>How would you like to receive this item?</b>&#9679; Delivery</div>
      <div class="pb-qty"><span>&minus;</span><span>1</span><span>+</span></div>
      <button type="button" class="pb-cart">Add to cart</button>
      <div class="pb-meta">
        <div>SKU: ${esc(d.sku)}</div>
        <div>Categories: <a>${esc(d.catsBefore)}</a></div>
        <div class="after-only">Department path: <a>${esc(d.categories)}</a></div>
      </div>
    </div>
  </div>

  <div class="pb-tabs">
    <div class="after-only">
      <div class="pb-tab-head">
        <button type="button" class="pb-tab-btn active" onclick="openTab(event,'t-story')">Description &amp; visual showcase</button>
        <button type="button" class="pb-tab-btn" onclick="openTab(event,'t-specs')">Specifications</button>
        <button type="button" class="pb-tab-btn" onclick="openTab(event,'t-style')">Style &amp; care guide</button>
        <button type="button" class="pb-tab-btn" onclick="openTab(event,'t-faq')">Buyer FAQs (${(d.faqs || []).length})</button>
      </div>
      <div id="t-story" class="pb-panel active">
        <div style="max-width:900px;margin:0 auto 34px"><h3 style="margin:0 0 10px;font-size:22px;font-weight:500;letter-spacing:1px">About this product</h3><p style="margin:0;font-size:16px;line-height:1.8;color:#333">${esc(d.description)}</p></div>
        <div style="margin:28px 0 36px">${d.vizHtml}</div>
        <div class="pb-grid2">
          <div class="pb-card"><h3>Style &amp; care guide</h3>${steps}</div>
          <div class="pb-card"><h3>Occasions &amp; gifting</h3><p style="margin:0;font-size:14.5px;color:#444">${esc(d.profile)}</p></div>
        </div>
      </div>
      <div id="t-specs" class="pb-panel"><div class="pb-specs" style="max-width:860px">${d.specsHtml}</div></div>
      <div id="t-style" class="pb-panel"><div class="pb-grid2"><div class="pb-card"><h3>Style &amp; care guide</h3>${steps}</div><div class="pb-card"><h3>Occasions &amp; gifting</h3><p style="margin:0;font-size:14.5px;color:#444">${esc(d.profile)}</p></div></div></div>
      <div id="t-faq" class="pb-panel"><div style="max-width:880px">${faq}</div></div>
    </div>
    <div class="before-only">
      <div class="pb-tab-head">
        <button type="button" class="pb-tab-btn active" onclick="openBefore(event,'b-desc')">Description</button>
        <button type="button" class="pb-tab-btn" onclick="openBefore(event,'b-info')">Additional information</button>
        <button type="button" class="pb-tab-btn" onclick="openBefore(event,'b-rev')">Reviews (0)</button>
      </div>
      <div id="b-desc" class="pb-panel active"><h3 style="margin:0 0 10px;font-weight:500">Description</h3><p style="color:#374151;font-size:14px;margin:0">${esc(d.beforeDescription)}</p></div>
      <div id="b-info" class="pb-panel"><div class="pb-attrs"><table>${beforeAttrs}</table></div></div>
      <div id="b-rev" class="pb-panel"><p style="color:#6b7280">There are no reviews yet.</p></div>
    </div>
  </div>
</main>
<div class="pb-foot">&copy; 2026 Pearl Brands &middot; Demo page generated with Autommerce</div>
<script>
  const afterImgs = ${JSON.stringify(d.afterImages)}; const beforeImgs = ${JSON.stringify(d.beforeImages)};
  function pick(i, btn, kind) {
    const list = kind === 'after' ? afterImgs : beforeImgs;
    document.getElementById('main-img').src = list[i];
    const badge = document.getElementById('badge');
    if (badge) badge.textContent = 'Autommerce AI Gallery \\u00b7 ' + (i + 1) + ' of ' + list.length;
    for (const el of btn.parentElement.querySelectorAll('.pb-thumb')) el.classList.remove('active');
    btn.classList.add('active');
  }
  function openTab(evt, id) {
    for (const p of document.querySelectorAll('.after-only .pb-panel')) p.classList.remove('active');
    for (const b of document.querySelectorAll('.after-only .pb-tab-btn')) b.classList.remove('active');
    document.getElementById(id).classList.add('active'); evt.currentTarget.classList.add('active');
  }
  function openBefore(evt, id) {
    for (const p of document.querySelectorAll('.before-only .pb-panel')) p.classList.remove('active');
    for (const b of document.querySelectorAll('.before-only .pb-tab-btn')) b.classList.remove('active');
    document.getElementById(id).classList.add('active'); evt.currentTarget.classList.add('active');
  }
  function setMode(mode) {
    document.body.className = 'mode-' + mode;
    document.getElementById('btn-before').classList.toggle('active', mode === 'before');
    document.getElementById('btn-after').classList.toggle('active', mode === 'after');
    document.getElementById('main-img').src = (mode === 'after' ? afterImgs : beforeImgs)[0];
  }
</script>
</body>
</html>`;
}

const written = [];
for (const n of ROWS) {
  const pick = picked[n - 1];
  const e = ci.project.rows[n - 1].enrichedData;
  const grow = gal.worksheet.rows[n - 1];
  const vrow = viz.worksheet.rows[n - 1];
  const live = await liveProduct(pick.url);

  const beforeImages = [];
  for (const img of (live.images || []).slice(0, 5)) beforeImages.push(await embed(img.src));
  if (!beforeImages.length) beforeImages.push(await embed(pick.image));
  const afterImages = [beforeImages[0]];
  for (const p of grow.galleryImagePaths || []) afterImages.push(await embed(gal.signedUrls[p] || p));

  let vizHtml = vrow.generatedDescription;
  for (const key of [...new Set([...vizHtml.matchAll(/vz-storage:([^"')\s]+)/g)].map((m) => m[1]))]) {
    const signed = viz.signedUrls?.[key];
    if (!signed) throw new Error(`No signed URL for ${key}`);
    vizHtml = vizHtml.replaceAll(`vz-storage:${key}`, await embed(signed));
  }

  const customKeys = Object.keys(e).filter((k) => k.startsWith("custom_"));
  const find = (re) => e[customKeys.find((k) => re.test(k))] || "";
  const desc = e.marketingDescription;
  const prices = live.prices || {};
  const minor = prices.currency_minor_unit ?? 0;
  const lo = Number(prices.price_range?.min_amount ?? prices.price) / 10 ** minor;
  const hi = Number(prices.price_range?.max_amount ?? prices.price) / 10 ** minor;
  const priceText = lo !== hi && Number.isFinite(hi) ? `${fmt(lo)}–${fmt(hi)}` : fmt(pick.price);
  const sizeAttr = (live.attributes || []).find((a) => /size/i.test(a.name));
  const brandAttr = (live.attributes || []).find((a) => /^brand$/i.test(a.name));
  const brandName = brandAttr?.terms?.[0]?.name ? decode(brandAttr.terms[0].name).replace(/\b([A-Z])([A-Z]+)\b/g, (_, a, b) => a + b.toLowerCase()) : pick.brand;

  const data = {
    sku: pick.sku,
    liveUrl: pick.url,
    brandName,
    priceText,
    categories: e.categories,
    catsBefore: (live.categories || []).map((c) => decode(c.name)).join(", "),
    beforeTitle: decode(live.name),
    beforeDescription: strip(live.description) || "(No product description on the current page)",
    beforeAttrs: (live.attributes || []).map((a) => [decode(a.name), (a.terms || []).map((t) => decode(t.name)).join(", ")]).filter(([, v]) => v),
    sizes: sizeAttr ? sizeAttr.terms.map((t) => decode(t.name)) : [],
    sizeLabel: sizeAttr ? decode(sizeAttr.name) : "",
    beforeImages,
    afterImages,
    titleTag: e.titleTag,
    afterTitle: e.titleTag.replace(/\s*\|\s*Pearl\s*Brands\.?$/i, ""),
    pitch: firstSentences(desc, 2),
    highlightsHtml: find(/highlights/),
    description: desc,
    specsHtml: e.productSpecifications,
    gear: find(/gear|style|care/),
    profile: find(/shopper|use_case|occasion|gift|profile/),
    faqs: e.faq,
    vizHtml,
  };
  const slug = pick.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60);
  const file = join(OUT, `pearl-demo-${String(n).padStart(2, "0")}-${slug}.html`);
  writeFileSync(file, page(data), "utf8");
  written.push({ n, file, name: pick.name });
  console.log("Wrote", file, `(${afterImages.length} gallery images, ${beforeImages.length} before images)`);
}

const pg = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1.5 });
try {
  for (const w of written) {
    await pg.goto(`file:///${join(process.cwd(), w.file).replace(/\\/g, "/")}`, { waitUntil: "load", timeout: 60_000 });
    await pg.waitForTimeout(2500);
    await pg.screenshot({ path: join("out/qa", `pearl-demo-${w.n}-after-top.png`) });
    await pg.evaluate(() => window.scrollTo(0, 900));
    await pg.waitForTimeout(800);
    await pg.screenshot({ path: join("out/qa", `pearl-demo-${w.n}-after-showcase.png`) });
    await pg.evaluate(() => window.scrollTo(0, 0));
    await pg.click("#btn-before");
    await pg.waitForTimeout(800);
    await pg.screenshot({ path: join("out/qa", `pearl-demo-${w.n}-before.png`) });
  }
} finally {
  await browser.close();
}
