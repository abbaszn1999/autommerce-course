import { readFileSync, writeFileSync } from "node:fs";

const load = (f) => readFileSync(f, "utf8").replace(/\r\n/g, "\n");
function mk(src, dst, pairs, regexes = []) {
  let t = load(src);
  for (const [a, b] of pairs) {
    if (!t.includes(a)) throw new Error(`${src} missing: ${a.slice(0, 70)}`);
    t = t.split(a).join(b);
  }
  for (const [re, b] of regexes) {
    if (!re.test(t)) throw new Error(`${src} regex missing: ${re}`);
    t = t.replace(re, () => b);
  }
  writeFileSync(dst, t);
  console.log(dst, "leftover refs:", (t.match(/sportsexperts|sports experts|Sports Experts|SportsExperts/g) || []).length);
}
const J = JSON.stringify;

// ---------- CI ----------
const block = (t, fn, title, text, newTitle) => {
  const re = new RegExp(`(await ${fn}\\(\\s*)"${title.replace(/[()&]/g, "\\$&")}",(\\s*)"[^"]*"`);
  if (!re.test(t)) throw new Error("block missing " + title);
  return t.replace(re, (_, a, b) => `${a}${J(newTitle || title)},${b}${J(text)}`);
};
{
  let t = load("capture/sportsexperts-ci.mjs");
  const rep = (a, b) => {
    if (!t.includes(a)) throw new Error("ci missing: " + a.slice(0, 60));
    t = t.split(a).join(b);
  };
  rep("sportsexperts-ci.mjs", "pearl-ci.mjs");
  rep('"sportsexperts" Catalog Intelligence project in workspace abc (10 sports products, 10 categories)', '"pearlbrands" Catalog Intelligence project in workspace abc (15 products, 15 categories)');
  rep('"SportsExperts.xlsx"', '"PearlBrands.xlsx"');
  rep('PROJECT_NAME = "sportsexperts"', 'PROJECT_NAME = "pearlbrands"');
  rep('"Sports Experts Lebanon"', '"Pearl Brands"');
  rep("sportsexpertsCiSessionId", "pearlCiSessionId");
  rep('includes("sports experts")', 'includes("pearl")');
  rep("'sportsexperts'", "'pearlbrands'");
  rep("sportsexperts-ci-done.png", "pearl-ci-done.png");
  rep("SPORTSEXPERTS_CI_DONE", "PEARL_CI_DONE");
  rep(
    "Curated 10-item sports catalog from sportsexperts-lb.com, one product from each of 10 categories: Tennis, Padel, Trail Running, Hiking, Basketball, Football, Swimming, Cycling, Gym & Fitness and Apparel. Product names are kept exactly as the store lists them.",
    "Curated 15-item multi-brand catalog from pearlbrandsonline.com, one product from each of 15 categories: Fragrance, Haircare, Makeup, Skincare, Bath & Body, Women Bags, Women Footwear, Women Clothing, Men Bags, Men Clothing, Fine Jewelry (necklace and ring), Kids, Baby and Home. Product names are kept exactly as the store lists them."
  );
  t = t.replace(
    /"Assign 1 to 2 clean department[^"]*"/,
    J(
      "Assign 1 to 2 clean department and subcategory paths tailored to a multi-brand luxury department store like Pearl Brands (e.g., Beauty > Fragrance > Eau de Parfum, Beauty > Haircare > Treatments & Serums, Beauty > Makeup > Lips, Beauty > Skincare > Complexion, Beauty > Bath & Body > Mists, Women > Bags > Mini Bags, Women > Footwear > Sneakers, Women > Clothing > Jackets & Puffers, Men > Bags > Backpacks, Men > Clothing > T-Shirts, Jewelry > Necklaces & Pendants, Jewelry > Rings, Kids > Girl > Jackets & Coats, Kids > Baby Girl > Dresses, Home > Candles)."
    )
  );
  t = block(t, "setColumnInstruction", "Title tag", "Write a high-converting luxury retail SEO title tag (55-65 characters) in the format: [Brand] [Clean Product Name] - [Key Type / Size / Feature] | Pearl Brands. Decode store codes and clean up messy titles (e.g. remove SKU colour codes, vendor suffixes like '| Michael Kors', and ALL CAPS).");
  t = block(t, "setColumnInstruction", "Product description", "Write an elegant, persuasive 130-160 word product description for Pearl Brands (a Lebanese multi-brand luxury destination for beauty, fashion, jewelry, kids and home). Explain what the product is, who it is for, the real materials, notes, ingredients or construction behind it, and how it feels in use or on wear. Only state facts supported by the product data or the web sources found; never invent specifications, ingredients, notes or materials. Close with a refined reason to choose it or a gifting moment.");
  t = block(t, "setColumnInstruction", "Product specifications", "Return the complete product specifications as a clean, semantic HTML table (<table>, <thead>, <tbody>, <tr>, <th>, <td> only, no markdown fences). Use two columns: 'Specification' and 'Details'. Cover Brand, SKU / Model Reference, Department, Category, Gender / Age Group, Size / Volume / Dimensions, Colour, Material / Key Notes / Key Ingredients, Season or Collection and Care or Usage. Include only values supported by the data or web sources.");
  t = block(t, "setColumnInstruction", "FAQ section", "Generate 4 helpful buyer FAQs and answers specific to this product covering who it is for, size / fit / volume or capacity, how to use or wear it (or key notes / ingredients / materials) and care, authenticity or gifting. Only use facts supported by the data or sources.");
  t = block(t, "addCustomColumn", "Key Selling Highlights (HTML)", "Return a rich HTML feature highlight block (<ul> with 5 <li> items, each starting with <strong>Key Highlight:</strong> followed by a concise 12-16 word benefit). Spotlight the signature notes, ingredients, materials or construction, who it is for, wearability or longevity, and the brand heritage. Use pure HTML tags only, no markdown fences.");
  t = block(t, "addCustomColumn", "Gear Guide", "Provide a 3-step guide tailored to this product: (1) How to use, apply or wear it for the best result, (2) What to pair it with (complementary products, outfits, layering, routine) from a luxury department store, and (3) How to care for, store and make it last.", "Style & Care Guide");
  t = block(t, "addCustomColumn", "Shopper & Use-Case Profile", "Identify the ideal occasions (everyday, evening, travel, wedding, holiday, birthday, newborn gift, housewarming), the target shopper persona, and 2 complementary cross-sell categories from Pearl Brands.", "Occasion & Gift Profile");
  writeFileSync("capture/pearl-ci.mjs", t);
  console.log("capture/pearl-ci.mjs leftover refs:", (t.match(/sportsexperts|Sports Experts|gear/gi) || []).length);
}

