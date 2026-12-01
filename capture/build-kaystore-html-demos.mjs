import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const extracted = JSON.parse(readFileSync("capture/files/kaystore/extracted-demo-items.json", "utf8"));
const galExtra = JSON.parse(readFileSync("capture/files/kaystore/gal-row1-row9.json", "utf8"));

function resolveVzHtml(rawHtml, signedMap) {
  let out = rawHtml;
  for (const [pathKey, signedUrl] of Object.entries(signedMap || {})) {
    out = out.replaceAll(`vz-storage:${pathKey}`, signedUrl);
  }
  return out;
}

const vizHtml1 = resolveVzHtml(extracted.vizRow1.generatedDescription, extracted.vizSignedUrls);
const vizHtml9 = resolveVzHtml(extracted.vizRow9.generatedDescription, extracted.vizSignedUrls);

const galUrls1 = [
  "https://kaystore.com/wp-content/uploads/2026/02/I138954.jpg",
  "https://www.grenier-alpin.com/cdn/shop/files/3665269375107_1_bf095230-9f7f-434b-9e36-abc3d03cb170.jpg?v=1787211680&width=1000",
  ...(galExtra.row1?.galleryImagePaths || []).map((p) => galExtra.signedUrls?.[p.replace(/^vz-storage:/, "")] || p),
];

const galUrls9 = [
  "https://kaystore.com/wp-content/uploads/2025/10/I138123.jpg",
  ...(galExtra.row9?.galleryImagePaths || []).map((p) => galExtra.signedUrls?.[p.replace(/^vz-storage:/, "")] || p),
];

