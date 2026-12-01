// Builds before/after product page demos styled like hicart.com (Shopify), from the finished hicart
// Catalog Intelligence + Products Gallery + Products Visualizer projects (capture/files/hicart/*.json).
// Every image is downloaded and embedded as a data URI (resized JPEG) and the Poppins font is inlined,
// so each HTML is a single, email-ready, fully self-contained file.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import { chromium } from "playwright";

const ROWS = (process.env.ROWS || "1,2,3,4,5").split(",").map(Number);
const OUT = process.env.OUT || "out/hicart-demo";
const CACHE = join("capture/files/hicart", "img-cache");
mkdirSync(OUT, { recursive: true });
mkdirSync(CACHE, { recursive: true });
mkdirSync("out/qa", { recursive: true });

const picked = JSON.parse(readFileSync("capture/files/hicart/picked.json", "utf8"));
const ci = JSON.parse(readFileSync("capture/files/hicart/ci.json", "utf8"));
const gal = JSON.parse(readFileSync("capture/files/hicart/gal.json", "utf8"));
const viz = JSON.parse(readFileSync("capture/files/hicart/viz.json", "utf8"));
const UA = { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36" };

const decode = (s) => String(s ?? "").replace(/&#0?38;|&amp;/g, "&").replace(/&#8211;/g, "–").replace(/&#8217;|&#39;/g, "’").replace(/&#8220;|&#8221;|&quot;/g, '"').replace(/&nbsp;/g, " ");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const titleCase = (s) => String(s).toLowerCase().replace(/(^|[\s(\-/,])([a-z])/g, (_, a, b) => a + b.toUpperCase());

async function fetchRetry(url, tries = 5, headers = UA) {
  let last;
  for (let i = 1; i <= tries; i += 1) {
    try {
      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
      return res;
    } catch (err) {
      last = err;
      await new Promise((ok) => setTimeout(ok, 2000 * i));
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
  const res = await fetchRetry(url);
  const buf = Buffer.from(await res.arrayBuffer());
  const ctype = (res.headers.get("content-type") || "").split(";")[0].replace("image/", "");
  const ext = (ctype || extname(new URL(url).pathname).replace(".", "") || "jpeg").toLowerCase();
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

/** Inlines Poppins (latin subset, 400/500/600/700) as base64 @font-face so the page needs no network. */
async function poppinsCss() {
  const cacheFile = join(CACHE, "poppins.css");
  if (existsSync(cacheFile)) return readFileSync(cacheFile, "utf8");
  const css = await (
    await fetchRetry("https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap", 4, {
      "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    })
  ).text();
  const blocks = [...css.matchAll(/\/\* ([\w-]+) \*\/\s*(@font-face \{[^}]+\})/g)].filter((m) => m[1] === "latin");
  let out = "";
  for (const [, , block] of blocks) {
    const url = block.match(/url\((https:[^)]+)\)/)[1];
    const b64 = Buffer.from(await (await fetchRetry(url)).arrayBuffer()).toString("base64");
    out += block.replace(/src:[^;]+;/, `src: url(data:font/woff2;base64,${b64}) format('woff2');`) + "\n";
  }
  if (!out) throw new Error("Could not inline Poppins");
  writeFileSync(cacheFile, out);
  return out;
}
const FONT_CSS = await poppinsCss();

const usd = (n) => `$${Number(n).toFixed(2)}`;
const firstSentences = (text, n = 2) => {
  const parts = String(text).replace(/\s+/g, " ").match(/[^.!?]+[.!?]+/g) || [text];
  return parts.slice(0, n).join(" ").trim();
};

const NAV = ["Electronics", "Mobiles &amp; Tablets", "Fashion", "Baby &amp; Toys", "Beauty", "Sports &amp; Leisure", "Home &amp; Kitchen", "Automotive", "Stationery", "Brands"];
const LOGO = `<span class="hc-logo"><b>HI</b><i>CART</i></span>`;

function page(d) {
  const faq = (d.faqs || [])
    .map((f, i) => `<details class="hc-faq" ${i === 0 ? "open" : ""}><summary>${esc(f.question)}</summary><div class="hc-faq-a">${esc(f.answer)}</div></details>`)
    .join("\n");
  const steps = String(d.gear || "")
    .split(/\n+/)
    .filter(Boolean)
    .map((l) => `<div class="hc-step">${esc(l.replace(/^\d+\.\s*/, ""))}</div>`)
    .join("\n");
  const thumbs = (list, cls) =>
    list.map((src, i) => `<button type="button" class="hc-thumb ${i === 0 ? "active" : ""}" onclick="pick(${i}, this, '${cls}')"><img src="${src}" alt="View ${i + 1}" /></button>`).join("");
  const discount = d.compare && d.compare > d.price ? Math.round((1 - d.price / d.compare) * 100) : 0;
  const priceHtml = discount
    ? `<span class="hc-price">${usd(d.price)}</span><s class="hc-compare">${usd(d.compare)}</s><span class="hc-sale">Sale</span>`
    : `<span class="hc-price">${usd(d.price)}</span>`;
  const optionBlock = d.optionName
    ? `<div class="hc-opt"><b>${esc(d.optionName)}:</b> ${esc(d.optionValues[0])}</div><div class="hc-opt-pills">${d.optionValues.map((v, i) => `<span class="${i === 0 ? "on" : ""}">${esc(v)}</span>`).join("")}</div>`
    : "";
  const trust = d.trust.map((t, i) => `<div><span class="hc-ico">${["&#9992;", "&#10003;", "&#8635;"][i]}</span>${esc(t)}</div>`).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(d.titleTag)}</title>
<style>
${FONT_CSS}
  :root { --ink:#1b1b1b; --muted:#6b7280; --line:#e5e7eb; --soft:#f4f9fc; --blue:#00a7e1; --blue-d:#0087b8; --red:#ff4d4f; }
  * { box-sizing:border-box; }
  body { margin:0; font-family:'Poppins','Segoe UI',Arial,sans-serif; font-size:14px; letter-spacing:.3px; color:#3e3c3c; background:#fff; line-height:1.6; }
  .demo-bar { position:sticky; top:0; z-index:9999; background:linear-gradient(90deg,#161326 0%,#2b1454 100%); color:#fff; padding:10px 24px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; box-shadow:0 4px 18px rgba(0,0,0,.22); font-size:13px; }
  .demo-pill { background:#a855f7; color:#fff; font-weight:700; font-size:11px; padding:3px 9px; border-radius:999px; letter-spacing:.06em; text-transform:uppercase; margin-right:10px; }
  .demo-bar a { color:#d8b4fe; }
  .demo-toggle { display:inline-flex; background:rgba(255,255,255,.12); border-radius:999px; padding:3px; gap:4px; }
  .demo-toggle button { border:0; background:transparent; color:rgba(255,255,255,.8); font:600 12px 'Poppins',sans-serif; padding:6px 16px; border-radius:999px; cursor:pointer; }
  .demo-toggle button.active { background:#fff; color:#1f1235; box-shadow:0 2px 8px rgba(0,0,0,.2); }
  .hc-announce { background:var(--blue); color:#fff; font-size:12px; text-align:center; padding:6px 10px; letter-spacing:.8px; }
  .hc-announce u { font-weight:700; }
  .hc-wrap { max-width:1280px; margin:0 auto; padding:0 28px; }
  .hc-head { display:flex; align-items:center; gap:36px; padding:14px 0 10px; }
  .hc-logo { font-size:34px; font-weight:800; letter-spacing:-1px; line-height:1; white-space:nowrap; font-style:normal; }
  .hc-logo b { color:#1d2a44; font-weight:800; } .hc-logo i { color:var(--blue); font-style:normal; font-weight:800; }
  .hc-search { flex:0 1 250px; background:#f1f1f1; border-radius:999px; padding:9px 18px; color:#888; font-size:12px; border:1px solid #e4e4e4; }
  .hc-tools { display:flex; gap:22px; font-size:12px; color:#222; align-items:center; margin-left:8px; }
  .hc-right { margin-left:auto; display:flex; gap:20px; font-size:12px; font-weight:500; color:#111; }
  .hc-nav { display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap; padding:10px 0 12px; font-size:12px; font-weight:500; color:#222; border-bottom:1px solid var(--line); }
  .hc-nav span::after { content:" \\2304"; font-size:10px; color:#777; }
  .hc-crumb { font-size:12px; color:#555; padding:14px 0 0; }
  .hc-main { padding:20px 0 60px; }
  .hc-grid { display:grid; grid-template-columns:44% 50%; gap:6%; align-items:start; padding-top:18px; }
  @media (max-width:900px){ .hc-grid{grid-template-columns:1fr;} .hc-head{flex-wrap:wrap;} }
  .hc-gallery-main { position:relative; background:#fff; aspect-ratio:1/1; display:flex; align-items:center; justify-content:center; overflow:hidden; border:1px solid #d9d9d9; border-radius:16px; }
  .hc-gallery-main img { width:100%; height:100%; object-fit:contain; display:block; }
  .hc-off { position:absolute; top:10px; left:10px; background:var(--red); color:#fff; font-size:11px; font-weight:600; padding:2px 9px; border-radius:999px; }
  .hc-badge { position:absolute; bottom:12px; left:12px; background:rgba(27,27,27,.86); color:#fff; font-size:11px; font-weight:600; padding:4px 11px; border-radius:999px; }
  .hc-thumbs { display:flex; gap:10px; margin-top:12px; flex-wrap:wrap; }
  .hc-thumb { width:86px; height:86px; border:1px solid var(--line); border-radius:10px; padding:0; background:#fff; cursor:pointer; overflow:hidden; }
  .hc-thumb.active, .hc-thumb:hover { border-color:var(--blue); box-shadow:0 0 0 1px var(--blue); }
  .hc-thumb img { width:100%; height:100%; object-fit:cover; display:block; }
  .hc-title { font-size:30px; line-height:1.2; font-weight:700; color:rgba(0,0,0,.9); margin:0 0 14px; text-transform:capitalize; }
  .hc-chip { display:inline-block; background:#e6f6fc; color:#006f96; border:1px solid #9fdcf1; font-size:11px; font-weight:600; padding:3px 11px; border-radius:999px; margin:0 0 12px; }
  .hc-pricebox { display:flex; align-items:center; gap:10px; margin-bottom:18px; }
  .hc-price { font-size:22px; font-weight:600; color:#000; } .hc-compare { color:#8a8a8a; font-size:14px; }
  .hc-sale { background:var(--red); color:#fff; font-size:10px; font-weight:600; padding:1px 9px; border-radius:999px; }
  .hc-sold { font-size:13px; margin-bottom:14px; } .hc-sold u { color:#111; }
  .hc-opt { font-size:13px; margin-bottom:6px; }
  .hc-opt-pills { display:flex; gap:8px; margin-bottom:12px; } .hc-opt-pills span { border:1px solid #cfd8dc; border-radius:6px; padding:3px 14px; font-size:12px; } .hc-opt-pills span.on { border-color:var(--blue); color:#006f96; }
  .hc-sku { font-size:12.5px; color:#555; margin-bottom:14px; }
  .hc-pitch { font-size:14.5px; color:#444; margin:0 0 12px; }
  .hc-highlights { background:var(--soft); border-left:3px solid var(--blue); border-radius:0 10px 10px 0; padding:12px 18px; margin-bottom:16px; }
  .hc-highlights ul { margin:0; padding-left:18px; font-size:13px; } .hc-highlights li { margin-bottom:6px; } .hc-highlights li:last-child { margin-bottom:0; }
  .hc-qtylabel { font-size:13px; margin-bottom:6px; }
  .hc-qty { display:inline-flex; border:1px solid #d1d5db; border-radius:6px; height:34px; width:100px; align-items:center; justify-content:space-between; padding:0 12px; margin-bottom:16px; font-size:13px; color:#555; background:#f7f7f7; }
  .hc-btns { display:flex; gap:12px; margin-bottom:22px; }
  .hc-cart { flex:1; height:42px; background:var(--blue); color:#fff; border:0; border-radius:39px; font:500 14px 'Poppins',sans-serif; cursor:pointer; }
  .hc-later { flex:1; height:42px; background:#fff; color:#555; border:1px solid #222; border-radius:39px; font:400 13px 'Poppins',sans-serif; }
  .hc-meta { font-size:12px; color:#374151; margin-bottom:14px; } .hc-meta div { margin-bottom:3px; } .hc-meta b { color:#111; font-weight:600; }
  .hc-acc { border-top:1px solid var(--line); border-bottom:1px solid var(--line); padding:12px 0; font-size:13px; font-weight:600; color:#111; display:flex; justify-content:space-between; }
  .hc-desc-body { padding:12px 0 16px; font-size:13px; color:#444; line-height:1.7; }
  .hc-trust { display:grid; grid-template-columns:repeat(3,1fr); text-align:center; gap:8px; margin:18px 0; font-size:12px; font-weight:500; color:#222; }
  .hc-ico { display:flex; width:34px; height:34px; border-radius:50%; background:#ececec; margin:0 auto 6px; align-items:center; justify-content:center; font-size:14px; color:#444; }
  .hc-reviews { font-size:12px; color:#777; }
  .hc-tabs { margin-top:50px; max-width:1020px; margin-left:auto; margin-right:auto; }
  .hc-tab-head { display:flex; gap:30px; border-bottom:1px solid var(--line); overflow-x:auto; }
  .hc-tab-btn { border:0; background:transparent; font:500 14px 'Poppins',sans-serif; color:#111; padding:14px 6px; cursor:pointer; border-bottom:2px solid transparent; white-space:nowrap; margin-bottom:-1px; }
  .hc-tab-btn.active { border-bottom-color:var(--blue); color:var(--blue-d); }
  .hc-panel { display:none; padding:28px 0; } .hc-panel.active { display:block; }
  .hc-specs table { width:100%; border-collapse:collapse; font-size:14px; }
  .hc-specs th, .hc-specs td { padding:12px 16px; border-bottom:1px solid var(--line); text-align:left; }
  .hc-specs thead th { background:var(--soft); font-weight:600; } .hc-specs tbody td:first-child { width:30%; font-weight:600; color:#111; }
  .hc-grid2 { display:grid; grid-template-columns:1.3fr 1fr; gap:24px; margin-top:28px; }
  @media (max-width:800px){ .hc-grid2{grid-template-columns:1fr;} }
  .hc-card { border:1px solid var(--line); border-radius:14px; padding:22px 24px; background:#fff; }
  .hc-card h3 { margin:0 0 12px; font-size:18px; font-weight:600; color:#111; letter-spacing:.3px; }
  .hc-step { font-size:14px; margin-bottom:10px; padding-bottom:10px; border-bottom:1px dashed #e5e5e5; } .hc-step:last-child { border:0; margin:0; padding:0; }
  .hc-faq { border:1px solid var(--line); border-radius:10px; margin-bottom:10px; background:#fff; }
  .hc-faq summary { padding:15px 18px; font-weight:500; font-size:14.5px; cursor:pointer; list-style:none; display:flex; justify-content:space-between; gap:12px; }
  .hc-faq summary::after { content:"+"; font-size:18px; color:var(--blue); } .hc-faq[open] summary::after { content:"\\2212"; }
  .hc-faq-a { padding:12px 18px 16px; font-size:14px; color:#555; border-top:1px solid #f2f2f2; }
  .hc-foot { background:#0f1b2d; color:#9fb0c3; text-align:center; font-size:12px; padding:24px; }
  .mode-before .after-only { display:none !important; }
  .mode-after .before-only { display:none !important; }
</style>
</head>
<body class="mode-after">
<div class="demo-bar">
  <div><span class="demo-pill">Autommerce Demo</span>HiCart product page transformation &mdash; <strong>${esc(d.sku)}</strong> (<a href="${d.liveUrl}" target="_blank">View live URL</a>)</div>
  <div class="demo-toggle">
    <button type="button" id="btn-before" onclick="setMode('before')">Before (current hicart.com)</button>
    <button type="button" id="btn-after" class="active" onclick="setMode('after')">After (Autommerce enriched)</button>
  </div>
</div>
<div class="hc-announce"><u>Shop Now</u> &amp; Pay by Card, Cash, or Whish</div>
<div class="hc-wrap">
  <div class="hc-head">${LOGO}<div class="hc-search">Search</div><div class="hc-tools"><span>Real Finds</span><span>Gift Card</span></div><div class="hc-right"><span>&#9825;</span><span>Sign in</span><span>&#128722;</span></div></div>
  <div class="hc-nav">${NAV.map((n) => `<span>${n}</span>`).join("")}</div>
  <div class="hc-crumb">Home &nbsp;&rsaquo;&nbsp; <span class="before-only">${esc(d.beforeTitle)}</span><span class="after-only">${esc(d.afterTitle)}</span></div>
</div>

<main class="hc-wrap hc-main">
  <div class="hc-grid">
    <div>
      <div class="hc-gallery-main">
        ${discount ? `<span class="hc-off">${discount}% Off</span>` : ""}
        <span class="hc-badge after-only" id="badge">Autommerce AI Gallery &middot; 1 of ${d.afterImages.length}</span>
        <img id="main-img" src="${d.afterImages[0]}" alt="${esc(d.afterTitle)}" />
      </div>
      <div class="hc-thumbs after-only">${thumbs(d.afterImages, "after")}</div>
      <div class="hc-thumbs before-only">${thumbs(d.beforeImages, "before")}</div>
    </div>
    <div>
      <div class="hc-chip after-only">SEO title tag: ${esc(d.titleTag)}</div>
      <h1 class="hc-title after-only">${esc(d.afterTitle)}</h1>
      <h1 class="hc-title before-only">${esc(d.beforeTitle)}</h1>
      <div class="hc-pricebox">${priceHtml}</div>
      <div class="hc-sold"><b>Sold by:</b> <u>${esc(d.vendor)}</u></div>
      ${optionBlock}
      <div class="hc-sku">${esc(d.sku)}</div>
      <div class="after-only">
        <p class="hc-pitch">${esc(d.pitch)}</p>
        <div class="hc-highlights">${d.highlightsHtml}</div>
      </div>
      <div class="hc-qtylabel">Quantity</div>
      <div class="hc-qty"><span>&minus;</span><span>1</span><span>+</span></div>
      <div class="hc-btns"><button type="button" class="hc-cart">Add To Cart</button><span class="hc-later" style="display:flex;align-items:center;justify-content:center">&#9825; Save for Later</span></div>
      <div class="hc-meta after-only">
        <div><b>Category path:</b> ${esc(d.categories)}</div>
      </div>
      <div class="hc-meta before-only"><div><b>Category:</b> ${esc(d.catBefore)}</div></div>
      <div class="before-only">
        <div class="hc-acc"><span>Description</span><span>&#8963;</span></div>
        <div class="hc-desc-body">${esc(d.beforeDescription)}</div>
        <div class="hc-reviews">No reviews</div>
      </div>
      <div class="hc-trust">${trust}</div>
    </div>
  </div>

  <div class="hc-tabs after-only">
    <div class="hc-tab-head">
      <button type="button" class="hc-tab-btn active" onclick="openTab(event,'t-story')">Description &amp; visual showcase</button>
      <button type="button" class="hc-tab-btn" onclick="openTab(event,'t-specs')">Specifications</button>
      <button type="button" class="hc-tab-btn" onclick="openTab(event,'t-style')">Usage &amp; care guide</button>
      <button type="button" class="hc-tab-btn" onclick="openTab(event,'t-faq')">Buyer FAQs (${(d.faqs || []).length})</button>
    </div>
    <div id="t-story" class="hc-panel active">
      <div style="max-width:900px;margin:0 auto 34px"><h3 style="margin:0 0 10px;font-size:22px;font-weight:600">About this product</h3><p style="margin:0;font-size:15.5px;line-height:1.8;color:#333">${esc(d.description)}</p></div>
      <div style="margin:28px 0 36px">${d.vizHtml}</div>
      <div class="hc-grid2">
        <div class="hc-card"><h3>Usage &amp; care guide</h3>${steps}</div>
        <div class="hc-card"><h3>Occasions &amp; gifting</h3><p style="margin:0;font-size:14px;color:#444">${esc(d.profile)}</p></div>
      </div>
    </div>
    <div id="t-specs" class="hc-panel"><div class="hc-specs" style="max-width:860px">${d.specsHtml}</div></div>
    <div id="t-style" class="hc-panel"><div class="hc-grid2"><div class="hc-card"><h3>Usage &amp; care guide</h3>${steps}</div><div class="hc-card"><h3>Occasions &amp; gifting</h3><p style="margin:0;font-size:14px;color:#444">${esc(d.profile)}</p></div></div></div>
    <div id="t-faq" class="hc-panel"><div style="max-width:880px">${faq}</div></div>
  </div>
</main>
<div class="hc-foot">&copy; 2026 HiCart &middot; Demo page generated with Autommerce</div>
<script>
  const afterImgs = ${JSON.stringify(d.afterImages)}; const beforeImgs = ${JSON.stringify(d.beforeImages)};
  function pick(i, btn, kind) {
    const list = kind === 'after' ? afterImgs : beforeImgs;
    document.getElementById('main-img').src = list[i];
    const badge = document.getElementById('badge');
    if (badge && kind === 'after') badge.textContent = 'Autommerce AI Gallery \\u00b7 ' + (i + 1) + ' of ' + list.length;
    for (const el of btn.parentElement.querySelectorAll('.hc-thumb')) el.classList.remove('active');
    btn.classList.add('active');
  }
  function openTab(evt, id) {
    for (const p of document.querySelectorAll('.hc-panel')) p.classList.remove('active');
    for (const b of document.querySelectorAll('.hc-tab-btn')) b.classList.remove('active');
    document.getElementById(id).classList.add('active'); evt.currentTarget.classList.add('active');
  }
  function setMode(mode) {
    document.body.className = 'mode-' + mode;
    document.getElementById('btn-before').classList.toggle('active', mode === 'before');
    document.getElementById('btn-after').classList.toggle('active', mode === 'after');
    document.getElementById('main-img').src = (mode === 'after' ? afterImgs : beforeImgs)[0];
    for (const t of document.querySelectorAll('.hc-thumbs')) { const f = t.querySelector('.hc-thumb'); if (f) { for (const el of t.querySelectorAll('.hc-thumb')) el.classList.remove('active'); f.classList.add('active'); } }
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

  const beforeImages = [];
  for (const src of (pick.allImages?.length ? pick.allImages : [pick.image]).slice(0, 5)) beforeImages.push(await embed(src));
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
  const real = (pick.options || []).find((o) => o.name && o.name !== "Title");
  const trust = pick.tags && /KEEP/.test(pick.tags.join()) ? ["3-5 Business Days", "Genuine Product", "Non-Refundable Product"] : ["3-5 Business Days", "Genuine Product", "Easy Returns"];
  const trustFinal = n === 3 || n === 4 ? ["3-5 Business Days", "Genuine Product", "Easy Returns"] : ["3-5 Business Days", "Genuine Product", "Non-Refundable Product"];

  const data = {
    sku: pick.sku,
    liveUrl: pick.url,
    vendor: pick.vendor,
    price: pick.price,
    compare: pick.comparePrice || 0,
    categories: e.categories,
    catBefore: `${pick.department} / ${pick.category}`,
    beforeTitle: decode(pick.name),
    beforeDescription: pick.description || "(No product description on the current page)",
    optionName: real ? real.name : "",
    optionValues: real ? real.values : [],
    beforeImages,
    afterImages,
    titleTag: e.titleTag,
    afterTitle: e.titleTag.replace(/\s*\|\s*Hi\s*Cart\.?$/i, ""),
    pitch: firstSentences(e.marketingDescription, 2),
    highlightsHtml: find(/highlights/),
    description: e.marketingDescription,
    specsHtml: e.productSpecifications,
    gear: find(/gear|style|care|guide/),
    profile: find(/shopper|use_case|occasion|gift|profile/),
    faqs: e.faq,
    vizHtml,
    trust: trustFinal || trust,
  };
  const slug = pick.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60);
  const file = join(OUT, `hicart-demo-${String(n).padStart(2, "0")}-${slug}.html`);
  writeFileSync(file, page(data), "utf8");
  written.push({ n, file, name: pick.name });
  console.log("Wrote", file, `(${afterImages.length} gallery images, ${beforeImages.length} before images)`);
}
writeFileSync(join("capture/files/hicart", "written.json"), JSON.stringify(written, null, 2));
await browser.close();