// ---------- gallery ----------
const gallPairs = [
  ['"sportsexperts" Products Gallery', '"pearlbrands" Products Gallery'],
  ["sportsexperts-gallery.mjs", "pearl-gallery.mjs"],
  ['"SportsExperts.xlsx"', '"PearlBrands.xlsx"'],
  ['PROJECT_NAME = "sportsexperts"', 'PROJECT_NAME = "pearlbrands"'],
  ["sportsexpertsGallerySessionId", "pearlGallerySessionId"],
  ["'sportsexperts'", "'pearlbrands'"],
  ["out/qa/sportsexperts-gallery", "out/qa/pearl-gallery"],
  ["SPORTSEXPERTS_GALLERY_DONE", "PEARL_GALLERY_DONE"],
  ["async function selectRows(list, total = 10)", "async function selectRows(list, total = 15)"],
  ["selectRows([1, 2, 3, 4])", "selectRows([1, 2, 3, 4, 5, 6])"],
  ["Scraping rows 1-4", "Scraping rows 1-6"],
  ["selectRows([5, 6, 7])", "selectRows([7, 8, 9, 10])"],
  ["Generate Standard rows 5-7", "Generate Standard rows 7-10"],
  ["selectRows([8, 9, 10])", "selectRows([11, 12, 13, 14, 15])"],
  ["Generate Premium rows 8-10", "Generate Premium rows 11-15"],
];
mk("capture/sportsexperts-gallery.mjs", "capture/pearl-gallery.mjs", gallPairs, [
  [
    /const SCRAPE_INSTRUCTION =\n  "[^"]*";/,
    `const SCRAPE_INSTRUCTION =\n  ${J(
      "Prioritize the official brand product pages (e.g. ysl beauty, kerastase, michaelkors, hogan, tumi, ralphlauren) and authorized luxury retailers. Select high-resolution studio packshots on a clean white background first, followed by alternate angles (side, back, open, detail), texture or swatch close-ups, and on-model or lifestyle campaign shots. Exclude watermarks, marketplace screenshots, low-resolution thumbnails and other colorways, sizes or models."
    )};`,
  ],
  [
    /const GENERATE_INSTRUCTION =\n  "[^"]*";/,
    `const GENERATE_INSTRUCTION =\n  ${J(
      "Stage each Pearl Brands product as a premium luxury-department-store campaign: soft natural window light, champagne marble, silk and warm travertine surfaces, shallow depth of field, and on-model or in-use moments where natural (skin, wrist, shoulder, nursery, living room). Preserve 100% product fidelity: exact colorway, logos, packaging text, proportions, materials, stones and textures. Create 4 distinct gallery shots: (1) elegant hero placement, (2) 45-degree editorial angle with soft reflections, (3) macro close-up of the key detail (texture, stitching, stones, label, nozzle or cap), and (4) styled lifestyle vignette with complementary props and a premium gift box."
    )};`,
  ],
]);