function buildKaystorePage({
  pageTitle,
  liveUrl,
  breadcrumb,
  beforeTitle,
  afterTitle,
  price,
  slideitInstallment,
  sku,
  model,
  brand,
  categoryText,
  tagsText,
  beforeImages,
  afterImages,
  beforeDescriptionHtml,
  beforeSpecsHtml,
  afterShortPitch,
  afterHighlightsHtml,
  afterDescriptionText,
  afterVisualizerHtml,
  afterSpecsTableHtml,
  afterStylingGuideText,
  afterRoomPlacementText,
  afterFaqs,
}) {
  const faqHtml = afterFaqs
    .map(
      (f, idx) => `
      <details class="ks-faq-item" ${idx === 0 ? "open" : ""}>
        <summary>${f.question}</summary>
        <div class="ks-faq-answer">${f.answer}</div>
      </details>`
    )
    .join("\n");

  const stylingSteps = afterStylingGuideText
    .split(/\n+/)
    .filter(Boolean)
    .map((line) => `<div class="ks-guide-step">${line}</div>`)
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${afterTitle}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Jost:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --ks-red: #e31e24;
      --ks-red-dark: #c4161b;
      --ks-dark: #222222;
      --ks-text: #333333;
      --ks-muted: #777777;
      --ks-border: #e6e6e6;
      --ks-bg-soft: #f8f8f8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Jost', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: var(--ks-text);
      background: #ffffff;
      line-height: 1.6;
    }
    /* Sticky Autommerce Before / After Demo Switcher */
    .demo-bar {
      position: sticky;
      top: 0;
      z-index: 9999;
      background: linear-gradient(90deg, #161326 0%, #2b1454 100%);
      color: #fff;
      padding: 10px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      box-shadow: 0 4px 18px rgba(0,0,0,0.22);
      font-size: 13px;
    }
    .demo-bar-left {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .demo-pill {
      background: #a855f7;
      color: #fff;
      font-weight: 700;
      font-size: 11px;
      padding: 3px 9px;
      border-radius: 999px;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    .demo-toggle {
      display: inline-flex;
      background: rgba(255,255,255,0.12);
      border-radius: 999px;
      padding: 3px;
      gap: 4px;
    }
    .demo-toggle button {
      border: 0;
      background: transparent;
      color: rgba(255,255,255,0.8);
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      padding: 6px 16px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .demo-toggle button.active {
      background: #ffffff;
      color: #1f1235;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    }
    /* Kaystore Top Utility Bar */
    .ks-topbar {
      background: #2b2b2b;
      color: #ffffff;
      font-size: 12px;
      padding: 7px 0;
    }
    .ks-container {
      max-width: 1240px;
      margin: 0 auto;
      padding: 0 24px;
    }
    .ks-topbar-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .ks-topbar a {
      color: #ffffff;
      text-decoration: none;
      margin-left: 16px;
      opacity: 0.9;
    }
    /* Kaystore Main Header */
    .ks-header {
      padding: 20px 0 14px;
      border-bottom: 1px solid var(--ks-border);
    }
    .ks-header-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 28px;
    }
    .ks-logo img {
      height: 54px;
      display: block;
    }
    .ks-search {
      flex: 1;
      max-width: 680px;
      display: flex;
      border: 1px solid #d9d9d9;
      border-radius: 2px;
      overflow: hidden;
    }
    .ks-search input {
      flex: 1;
      border: 0;
      padding: 10px 14px;
      font-size: 14px;
      font-family: inherit;
      outline: none;
    }
    .ks-search button {
      border: 0;
      background: transparent;
      padding: 0 14px;
      cursor: pointer;
      color: #555;
      font-size: 16px;
    }
    .ks-nav {
      display: flex;
      justify-content: center;
      gap: 28px;
      margin-top: 16px;
      font-size: 14px;
      font-weight: 500;
    }
    .ks-nav a {
      color: var(--ks-dark);
      text-decoration: none;
      padding: 4px 0;
    }
    .ks-nav a.ks-maison {
      color: var(--ks-red);
      font-weight: 600;
    }
    /* Product Main Section */
    .ks-product-wrap {
      padding: 36px 0 64px;
    }
    .ks-product-grid {
      display: grid;
      grid-template-columns: 52% 44%;
      gap: 4%;
      align-items: start;
    }
    @media (max-width: 900px) {
      .ks-product-grid { grid-template-columns: 1fr; }
    }
    .ks-gallery-main {
      position: relative;
      border: 1px solid var(--ks-border);
      border-radius: 4px;
      overflow: hidden;
      background: #fff;
      aspect-ratio: 1 / 1;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ks-gallery-main img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }
    .ks-gallery-badge {
      position: absolute;
      top: 12px;
      left: 12px;
      background: rgba(22, 19, 38, 0.85);
      color: #fff;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 4px;
      letter-spacing: 0.04em;
    }
    .ks-thumbs {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(78px, 1fr));
      gap: 10px;
      margin-top: 12px;
    }
    .ks-thumb {
      border: 2px solid var(--ks-border);
      border-radius: 4px;
      overflow: hidden;
      aspect-ratio: 1 / 1;
      cursor: pointer;
      padding: 0;
      background: #fff;
      transition: border-color 0.15s, transform 0.15s;
    }
    .ks-thumb.active, .ks-thumb:hover {
      border-color: var(--ks-red);
      transform: translateY(-1px);
    }
    .ks-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .ks-breadcrumb {
      font-size: 12px;
      text-transform: uppercase;
      color: var(--ks-muted);
      letter-spacing: 0.04em;
      margin-bottom: 8px;
    }
    .ks-title {
      font-size: 27px;
      font-weight: 500;
      color: var(--ks-dark);
      margin: 0 0 12px;
      line-height: 1.28;
    }
    .ks-seo-chip {
      display: inline-block;
      background: #f3e8ff;
      color: #6b21a8;
      border: 1px solid #d8b4fe;
      font-size: 11px;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 4px;
      margin-bottom: 12px;
    }
    .ks-price {
      font-size: 23px;
      font-weight: 700;
      color: var(--ks-dark);
      margin: 8px 0 16px;
    }
    .ks-short-pitch {
      font-size: 14.5px;
      color: #444;
      margin-bottom: 16px;
    }
    .ks-highlights-box {
      background: #fafafa;
      border-left: 3px solid var(--ks-red);
      padding: 12px 16px;
      margin-bottom: 18px;
      border-radius: 0 4px 4px 0;
    }
    .ks-highlights-box ul {
      margin: 0;
      padding-left: 18px;
      font-size: 13.5px;
    }
    .ks-highlights-box li {
      margin-bottom: 6px;
    }
    .ks-highlights-box li:last-child { margin-bottom: 0; }
    .ks-slideit {
      border: 1px solid #d8d8d8;
      border-radius: 6px;
      padding: 12px 16px;
      font-size: 11.5px;
      font-weight: 600;
      color: #333;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .ks-slideit img { height: 20px; }
    .ks-cart-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 22px;
    }
    .ks-qty {
      display: inline-flex;
      border: 1px solid #ddd;
      height: 42px;
      align-items: center;
    }
    .ks-qty button {
      border: 0;
      background: #f9f9f9;
      width: 32px;
      height: 100%;
      cursor: pointer;
      font-size: 15px;
    }
    .ks-qty input {
      width: 42px;
      border: 0;
      text-align: center;
      font-size: 14px;
      font-family: inherit;
    }
    .ks-add-btn {
      background: var(--ks-red);
      color: #fff;
      border: 0;
      height: 42px;
      padding: 0 28px;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      cursor: pointer;
    }
    .ks-meta {
      border-top: 1px solid var(--ks-border);
      padding-top: 14px;
      font-size: 13px;
      color: var(--ks-muted);
    }
    .ks-meta div { margin-bottom: 5px; }
    .ks-meta strong { color: var(--ks-dark); font-weight: 500; }
    /* Tabs Section */
    .ks-tabs-wrap {
      margin-top: 52px;
      border-top: 1px solid var(--ks-border);
    }
    .ks-tab-headers {
      display: flex;
      gap: 32px;
      border-bottom: 1px solid var(--ks-border);
      overflow-x: auto;
    }
    .ks-tab-btn {
      border: 0;
      background: transparent;
      font-family: inherit;
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--ks-muted);
      padding: 16px 0;
      cursor: pointer;
      border-bottom: 2px solid transparent;
      white-space: nowrap;
    }
    .ks-tab-btn.active {
      color: var(--ks-dark);
      border-bottom-color: var(--ks-red);
    }
    .ks-tab-panel {
      display: none;
      padding: 32px 0;
    }
    .ks-tab-panel.active {
      display: block;
    }
    /* Specs Table Styling */
    .ks-specs-wrap table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }
    .ks-specs-wrap th, .ks-specs-wrap td {
      padding: 12px 16px;
      border-bottom: 1px solid var(--ks-border);
      text-align: left;
    }
    .ks-specs-wrap thead th {
      background: var(--ks-bg-soft);
      font-weight: 600;
      color: var(--ks-dark);
    }
    .ks-specs-wrap tbody tr:nth-child(even) {
      background: #fcfcfc;
    }
    .ks-specs-wrap tbody td:first-child, .ks-specs-wrap tbody th:first-child {
      width: 32%;
      font-weight: 600;
      color: var(--ks-dark);
    }
    /* Styling Guide & Room Profile Cards */
    .ks-editorial-grid {
      display: grid;
      grid-template-columns: 1.3fr 1fr;
      gap: 24px;
      margin-top: 28px;
    }
    @media (max-width: 800px) {
      .ks-editorial-grid { grid-template-columns: 1fr; }
    }
    .ks-card {
      border: 1px solid var(--ks-border);
      border-radius: 6px;
      padding: 20px 22px;
      background: #fff;
    }
    .ks-card h3 {
      margin: 0 0 12px;
      font-size: 16px;
      color: var(--ks-dark);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .ks-guide-step {
      font-size: 14px;
      margin-bottom: 10px;
      padding-bottom: 10px;
      border-bottom: 1px dashed #eee;
    }
    .ks-guide-step:last-child { border-bottom: 0; margin-bottom: 0; padding-bottom: 0; }
    /* FAQ Accordion */
    .ks-faq-list {
      max-width: 880px;
    }
    .ks-faq-item {
      border: 1px solid var(--ks-border);
      border-radius: 6px;
      margin-bottom: 10px;
      background: #fff;
      overflow: hidden;
    }
    .ks-faq-item summary {
      padding: 15px 18px;
      font-weight: 600;
      font-size: 15px;
      color: var(--ks-dark);
      cursor: pointer;
      list-style: none;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .ks-faq-item summary::after {
      content: "+";
      font-size: 18px;
      color: var(--ks-red);
      font-weight: 700;
    }
    .ks-faq-item[open] summary::after {
      content: "−";
    }
    .ks-faq-answer {
      padding: 0 18px 16px;
      font-size: 14px;
      color: #555;
      border-top: 1px solid #f2f2f2;
      padding-top: 12px;
    }
    .mode-before .after-only { display: none !important; }
    .mode-after .before-only { display: none !important; }
  </style>
</head>
<body class="mode-after">

  <!-- Autommerce Before / After Demo Switcher -->
  <div class="demo-bar">
    <div class="demo-bar-left">
      <span class="demo-pill">Autommerce Demo</span>
      <span>Kaystore Product Page Transformation — <strong>${sku}</strong> (<a href="${liveUrl}" target="_blank" style="color:#d8b4fe;text-decoration:underline">View Live URL</a>)</span>
    </div>
    <div class="demo-toggle">
      <button type="button" id="btn-before" onclick="setMode('before')">Before (Current Kaystore.com)</button>
      <button type="button" id="btn-after" class="active" onclick="setMode('after')">After (Autommerce Enriched)</button>
    </div>
  </div>

  <!-- Kaystore Top Bar -->
  <div class="ks-topbar">
    <div class="ks-container ks-topbar-inner">
      <div>Welcome To Kaystore</div>
      <div>
        <a href="#">Shop</a>
        <a href="#">My Account</a>
      </div>
    </div>
  </div>

  <!-- Kaystore Header -->
  <header class="ks-header">
    <div class="ks-container">
      <div class="ks-header-row">
        <a class="ks-logo" href="https://kaystore.com/">
          <img src="https://kaystore.com/wp-content/uploads/2024/07/KAY-Store-logo-size-300.png" alt="Kay Store" />
        </a>
        <div class="ks-search">
          <input type="text" placeholder="Search for products..." value="${sku}" readonly />
          <button type="button">&#128269;</button>
        </div>
        <div style="font-size:20px;color:#333;">&#128717;</div>
      </div>
      <nav class="ks-nav">
        <a href="#">Appliances</a>
        <a href="#">Electronics</a>
        <a href="#">Mobiles &amp; Tablets</a>
        <a href="https://kaystore.com/product-category/la-maison/" class="ks-maison">La Maison &#9662;</a>
        <a href="https://kaystore.com/product-category/christmas/">Christmas</a>
        <a href="#">Wedding List</a>
        <a href="#">Khoury Home Prime</a>
      </nav>
    </div>
  </header>

  <!-- Main Product Area -->
  <main class="ks-container ks-product-wrap">
    <div class="ks-product-grid">
      <!-- Left: Product Gallery -->
      <div>
        <div class="ks-gallery-main">
          <span class="ks-gallery-badge after-only" id="gallery-badge">Autommerce AI Gallery · 1 of ${afterImages.length}</span>
          <img id="main-product-img" src="${afterImages[0]}" alt="${afterTitle}" />
        </div>
        <!-- After Thumbnails (Original + Web Scraped + 4 AI Studio/Lifestyle Gallery Shots) -->
        <div class="ks-thumbs after-only" id="thumbs-after">
          ${afterImages
            .map(
              (src, idx) => `
            <button type="button" class="ks-thumb ${idx === 0 ? "active" : ""}" onclick="pickImage('${src}', ${idx}, ${afterImages.length}, this)">
              <img src="${src}" alt="Gallery view ${idx + 1}" />
            </button>`
            )
            .join("")}
        </div>
        <!-- Before Thumbnails -->
        <div class="ks-thumbs before-only" id="thumbs-before">
          ${beforeImages
            .map(
              (src, idx) => `
            <button type="button" class="ks-thumb ${idx === 0 ? "active" : ""}" onclick="pickImage('${src}', ${idx}, ${beforeImages.length}, this)">
              <img src="${src}" alt="Original view ${idx + 1}" />
            </button>`
            )
            .join("")}
        </div>
      </div>

      <!-- Right: Product Info -->
      <div>
        <div class="ks-breadcrumb">${breadcrumb}</div>

        <!-- SEO Title Tag Badge (After Only) -->
        <div class="ks-seo-chip after-only">SEO Title Tag: ${afterTitle}</div>

        <h1 class="ks-title after-only">${afterTitle.replace(/\s*\|\s*Kaystore$/i, "")}</h1>
        <h1 class="ks-title before-only">${beforeTitle}</h1>

        <div class="ks-price">$ ${price}</div>

        <!-- Enriched Editorial Summary & HTML Key Selling Highlights (After Only) -->
        <div class="after-only">
          <p class="ks-short-pitch">${afterShortPitch}</p>
          <div class="ks-highlights-box">
            ${afterHighlightsHtml}
          </div>
        </div>

        <!-- Slideit BNPL Box -->
        <div class="ks-slideit">
          <img src="https://kaystore.com/wp-content/plugins/slideit-bnpl/slideit_logo.svg" alt="Slideit" />
          <span>SPLIT IN 4 PAYMENTS OF <strong>$ ${slideitInstallment}</strong> – NO INTEREST. NO LATE PAYMENT FEES. FAST APPROVALS.</span>
        </div>

        <div class="ks-cart-row">
          <div class="ks-qty">
            <button type="button">-</button>
            <input type="text" value="1" readonly />
            <button type="button">+</button>
          </div>
          <button type="button" class="ks-add-btn">Add to cart</button>
        </div>

        <div class="ks-meta">
          <div><strong>SKU:</strong> ${sku}</div>
          <div class="after-only"><strong>Brand:</strong> ${brand} · <strong>Model:</strong> ${model}</div>
          <div><strong>Category:</strong> ${categoryText}</div>
          <div><strong>Tags:</strong> ${tagsText}</div>
        </div>
      </div>
    </div>

    <!-- Product Tabs -->
    <div class="ks-tabs-wrap">
      <!-- AFTER TABS -->
      <div class="after-only">
        <div class="ks-tab-headers">
          <button type="button" class="ks-tab-btn active" onclick="openTab(event, 'tab-story')">Description &amp; Visual Showcase</button>
          <button type="button" class="ks-tab-btn" onclick="openTab(event, 'tab-specs')">Product Specifications (HTML)</button>
          <button type="button" class="ks-tab-btn" onclick="openTab(event, 'tab-styling')">Interior Styling &amp; Care Guide</button>
          <button type="button" class="ks-tab-btn" onclick="openTab(event, 'tab-faq')">Buyer FAQs (${afterFaqs.length})</button>
        </div>

        <!-- Tab 1: Editorial Description + Embedded Products Visualizer Showcase -->
        <div id="tab-story" class="ks-tab-panel active">
          <div style="max-width:920px;margin:0 auto 32px;">
            <h3 style="margin:0 0 10px;font-size:19px;color:#222;">Editorial Product Description</h3>
            <p style="margin:0;font-size:15.5px;color:#3b3b3b;line-height:1.75;">${afterDescriptionText}</p>
          </div>

          <!-- Embedded Products Visualizer (Showcase Layout) -->
          <div style="margin:28px 0 36px;">
            ${afterVisualizerHtml}
          </div>

          <!-- Specifications + Styling Summary Below Visualizer -->
          <div class="ks-editorial-grid">
            <div class="ks-card">
              <h3>Interior Styling &amp; Care Guide</h3>
              ${stylingSteps}
            </div>
            <div class="ks-card">
              <h3>Room Placement &amp; Gifting Profile</h3>
              <p style="margin:0 0 16px;font-size:14px;color:#444;">${afterRoomPlacementText}</p>
              <h3 style="margin-top:18px;">Frequently Asked Questions</h3>
              <div class="ks-faq-list">
                ${faqHtml}
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 2: HTML Specifications Table -->
        <div id="tab-specs" class="ks-tab-panel">
          <div class="ks-specs-wrap" style="max-width:860px;">
            ${afterSpecsTableHtml}
          </div>
        </div>

        <!-- Tab 3: Styling & Room Guide -->
        <div id="tab-styling" class="ks-tab-panel">
          <div class="ks-editorial-grid">
            <div class="ks-card">
              <h3>3-Step Interior Styling &amp; Care Guide</h3>
              ${stylingSteps}
            </div>
            <div class="ks-card">
              <h3>Ideal Rooms, Shopper &amp; Gifting Profile</h3>
              <p style="margin:0;font-size:14.5px;color:#444;">${afterRoomPlacementText}</p>
            </div>
          </div>
        </div>

        <!-- Tab 4: Buyer FAQs -->
        <div id="tab-faq" class="ks-tab-panel">
          <div class="ks-faq-list">
            ${faqHtml}
          </div>
        </div>
      </div>

      <!-- BEFORE TABS (Current Kaystore.com state) -->
      <div class="before-only">
        <div class="ks-tab-headers">
          <button type="button" class="ks-tab-btn active">Description</button>
          <button type="button" class="ks-tab-btn">Additional information</button>
        </div>
        <div class="ks-tab-panel active">
          <p style="color:#666;font-size:14px;">${beforeDescriptionHtml}</p>
          <div class="ks-specs-wrap" style="max-width:680px;margin-top:18px;">
            ${beforeSpecsHtml}
          </div>
        </div>
      </div>
    </div>
  </main>

  <script>
    const afterImgs = ${JSON.stringify(afterImages)};
    const beforeImgs = ${JSON.stringify(beforeImages)};

    function pickImage(src, idx, total, btn) {
      document.getElementById('main-product-img').src = src;
      const badge = document.getElementById('gallery-badge');
      if (badge) badge.textContent = 'Autommerce AI Gallery · ' + (idx + 1) + ' of ' + total;
      const parent = btn.parentElement;
      for (const el of parent.querySelectorAll('.ks-thumb')) el.classList.remove('active');
      btn.classList.add('active');
    }

    function openTab(evt, panelId) {
      for (const p of document.querySelectorAll('.after-only .ks-tab-panel')) p.classList.remove('active');
      for (const b of document.querySelectorAll('.after-only .ks-tab-btn')) b.classList.remove('active');
      document.getElementById(panelId).classList.add('active');
      evt.currentTarget.classList.add('active');
    }

    function setMode(mode) {
      document.body.className = 'mode-' + mode;
      document.getElementById('btn-before').classList.toggle('active', mode === 'before');
      document.getElementById('btn-after').classList.toggle('active', mode === 'after');
      const list = mode === 'after' ? afterImgs : beforeImgs;
      document.getElementById('main-product-img').src = list[0];
    }
  </script>
</body>
</html>`;
}

// 1) Parure Housse De Couette Alpes Naturel 240X220
const htmlItem1 = buildKaystorePage({
  pageTitle: extracted.ciRow1.enrichedData.titleTag,
  liveUrl: "https://kaystore.com/product/parure-housse-de-couette-alpes-naturel-240x220/",
  breadcrumb: "HOME / LA MAISON / LINEN / BED LINEN & DUVET SETS",
  beforeTitle: "Parure Housse De Couette Alpes Naturel 240X220",
  afterTitle: extracted.ciRow1.enrichedData.titleTag,
  price: "184.00",
  slideitInstallment: "49.68",
  sku: "I138954",
  model: "STOF-138954",
  brand: "Stof",
  categoryText: extracted.ciRow1.enrichedData.categories || "La Maison > Bed Linen & Duvet Sets",
  tagsText: "Bed Linen, Bed sets, La Maison, Linen, Stof",
  beforeImages: ["https://kaystore.com/wp-content/uploads/2026/02/I138954.jpg"],
  afterImages: galUrls1,
  beforeDescriptionHtml: "<em>(No product description on current Kaystore page)</em>",
  beforeSpecsHtml: "<table><tbody><tr><th>Brand</th><td>Stof</td></tr><tr><th>Material</th><td>100% Cotton</td></tr></tbody></table>",
  afterShortPitch:
    "Bring the quiet charm of a mountain retreat into your bedroom with the Stof Alpes Naturel 100% cotton duvet cover set (240 × 220 cm + 2 pillowcases), featuring illustrated skis, evergreen peaks, and red chairlifts on a soft natural ecru ground.",
  afterHighlightsHtml: extracted.ciRow1.enrichedData.custom_key_selling_highlights_html,
  afterDescriptionText: extracted.ciRow1.enrichedData.marketingDescription,
  afterVisualizerHtml: vizHtml1,
  afterSpecsTableHtml: extracted.ciRow1.enrichedData.productSpecifications,
  afterStylingGuideText: extracted.ciRow1.enrichedData.custom_interior_styling_care_guide,
  afterRoomPlacementText: extracted.ciRow1.enrichedData.custom_room_placement_gifting_profile,
  afterFaqs: extracted.ciRow1.enrichedData.faq,
});

// 2) Deluxe Rocky Mountain Spruce
const htmlItem9 = buildKaystorePage({
  pageTitle: extracted.ciRow9.enrichedData.titleTag,
  liveUrl: "https://kaystore.com/product/deluxe-rocky-mountain-spruce/",
  breadcrumb: "HOME / CHRISTMAS / CHRISTMAS TREE DECORATION / CHRISTMAS TREES",
  beforeTitle: "Deluxe Rocky Mountain Spruce",
  afterTitle: extracted.ciRow9.enrichedData.titleTag,
  price: "2,500.00",
  slideitInstallment: "675.00",
  sku: "I138123",
  model: "T4509569",
  brand: "RAZ Imports",
  categoryText: extracted.ciRow9.enrichedData.categories || "Christmas > Christmas Trees",
  tagsText: "Christmas, Christmas Decoration, Christmas Trees, RAZ Imports, La Maison",
  beforeImages: ["https://kaystore.com/wp-content/uploads/2025/10/I138123.jpg"],
  afterImages: galUrls9,
  beforeDescriptionHtml: "T4509569",
  beforeSpecsHtml: "<table><tbody><tr><th>Brand</th><td>Raz</td></tr><tr><th>Model nb</th><td>T4509569</td></tr></tbody></table>",
  afterShortPitch:
    "Anchor your holiday living room with the 9-foot RAZ Imports Deluxe Rocky Mountain Spruce Hinged Christmas Tree—crafted with 1,909 lifelike molded PE/PVC branch tips and 1,100 remote-controlled warm white & multicolor LEDs.",
  afterHighlightsHtml: extracted.ciRow9.enrichedData.custom_key_selling_highlights_html,
  afterDescriptionText: extracted.ciRow9.enrichedData.marketingDescription,
  afterVisualizerHtml: vizHtml9,
  afterSpecsTableHtml: extracted.ciRow9.enrichedData.productSpecifications,
  afterStylingGuideText: extracted.ciRow9.enrichedData.custom_interior_styling_care_guide,
  afterRoomPlacementText: extracted.ciRow9.enrichedData.custom_room_placement_gifting_profile,
  afterFaqs: extracted.ciRow9.enrichedData.faq,
});

const out1 = "C:/Users/abbas/Desktop/projects/automerce-training-videos/out/qa/kaystore-after-alpes-naturel.html";
const out9 = "C:/Users/abbas/Desktop/projects/automerce-training-videos/out/qa/kaystore-after-rocky-mountain-spruce.html";
writeFileSync(out1, htmlItem1, "utf8");
writeFileSync(out9, htmlItem9, "utf8");
console.log("Wrote HTML files:", out1, out9);

const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1200 }, deviceScaleFactor: 1.5 });
try {
  await page.goto(`file:///${out1}`, { waitUntil: "networkidle", timeout: 60_000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: "out/qa/kaystore-demo-page-1-top.png" });
  await page.evaluate(() => window.scrollTo(0, 880));
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "out/qa/kaystore-demo-page-1-showcase.png" });

  await page.goto(`file:///${out9}`, { waitUntil: "networkidle", timeout: 60_000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: "out/qa/kaystore-demo-page-9-top.png" });
  await page.evaluate(() => window.scrollTo(0, 880));
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "out/qa/kaystore-demo-page-9-showcase.png" });
} finally {
  await browser.close();
}
