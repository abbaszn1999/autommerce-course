// Builds before/after product page demos styled like zoughaibandco.com, from the finished zoughaib
// Catalog Intelligence + Products Gallery + Products Visualizer projects (capture/files/zoughaib/*.json).
// All images are downloaded next to the HTML so the pages keep working after signed URLs expire.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { chromium } from "playwright";

const ROWS = (process.env.ROWS || "1,2,10").split(",").map(Number);
const OUT = "out/zoughaib-demo";
const ASSETS = join(OUT, "assets");
mkdirSync(ASSETS, { recursive: true });

const picked = JSON.parse(readFileSync("capture/files/zoughaib/picked.json", "utf8"));
const candidates = JSON.parse(readFileSync("capture/files/zoughaib/candidates.json", "utf8"));
const ci = JSON.parse(readFileSync("capture/files/zoughaib/ci.json", "utf8"));
const gal = JSON.parse(readFileSync("capture/files/zoughaib/gal.json", "utf8"));
const viz = JSON.parse(readFileSync("capture/files/zoughaib/viz.json", "utf8"));
const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36" };

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Downloads a URL into assets/ once and returns the relative path used by the HTML. */
async function localize(url, ext) {
  const hash = createHash("sha1").update(url.split("?")[0]).digest("hex").slice(0, 14);
  let e = ext || extname(new URL(url).pathname) || ".jpg";
  if (e.length > 5) e = ".jpg";
  const file = join(ASSETS, `${hash}${e}`);
  if (!existsSync(file)) {
    const res = await fetch(url, { headers: UA });
    if (!res.ok) throw new Error(`Download failed ${res.status}: ${url}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return `assets/${hash}${e}`;
}

const money = (n) => `${Number(n).toLocaleString("en-US")} $`;

async function liveProduct(id) {
  const res = await fetch(`https://zoughaibandco.com/wp-json/wc/store/v1/products/${id}`, { headers: UA });
  return res.json();
}

function firstSentences(text, n = 2) {
  const parts = text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]+/g) || [text];
  return parts.slice(0, n).join(" ").trim();
}