// ---------- gallery scrape2 ----------
mk(
  "capture/sportsexperts-gallery-scrape2.mjs",
  "capture/pearl-gallery-scrape2.mjs",
  [
    ["sportsexpertsGallerySessionId", "pearlGallerySessionId"],
    ["sportsexperts gallery project", "pearlbrands gallery project"],
    ["out/qa/sportsexperts-gallery-scrape2-done.png", "out/qa/pearl-gallery-scrape2-done.png"],
    ["SPORTSEXPERTS_SCRAPE2_DONE", "PEARL_SCRAPE2_DONE"],
  ],
  []
);

// ---------- visualizer ----------
mk(
  "capture/sportsexperts-visualizer.mjs",
  "capture/pearl-visualizer.mjs",
  [
    ['"sportsexperts" Products Visualizer', '"pearlbrands" Products Visualizer'],
    ["sportsexperts-visualizer.mjs", "pearl-visualizer.mjs"],
    ['"SportsExperts.xlsx"', '"PearlBrands.xlsx"'],
    ['PROJECT_NAME = "sportsexperts"', 'PROJECT_NAME = "pearlbrands"'],
    ["sportsexpertsVisualizerSessionId", "pearlVisualizerSessionId"],
    ["'sportsexperts'", "'pearlbrands'"],
    ["out/qa/sportsexperts-visualizer-done.png", "out/qa/pearl-visualizer-done.png"],
    ["SPORTSEXPERTS_VISUALIZER_DONE", "PEARL_VISUALIZER_DONE"],
    ["async function selectRows(list, total = 10)", "async function selectRows(list, total = 15)"],
    ['await runBatch("Sport rows", [1, 2, 5, 6, 7, 9], "Sport");', 'await runBatch("Luxury rows", [1, 3, 11, 12, 15], "Luxury");'],
    ['await runBatch("Outdoor rows", [3, 4, 8], "Outdoor");', 'await runBatch("Editorial rows", [4, 5, 6, 10, 13, 14], "Editorial");'],
    ['await runBatch("Lifestyle row", [10], "Lifestyle");', 'await runBatch("Minimal rows", [2, 7, 8, 9], "Minimal");'],
  ],
  [
    [
      /const STORY_INSTRUCTION =\n  "[^"]*";/,
      `const STORY_INSTRUCTION =\n  ${J(
        "Create elevated, magazine-worthy visual storytelling for Pearl Brands, a Lebanese multi-brand luxury destination, in the Showcase layout. Open with an evocative editorial headline and a sensory hook that fits the product (a scent, a texture, a fabric, a sparkle). Structure each visual section around a concrete benefit: (1) The product in a refined editorial setting that shows its scale and presence, (2) A macro close-up of the key detail that proves quality (notes and packaging, ingredients and texture, stitching and hardware, stones and gold, fabric and trims), and (3) How it fits a real life moment: daily ritual, evening out, travel, a child's wardrobe, a gift or the home, plus care and gifting tips. Preserve 100% product fidelity: exact colorway, logos, packaging text, proportions, materials and textures in every generated scene."
      )};`,
    ],
  ]
);
