// Builds before/after product page demos styled like sportsexperts-lb.com (Shopify), from the finished sportsexperts
// Catalog Intelligence + Products Gallery + Products Visualizer projects (capture/files/sportsexperts/*.json).
// All images are downloaded next to the HTML so the pages keep working after signed URLs expire.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { chromium } from "playwright";

const ROWS = (process.env.ROWS || "3,2,5").split(",").map(Number);
const OUT = "out/sportsexperts-demo";
const ASSETS = join(OUT, "assets");
mkdirSync(ASSETS, { recursive: true });
mkdirSync("out/qa", { recursive: true });

const picked = JSON.parse(readFileSync("capture/files/sportsexperts/picked.json", "utf8"));
const ci = JSON.parse(readFileSync("capture/files/sportsexperts/ci.json", "utf8"));
const gal = JSON.parse(readFileSync("capture/files/sportsexperts/gal.json", "utf8"));
const viz = JSON.parse(readFileSync("capture/files/sportsexperts/viz.json", "utf8"));
const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36" };

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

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

async function localize(url, ext) {
  const hash = createHash("sha1").update(url.split("?")[0]).digest("hex").slice(0, 14);
  let e = ext || extname(new URL(url).pathname) || ".jpg";
  if (e.length > 5) e = ".jpg";
  const file = join(ASSETS, `${hash}${e}`);
  if (!existsSync(file)) writeFileSync(file, Buffer.from(await (await fetchRetry(url)).arrayBuffer()));
  return `assets/${hash}${e}`;
}

const money = (n) => `$${Number(n).toFixed(2)} USD`;

async function liveProduct(url) {
  const res = await fetchRetry(`${url}.json`);
  return (await res.json()).product;
}

function firstSentences(text, n = 2) {
  const parts = text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]+/g) || [text];
  return parts.slice(0, n).join(" ").trim();
}