function page(d) {
  const faq = d.faqs
    .map((f, i) => `<details class="zg-faq" ${i === 0 ? "open" : ""}><summary>${esc(f.question)}</summary><div class="zg-faq-a">${esc(f.answer)}</div></details>`)
    .join("\n");
  const steps = d.styling
    .split(/\n+/)
    .filter(Boolean)
    .map((l) => `<div class="zg-step">${esc(l.replace(/^\d+\.\s*/, ""))}</div>`)
    .join("\n");
  const thumbs = (list, cls) =>
    list.map((src, i) => `<button type="button" class="zg-thumb ${i === 0 ? "active" : ""}" onclick="pick('${src}', this, '${cls}')"><img src="${src}" alt="View ${i + 1}" /></button>`).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(d.titleTag)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&family=Cormorant+Garamond:wght@500;600&display=swap" rel="stylesheet">
<style>
  :root { --ink:#111; --muted:#6b6b6b; --line:#e8e8e8; --soft:#f7f6f4; --accent:#b08a4a; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:'Jost',Arial,Helvetica,sans-serif; color:#222; background:#fff; line-height:1.6; }
  .demo-bar { position:sticky; top:0; z-index:9999; background:linear-gradient(90deg,#161326 0%,#2b1454 100%); color:#fff; padding:10px 24px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; box-shadow:0 4px 18px rgba(0,0,0,.22); font-size:13px; }
  .demo-pill { background:#a855f7; color:#fff; font-weight:700; font-size:11px; padding:3px 9px; border-radius:999px; letter-spacing:.06em; text-transform:uppercase; margin-right:10px; }
  .demo-toggle { display:inline-flex; background:rgba(255,255,255,.12); border-radius:999px; padding:3px; gap:4px; }
  .demo-toggle button { border:0; background:transparent; color:rgba(255,255,255,.8); font:600 12px 'Jost',sans-serif; padding:6px 16px; border-radius:999px; cursor:pointer; }
  .demo-toggle button.active { background:#fff; color:#1f1235; box-shadow:0 2px 8px rgba(0,0,0,.2); }
  .zg-wrap { max-width:1240px; margin:0 auto; padding:0 24px; }
  .zg-header { padding:22px 0 0; border-bottom:1px solid #d9d9d9; }
  .zg-header-row { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; }
  .zg-logo img { height:58px; display:block; margin:0 auto; }
  .zg-icons { justify-self:end; font-size:16px; letter-spacing:14px; color:#222; }
  .zg-nav { display:flex; justify-content:center; gap:30px; padding:18px 0 16px; font-size:11.5px; letter-spacing:.14em; text-transform:uppercase; font-weight:500; }
  .zg-nav a { color:#222; text-decoration:none; }
  .zg-main { padding:44px 0 72px; }
  .zg-grid { display:grid; grid-template-columns:52% 44%; gap:4%; align-items:start; }
  @media (max-width:900px){ .zg-grid{grid-template-columns:1fr;} }
  .zg-gallery-main { position:relative; background:#f4f3f1; aspect-ratio:1/1; display:flex; align-items:center; justify-content:center; overflow:hidden; }
  .zg-gallery-main img { width:100%; height:100%; object-fit:contain; display:block; }
  .zg-badge { position:absolute; top:12px; left:12px; background:rgba(17,17,17,.82); color:#fff; font-size:11px; font-weight:600; padding:4px 10px; letter-spacing:.05em; }
  .zg-thumbs { display:grid; grid-template-columns:repeat(5,1fr); gap:10px; margin-top:10px; }
  .zg-thumb { border:1px solid var(--line); padding:0; background:#fff; cursor:pointer; aspect-ratio:1/1; overflow:hidden; }
  .zg-thumb.active, .zg-thumb:hover { border-color:#111; }
  .zg-thumb img { width:100%; height:100%; object-fit:cover; display:block; }
  .zg-crumb { font-size:11px; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); margin-bottom:10px; }
  .zg-chip { display:inline-block; background:#f3e8ff; color:#6b21a8; border:1px solid #d8b4fe; font-size:11px; font-weight:600; padding:3px 9px; margin-bottom:12px; }
  .zg-title { font-size:32px; font-weight:500; color:#4d4f55; margin:0 0 10px; line-height:1.2; letter-spacing:.01em; }
  .zg-price { font-size:21px; font-weight:600; color:#333; margin:0 0 14px; }
  .zg-pitch { font-size:15px; color:#444; margin:0 0 16px; }
  .zg-highlights { background:var(--soft); border-left:3px solid #111; padding:12px 18px; margin-bottom:18px; }
  .zg-highlights ul { margin:0; padding-left:18px; font-size:13.5px; }
  .zg-highlights li { margin-bottom:6px; }
  .zg-highlights li:last-child { margin-bottom:0; }
  .zg-shipping { border:1px dashed #d9d9d9; padding:12px 16px; font-size:12.5px; color:#444; margin:14px 0 18px; font-family:'Cormorant Garamond',serif; font-size:15px; }
  .zg-cart { display:flex; gap:10px; margin-bottom:20px; }
  .zg-bag { flex:1; background:#000; color:#fff; border:0; height:46px; font:600 12.5px 'Jost',sans-serif; letter-spacing:.08em; text-transform:uppercase; cursor:pointer; }
  .zg-wish { border:1px solid #111; background:#fff; height:46px; padding:0 18px; font:500 13px 'Jost',sans-serif; cursor:pointer; }
  .zg-meta { font-size:13px; color:var(--muted); border-top:1px solid var(--line); padding-top:14px; }
  .zg-meta div { margin-bottom:5px; } .zg-meta strong { color:#111; font-weight:500; }
  .zg-tabs { margin-top:56px; border-top:1px solid var(--line); }
  .zg-tab-head { display:flex; gap:34px; border-bottom:1px solid var(--line); overflow-x:auto; }
  .zg-tab-btn { border:0; background:transparent; font:600 12px 'Jost',sans-serif; text-transform:uppercase; letter-spacing:.1em; color:var(--muted); padding:16px 0; cursor:pointer; border-bottom:2px solid transparent; white-space:nowrap; }
  .zg-tab-btn.active { color:#111; border-bottom-color:#111; }
  .zg-panel { display:none; padding:34px 0; } .zg-panel.active { display:block; }
  .zg-specs table { width:100%; border-collapse:collapse; font-size:14px; }
  .zg-specs th, .zg-specs td { padding:12px 16px; border-bottom:1px solid var(--line); text-align:left; }
  .zg-specs thead th { background:var(--soft); font-weight:600; }
  .zg-specs tbody td:first-child { width:30%; font-weight:600; color:#111; }
  .zg-grid2 { display:grid; grid-template-columns:1.3fr 1fr; gap:24px; margin-top:28px; }
  @media (max-width:800px){ .zg-grid2{grid-template-columns:1fr;} }
  .zg-card { border:1px solid var(--line); padding:22px 24px; background:#fff; }
  .zg-card h3 { margin:0 0 12px; font-family:'Cormorant Garamond',serif; font-size:21px; font-weight:600; color:#111; }
  .zg-step { font-size:14px; margin-bottom:10px; padding-bottom:10px; border-bottom:1px dashed #e5e5e5; }
  .zg-step:last-child { border:0; margin:0; padding:0; }
  .zg-faq { border:1px solid var(--line); margin-bottom:10px; background:#fff; }
  .zg-faq summary { padding:15px 18px; font-weight:600; font-size:15px; cursor:pointer; list-style:none; display:flex; justify-content:space-between; }
  .zg-faq summary::after { content:"+"; font-size:18px; color:var(--accent); }
  .zg-faq[open] summary::after { content:"\\2212"; }
  .zg-faq-a { padding:12px 18px 16px; font-size:14px; color:#555; border-top:1px solid #f2f2f2; }
  .mode-before .after-only { display:none !important; }
  .mode-after .before-only { display:none !important; }
</style>
</head>
<body class="mode-after">
<div class="demo-bar">
  <div><span class="demo-pill">Autommerce Demo</span>Zoughaib &amp; Co product page transformation &mdash; <strong>${esc(d.sku)}</strong> (<a href="${d.liveUrl}" target="_blank" style="color:#d8b4fe">View live URL</a>)</div>
  <div class="demo-toggle">
    <button type="button" id="btn-before" onclick="setMode('before')">Before (current zoughaibandco.com)</button>
    <button type="button" id="btn-after" class="active" onclick="setMode('after')">After (Autommerce enriched)</button>
  </div>
</div>
<header class="zg-header"><div class="zg-wrap">
  <div class="zg-header-row"><span></span><a class="zg-logo" href="https://zoughaibandco.com/"><img src="${d.logo}" alt="Zoughaib &amp; Co." /></a><span class="zg-icons">&#9825; &#9786; &#9993;</span></div>
  <nav class="zg-nav"><a href="#">Pyramid</a><a href="#">Charms</a><a href="#">Engagement Rings</a><a href="#">Bridal</a><a href="#">Creations</a><a href="#">Jewelry</a><a href="#">Fragrance</a><a href="#">Gift Card</a></nav>
</div></header>

<main class="zg-wrap zg-main">
  <div class="zg-grid">
    <div>
      <div class="zg-gallery-main">
        <span class="zg-badge after-only" id="badge">Autommerce AI Gallery &middot; 1 of ${d.afterImages.length}</span>
        <img id="main-img" src="${d.afterImages[0]}" alt="${esc(d.afterTitle)}" />
      </div>
      <div class="zg-thumbs after-only">${thumbs(d.afterImages, "after")}</div>
      <div class="zg-thumbs before-only">${thumbs(d.beforeImages, "before")}</div>
    </div>
    <div>
      <div class="zg-crumb after-only">Home / Jewelry / ${esc(d.category)}</div>
      <div class="zg-chip after-only">SEO title tag: ${esc(d.titleTag)}</div>
      <h1 class="zg-title after-only">${esc(d.afterTitle)}</h1>
      <h1 class="zg-title before-only">${esc(d.beforeTitle)}</h1>
      <div class="zg-price">${money(d.price)}</div>
      <div class="before-only" style="font-weight:600;font-size:13px;margin-bottom:12px">${esc(d.beforeShort)}</div>
      <div class="after-only">
        <p class="zg-pitch">${esc(d.pitch)}</p>
        <div class="zg-highlights">${d.highlightsHtml}</div>
      </div>
      <div class="zg-shipping">Add 500 $ to cart and get free delivery!</div>
      <div class="zg-cart"><button type="button" class="zg-bag">Add to bag</button><button type="button" class="zg-wish">&#9825; Add to wishlist</button></div>
      <div class="zg-meta">
        <div><strong>SKU:</strong> ${esc(d.sku)}</div>
        <div class="after-only"><strong>Brand:</strong> Zoughaib &amp; Co &middot; <strong>Category:</strong> ${esc(d.categories)}</div>
        <div class="after-only"><strong>Metal &amp; stones:</strong> ${esc(d.materials)}</div>
      </div>
    </div>
  </div>

  <div class="zg-tabs">
    <div class="after-only">
      <div class="zg-tab-head">
        <button type="button" class="zg-tab-btn active" onclick="openTab(event,'t-story')">Description &amp; visual showcase</button>
        <button type="button" class="zg-tab-btn" onclick="openTab(event,'t-specs')">Specifications</button>
        <button type="button" class="zg-tab-btn" onclick="openTab(event,'t-style')">Styling &amp; care guide</button>
        <button type="button" class="zg-tab-btn" onclick="openTab(event,'t-faq')">Buyer FAQs (${d.faqs.length})</button>
      </div>
      <div id="t-story" class="zg-panel active">
        <div style="max-width:900px;margin:0 auto 34px"><h3 style="margin:0 0 10px;font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:600">The piece</h3><p style="margin:0;font-size:16px;line-height:1.8;color:#333">${esc(d.description)}</p></div>
        <div style="margin:28px 0 36px">${d.vizHtml}</div>
        <div class="zg-grid2">
          <div class="zg-card"><h3>Styling &amp; care guide</h3>${steps}</div>
          <div class="zg-card"><h3>Occasions &amp; gifting</h3><p style="margin:0;font-size:14.5px;color:#444">${esc(d.occasion)}</p></div>
        </div>
      </div>
      <div id="t-specs" class="zg-panel"><div class="zg-specs" style="max-width:860px">${d.specsHtml}</div></div>
      <div id="t-style" class="zg-panel"><div class="zg-grid2"><div class="zg-card"><h3>Styling &amp; care guide</h3>${steps}</div><div class="zg-card"><h3>Occasions &amp; gifting</h3><p style="margin:0;font-size:14.5px;color:#444">${esc(d.occasion)}</p></div></div></div>
      <div id="t-faq" class="zg-panel"><div style="max-width:880px">${faq}</div></div>
    </div>
    <div class="before-only">
      <div class="zg-tab-head"><button type="button" class="zg-tab-btn active">Description</button></div>
      <div class="zg-panel active"><p style="color:#555;font-size:14px">${esc(d.beforeDescription)}</p></div>
    </div>
  </div>
</main>
<script>
  const afterImgs = ${JSON.stringify(d.afterImages)}; const beforeImgs = ${JSON.stringify(d.beforeImages)};
  function pick(src, btn, kind) {
    document.getElementById('main-img').src = src;
    const list = kind === 'after' ? afterImgs : beforeImgs;
    const badge = document.getElementById('badge');
    if (badge) badge.textContent = 'Autommerce AI Gallery \\u00b7 ' + (list.indexOf(src) + 1) + ' of ' + list.length;
    for (const el of btn.parentElement.querySelectorAll('.zg-thumb')) el.classList.remove('active');
    btn.classList.add('active');
  }
  function openTab(evt, id) {
    for (const p of document.querySelectorAll('.after-only .zg-panel')) p.classList.remove('active');
    for (const b of document.querySelectorAll('.after-only .zg-tab-btn')) b.classList.remove('active');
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

const logo = await localize("https://zoughaibandco.com/wp-content/uploads/2025/09/Logo-Zoughaib-Co-Black-1.webp", ".webp");
const written = [];

for (const n of ROWS) {
  const pick = picked[n - 1];
  const cand = candidates.find((c) => c.sku === pick.sku);
  const e = ci.project.rows[n - 1].enrichedData;
  const grow = gal.worksheet.rows[n - 1];
  const vrow = viz.worksheet.rows[n - 1];
  const live = await liveProduct(cand.id);

  const beforeImages = [];
  for (const img of (live.images || []).slice(0, 5)) beforeImages.push(await localize(img.src));
  const afterImages = [beforeImages[0] ?? (await localize(pick.image))];
  for (const p of grow.galleryImagePaths || []) afterImages.push(await localize(gal.signedUrls[p] || p, ".jpg"));

  let vizHtml = vrow.generatedDescription;
  for (const key of [...new Set([...vizHtml.matchAll(/vz-storage:([^"')\s]+)/g)].map((m) => m[1]))]) {
    const signed = viz.signedUrls?.[key];
    if (!signed) throw new Error(`No signed URL for ${key}`);
    vizHtml = vizHtml.replaceAll(`vz-storage:${key}`, await localize(signed, ".jpg"));
  }

  const desc = e.marketingDescription;
  const data = {
    sku: pick.sku,
    liveUrl: live.permalink,
    logo,
    price: pick.price,
    category: pick.category,
    categories: e.categories,
    materials: pick.specs,
    beforeTitle: live.name,
    beforeShort: (live.short_description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() || `Gold Weight: ${(pick.specs.match(/([\d.]+) g/) || [])[1] ?? "-"}g`,
    beforeDescription: (live.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() || "(No product description on the current page)",
    beforeImages,
    afterImages,
    titleTag: e.titleTag,
    afterTitle: e.titleTag.replace(/\s*\|\s*Zoughaib\s*&\s*Co\.?$/i, ""),
    pitch: firstSentences(desc, 2),
    highlightsHtml: e.custom_key_selling_highlights_html,
    description: desc,
    specsHtml: e.productSpecifications,
    styling: e.custom_styling_care_guide,
    occasion: e.custom_occasion_gifting_profile,
    faqs: e.faq,
    vizHtml,
  };
  const slug = pick.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const file = join(OUT, `zoughaib-demo-${String(n).padStart(2, "0")}-${slug}.html`);
  writeFileSync(file, page(data), "utf8");
  written.push({ n, file, name: pick.name });
  console.log("Wrote", file, `(${afterImages.length} gallery images, ${beforeImages.length} before images)`);
}

const browser = await chromium.launch({ channel: "msedge", headless: true });
const pg = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1.5 });
try {
  for (const w of written) {
    await pg.goto(`file:///${join(process.cwd(), w.file).replace(/\\/g, "/")}`, { waitUntil: "networkidle", timeout: 60_000 });
    await pg.waitForTimeout(2000);
    await pg.screenshot({ path: join("out/qa", `zoughaib-demo-${w.n}-after-top.png`) });
    await pg.evaluate(() => window.scrollTo(0, 900));
    await pg.waitForTimeout(800);
    await pg.screenshot({ path: join("out/qa", `zoughaib-demo-${w.n}-after-showcase.png`) });
    await pg.evaluate(() => window.scrollTo(0, 0));
    await pg.click("#btn-before");
    await pg.waitForTimeout(800);
    await pg.screenshot({ path: join("out/qa", `zoughaib-demo-${w.n}-before.png`) });
  }
} finally {
  await browser.close();
}