function page(d) {
  const faq = (d.faqs || [])
    .map((f, i) => `<details class="se-faq" ${i === 0 ? "open" : ""}><summary>${esc(f.question)}</summary><div class="se-faq-a">${esc(f.answer)}</div></details>`)
    .join("\n");
  const steps = String(d.gear || "")
    .split(/\n+/)
    .filter(Boolean)
    .map((l) => `<div class="se-step">${esc(l.replace(/^\d+\.\s*/, ""))}</div>`)
    .join("\n");
  const thumbs = (list, cls) =>
    list.map((src, i) => `<button type="button" class="se-thumb ${i === 0 ? "active" : ""}" onclick="pick('${src}', this, '${cls}')"><img src="${src}" alt="View ${i + 1}" /></button>`).join("");
  const variants = d.variants.map((v, i) => `<span class="se-pill ${i === 0 ? "on" : ""}">${esc(v)}</span>`).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(d.titleTag)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fira+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
  :root { --ink:#242833; --muted:#6b6f7a; --line:#e6e7ea; --soft:#f5f6f8; --red:#ff1a1a; --blue:#1990c6; --green:#0fb579; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:'Fira Sans',Arial,sans-serif; color:var(--ink); background:#fff; line-height:1.55; }
  .demo-bar { position:sticky; top:0; z-index:9999; background:linear-gradient(90deg,#161326 0%,#2b1454 100%); color:#fff; padding:10px 24px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; box-shadow:0 4px 18px rgba(0,0,0,.22); font-size:13px; }
  .demo-pill { background:#a855f7; color:#fff; font-weight:700; font-size:11px; padding:3px 9px; border-radius:999px; letter-spacing:.06em; text-transform:uppercase; margin-right:10px; }
  .demo-toggle { display:inline-flex; background:rgba(255,255,255,.12); border-radius:999px; padding:3px; gap:4px; }
  .demo-toggle button { border:0; background:transparent; color:rgba(255,255,255,.8); font:600 12px 'Fira Sans',sans-serif; padding:6px 16px; border-radius:999px; cursor:pointer; }
  .demo-toggle button.active { background:#fff; color:#1f1235; box-shadow:0 2px 8px rgba(0,0,0,.2); }
  .se-top { background:var(--ink); color:#fff; font-size:12px; font-weight:600; }
  .se-top .row { max-width:1240px; margin:0 auto; padding:9px 24px; display:grid; grid-template-columns:1fr auto 1fr; align-items:center; }
  .se-top .mid { text-align:center; } .se-top .right { text-align:right; }
  .se-head { background:var(--ink); color:#fff; border-top:1px solid rgba(255,255,255,.06); }
  .se-head .row { max-width:1240px; margin:0 auto; padding:10px 24px 12px; display:flex; align-items:center; gap:34px; }
  .se-logo img { height:46px; display:block; border-radius:4px; }
  .se-nav { display:flex; gap:22px; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:.01em; flex:1; justify-content:center; }
  .se-nav a { color:#fff; text-decoration:none; }
  .se-new { background:var(--green); color:#04210f; font-size:9px; padding:2px 6px; border-radius:99px; margin-right:6px; }
  .se-cart { border:1px solid #fff; border-radius:99px; padding:3px 12px; font-size:12px; font-weight:700; }
  .se-wrap { max-width:1240px; margin:0 auto; padding:0 24px; }
  .se-main { padding:26px 0 72px; }
  .se-grid { display:grid; grid-template-columns:48% 44%; gap:6%; align-items:start; }
  @media (max-width:900px){ .se-grid{grid-template-columns:1fr;} }
  .se-gallery-main { position:relative; background:#fafafa; aspect-ratio:1/1; display:flex; align-items:center; justify-content:center; overflow:hidden; border-radius:2px; }
  .se-gallery-main img { width:100%; height:100%; object-fit:contain; display:block; }
  .se-badge { position:absolute; top:12px; left:12px; background:rgba(36,40,51,.88); color:#fff; font-size:11px; font-weight:600; padding:4px 10px; letter-spacing:.04em; border-radius:3px; }
  .se-thumbs { display:grid; grid-template-columns:repeat(5,1fr); gap:10px; margin-top:10px; }
  .se-thumb { border:1px solid var(--line); padding:0; background:#fafafa; cursor:pointer; aspect-ratio:1/1; overflow:hidden; }
  .se-thumb.active, .se-thumb:hover { border-color:var(--ink); }
  .se-thumb img { width:100%; height:100%; object-fit:cover; display:block; }
  .se-vendor { display:inline-block; background:var(--red); color:#fff; font-size:10px; font-weight:800; padding:3px 8px; letter-spacing:.02em; margin-bottom:12px; border-radius:2px; text-transform:uppercase; }
  .se-chip { display:inline-block; background:#f3e8ff; color:#6b21a8; border:1px solid #d8b4fe; font-size:11px; font-weight:600; padding:3px 9px; margin:0 0 12px 8px; border-radius:3px; }
  .se-title { font-family:'Inter',sans-serif; font-size:34px; font-weight:400; margin:0 0 14px; line-height:1.18; }
  .se-price { font-size:18px; font-weight:700; margin:0 0 14px; }
  .se-sku { font-size:12px; color:var(--muted); margin-bottom:14px; }
  .se-short { font-size:14px; color:#555; margin:0 0 16px; }
  .se-pitch { font-size:14.5px; color:#444; margin:0 0 14px; }
  .se-highlights { background:var(--soft); border-left:3px solid var(--red); padding:12px 18px; margin-bottom:16px; border-radius:2px; }
  .se-highlights ul { margin:0; padding-left:18px; font-size:13.5px; }
  .se-highlights li { margin-bottom:6px; } .se-highlights li:last-child { margin-bottom:0; }
  .se-stock { font-size:13px; font-weight:600; padding:12px 0 0; border-top:1px solid var(--line); }
  .se-bar { height:4px; background:var(--green); margin:8px 0 18px; }
  .se-label { font-size:13px; font-weight:700; margin-bottom:8px; }
  .se-pills { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:18px; }
  .se-pill { background:#f2f3f5; border-radius:4px; padding:8px 14px; font-size:12px; font-weight:700; }
  .se-pill.on { background:var(--ink); color:#fff; }
  .se-qty { display:inline-flex; border:1px solid #b8bac1; border-radius:4px; height:44px; width:140px; align-items:center; justify-content:space-between; padding:0 16px; margin-bottom:14px; font-size:13px; }
  .se-btn { display:block; width:100%; height:44px; border-radius:4px; font:700 14px 'Fira Sans',sans-serif; cursor:pointer; margin-bottom:10px; }
  .se-add { background:#fff; color:var(--ink); border:1px solid var(--ink); }
  .se-buy { background:var(--blue); color:#fff; border:0; font-family:Arial,sans-serif; font-weight:500; }
  .se-meta { font-size:13px; color:var(--muted); border-top:1px solid var(--line); padding-top:14px; margin-top:6px; }
  .se-meta div { margin-bottom:5px; } .se-meta strong { color:var(--ink); font-weight:600; }
  .se-tabs { margin-top:56px; border-top:1px solid var(--line); }
  .se-tab-head { display:flex; gap:34px; border-bottom:1px solid var(--line); overflow-x:auto; }
  .se-tab-btn { border:0; background:transparent; font:700 12px 'Fira Sans',sans-serif; text-transform:uppercase; letter-spacing:.06em; color:var(--muted); padding:16px 0; cursor:pointer; border-bottom:2px solid transparent; white-space:nowrap; }
  .se-tab-btn.active { color:var(--ink); border-bottom-color:var(--red); }
  .se-panel { display:none; padding:34px 0; } .se-panel.active { display:block; }
  .se-specs table { width:100%; border-collapse:collapse; font-size:14px; }
  .se-specs th, .se-specs td { padding:12px 16px; border-bottom:1px solid var(--line); text-align:left; }
  .se-specs thead th { background:var(--soft); font-weight:700; }
  .se-specs tbody td:first-child { width:30%; font-weight:600; }
  .se-grid2 { display:grid; grid-template-columns:1.3fr 1fr; gap:24px; margin-top:28px; }
  @media (max-width:800px){ .se-grid2{grid-template-columns:1fr;} }
  .se-card { border:1px solid var(--line); padding:22px 24px; background:#fff; border-radius:3px; }
  .se-card h3 { margin:0 0 12px; font-size:19px; font-weight:700; }
  .se-step { font-size:14px; margin-bottom:10px; padding-bottom:10px; border-bottom:1px dashed #e5e5e5; }
  .se-step:last-child { border:0; margin:0; padding:0; }
  .se-faq { border:1px solid var(--line); margin-bottom:10px; background:#fff; border-radius:3px; }
  .se-faq summary { padding:15px 18px; font-weight:600; font-size:15px; cursor:pointer; list-style:none; display:flex; justify-content:space-between; }
  .se-faq summary::after { content:"+"; font-size:18px; color:var(--red); }
  .se-faq[open] summary::after { content:"\\2212"; }
  .se-faq-a { padding:12px 18px 16px; font-size:14px; color:#555; border-top:1px solid #f2f2f2; }
  .se-foot { background:var(--soft); text-align:center; font-size:12px; color:var(--muted); padding:22px; }
  .mode-before .after-only { display:none !important; }
  .mode-after .before-only { display:none !important; }
</style>
</head>
<body class="mode-after">
<div class="demo-bar">
  <div><span class="demo-pill">Autommerce Demo</span>Sports Experts product page transformation &mdash; <strong>${esc(d.sku)}</strong> (<a href="${d.liveUrl}" target="_blank" style="color:#d8b4fe">View live URL</a>)</div>
  <div class="demo-toggle">
    <button type="button" id="btn-before" onclick="setMode('before')">Before (current sportsexperts-lb.com)</button>
    <button type="button" id="btn-after" class="active" onclick="setMode('after')">After (Autommerce enriched)</button>
  </div>
</div>
<div class="se-top"><div class="row"><span>f &nbsp; &#9711; &nbsp; in</span><span class="mid">Your weekend starts outdoors &rarr;</span><span class="right">Contact us</span></div></div>
<header class="se-head"><div class="row">
  <a class="se-logo" href="https://sportsexperts-lb.com/"><img src="${d.logo}" alt="Sports Experts" /></a>
  <nav class="se-nav"><a href="#"><span class="se-new">NEW</span>Home</a><a href="#">All Sports &#9662;</a><a href="#">Men &#9662;</a><a href="#">Women &#9662;</a><a href="#">Kids &#9662;</a><a href="#">Brands Collections &#9662;</a><a href="#">Our Brands</a></nav>
  <span class="se-cart">$0.00</span>
</div></header>

<main class="se-wrap se-main">
  <div class="se-grid">
    <div>
      <div class="se-gallery-main">
        <span class="se-badge after-only" id="badge">Autommerce AI Gallery &middot; 1 of ${d.afterImages.length}</span>
        <img id="main-img" src="${d.afterImages[0]}" alt="${esc(d.afterTitle)}" />
      </div>
      <div class="se-thumbs after-only">${thumbs(d.afterImages, "after")}</div>
      ${d.beforeImages.length > 1 ? `<div class="se-thumbs before-only">${thumbs(d.beforeImages, "before")}</div>` : ""}
    </div>
    <div>
      <div><span class="se-vendor">Sports Experts</span><span class="se-chip after-only">SEO title tag: ${esc(d.titleTag)}</span></div>
      <h1 class="se-title after-only">${esc(d.afterTitle)}</h1>
      <h1 class="se-title before-only">${esc(d.beforeTitle)}</h1>
      <div class="se-price">${money(d.price)}</div>
      <div class="se-sku">SKU: ${esc(d.sku)}</div>
      <p class="se-short before-only">${esc(d.beforeShort)}</p>
      <div class="after-only">
        <p class="se-pitch">${esc(d.pitch)}</p>
        <div class="se-highlights">${d.highlightsHtml}</div>
      </div>
      <div class="se-stock">Stock Adequate! &nbsp;Ready to ship</div>
      <div class="se-bar"></div>
      ${d.variants.length ? `<div class="se-label">Variant: <span style="font-weight:400">${esc(d.variants[0])}</span></div><div class="se-pills">${variants}</div>` : ""}
      <div class="se-label">Quantity:</div>
      <div class="se-qty"><span>-</span><span>1</span><span>+</span></div>
      <button type="button" class="se-btn se-add">Add to cart</button>
      <button type="button" class="se-btn se-buy">Buy it now</button>
      <div class="se-meta after-only">
        <div><strong>Brand:</strong> ${esc(d.brand)} &middot; <strong>Category:</strong> ${esc(d.categories)}</div>
        <div><strong>Key specs:</strong> ${esc(d.materials)}</div>
      </div>
    </div>
  </div>

  <div class="se-tabs">
    <div class="after-only">
      <div class="se-tab-head">
        <button type="button" class="se-tab-btn active" onclick="openTab(event,'t-story')">Description &amp; visual showcase</button>
        <button type="button" class="se-tab-btn" onclick="openTab(event,'t-specs')">Specifications</button>
        <button type="button" class="se-tab-btn" onclick="openTab(event,'t-style')">Gear guide</button>
        <button type="button" class="se-tab-btn" onclick="openTab(event,'t-faq')">Buyer FAQs (${(d.faqs || []).length})</button>
      </div>
      <div id="t-story" class="se-panel active">
        <div style="max-width:900px;margin:0 auto 34px"><h3 style="margin:0 0 10px;font-size:22px;font-weight:700">About this product</h3><p style="margin:0;font-size:16px;line-height:1.8;color:#333">${esc(d.description)}</p></div>
        <div style="margin:28px 0 36px">${d.vizHtml}</div>
        <div class="se-grid2">
          <div class="se-card"><h3>Gear guide</h3>${steps}</div>
          <div class="se-card"><h3>Who it is for</h3><p style="margin:0;font-size:14.5px;color:#444">${esc(d.profile)}</p></div>
        </div>
      </div>
      <div id="t-specs" class="se-panel"><div class="se-specs" style="max-width:860px">${d.specsHtml}</div></div>
      <div id="t-style" class="se-panel"><div class="se-grid2"><div class="se-card"><h3>Gear guide</h3>${steps}</div><div class="se-card"><h3>Who it is for</h3><p style="margin:0;font-size:14.5px;color:#444">${esc(d.profile)}</p></div></div></div>
      <div id="t-faq" class="se-panel"><div style="max-width:880px">${faq}</div></div>
    </div>
    <div class="before-only">
      <div class="se-tab-head"><button type="button" class="se-tab-btn active">Description</button></div>
      <div class="se-panel active"><p style="color:#555;font-size:14px">${esc(d.beforeDescription)}</p></div>
    </div>
  </div>
</main>
<div class="se-foot">&copy; 2026, Sports Experts &middot; Demo page generated with Autommerce</div>
<script>
  const afterImgs = ${JSON.stringify(d.afterImages)}; const beforeImgs = ${JSON.stringify(d.beforeImages)};
  function pick(src, btn, kind) {
    document.getElementById('main-img').src = src;
    const list = kind === 'after' ? afterImgs : beforeImgs;
    const badge = document.getElementById('badge');
    if (badge) badge.textContent = 'Autommerce AI Gallery \\u00b7 ' + (list.indexOf(src) + 1) + ' of ' + list.length;
    for (const el of btn.parentElement.querySelectorAll('.se-thumb')) el.classList.remove('active');
    btn.classList.add('active');
  }
  function openTab(evt, id) {
    for (const p of document.querySelectorAll('.after-only .se-panel')) p.classList.remove('active');
    for (const b of document.querySelectorAll('.after-only .se-tab-btn')) b.classList.remove('active');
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

const logo = await localize("https://sportsexperts-lb.com/cdn/shop/files/Se_Logo_Wide_4x_3ea016b3-116f-4077-9251-0672a7a3345b.png?v=1714277580&width=600", ".png");
const written = [];

for (const n of ROWS) {
  const pick = picked[n - 1];
  const e = ci.project.rows[n - 1].enrichedData;
  const grow = gal.worksheet.rows[n - 1];
  const vrow = viz.worksheet.rows[n - 1];
  const live = await liveProduct(pick.url);

  const beforeImages = [];
  for (const img of (live.images || []).slice(0, 5)) beforeImages.push(await localize(img.src));
  if (!beforeImages.length) beforeImages.push(await localize(pick.image));
  const afterImages = [beforeImages[0]];
  for (const p of grow.galleryImagePaths || []) afterImages.push(await localize(gal.signedUrls[p] || p, ".jpg"));

  let vizHtml = vrow.generatedDescription;
  for (const key of [...new Set([...vizHtml.matchAll(/vz-storage:([^"')\s]+)/g)].map((m) => m[1]))]) {
    const signed = viz.signedUrls?.[key];
    if (!signed) throw new Error(`No signed URL for ${key}`);
    vizHtml = vizHtml.replaceAll(`vz-storage:${key}`, await localize(signed, ".jpg"));
  }

  const customKeys = Object.keys(e).filter((k) => k.startsWith("custom_"));
  const find = (re) => e[customKeys.find((k) => re.test(k))] || "";
  const desc = e.marketingDescription;
  const data = {
    sku: pick.sku,
    liveUrl: pick.url,
    logo,
    price: pick.price,
    brand: pick.brand,
    categories: e.categories,
    materials: pick.specs,
    beforeTitle: live.title,
    beforeShort: strip(live.body_html).split(/(?<=[.!?])\s/).slice(0, 2).join(" "),
    beforeDescription: strip(live.body_html) || "(No product description on the current page)",
    variants: [...new Set((live.variants || []).map((v) => v.title).filter((t) => t && t !== "Default Title"))].slice(0, 9),
    beforeImages,
    afterImages,
    titleTag: e.titleTag,
    afterTitle: e.titleTag.replace(/\s*\|\s*Sports\s*Experts\.?$/i, ""),
    pitch: firstSentences(desc, 2),
    highlightsHtml: find(/highlights/),
    description: desc,
    specsHtml: e.productSpecifications,
    gear: find(/gear/),
    profile: find(/shopper|use_case|profile/),
    faqs: e.faq,
    vizHtml,
  };
  const slug = pick.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const file = join(OUT, `sportsexperts-demo-${String(n).padStart(2, "0")}-${slug}.html`);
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
    await pg.screenshot({ path: join("out/qa", `sportsexperts-demo-${w.n}-after-top.png`) });
    await pg.evaluate(() => window.scrollTo(0, 900));
    await pg.waitForTimeout(800);
    await pg.screenshot({ path: join("out/qa", `sportsexperts-demo-${w.n}-after-showcase.png`) });
    await pg.evaluate(() => window.scrollTo(0, 0));
    await pg.click("#btn-before");
    await pg.waitForTimeout(800);
    await pg.screenshot({ path: join("out/qa", `sportsexperts-demo-${w.n}-before.png`) });
  }
} finally {
  await browser.close();
}
