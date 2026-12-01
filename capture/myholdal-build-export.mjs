// Reshapes the Catalog Intelligence result of the MYHOLDAL pilot into the client's Matrixify "Products" layout
// (same 206 columns, same order as Export_2026-11-06_110946.xlsx).
// Row logic: rows per product = max(#variants, #images); row i carries variant i and image i; product-level fields on the top row.
import { readFileSync } from "node:fs";
import ExcelJS from "exceljs";

const CLIENT = "C:/Users/abbas/Downloads/Export_2026-11-06_110946.xlsx";
const RESULT = "capture/files/myholdal-ci-result.json";
const OUT = process.env.OUT || "capture/files/MYHOLDAL-BimbaYLola-FW26-Matrixify-Pilot.xlsx";
const val = (v) => (v && typeof v === "object" ? (v.text ?? v.result ?? JSON.stringify(v)) : v);

// header of the client's export
const cwb = new ExcelJS.Workbook();
await cwb.xlsx.readFile(CLIENT);
const cws = cwb.worksheets[0];
const header = [];
cws.getRow(1).eachCell({ includeEmpty: true }, (c, i) => (header[i - 1] = String(val(c.value) ?? "")));
while (header.length && !header[header.length - 1]) header.pop();

// category map: names the client already uses (id, path, google category) + the extra ones this pilot needs
const clientCats = JSON.parse(readFileSync("capture/files/myholdal-client-categories.json", "utf8"));
const extra = {
  Hats: ["aa-2-17", "Apparel & Accessories > Clothing Accessories > Hats", "173"],
  "Gloves & Mittens": ["", "Apparel & Accessories > Clothing Accessories > Gloves & Mittens", ""],
  Pants: ["aa-1-12", "Apparel & Accessories > Clothing > Pants", "204"],
  "Coats & Jackets": ["", "Apparel & Accessories > Clothing > Outerwear > Coats & Jackets", ""],
  Boots: ["", "Apparel & Accessories > Shoes > Boots", "187"],
  "Wallets & Money Clips": ["aa-5-5", "Apparel & Accessories > Handbags, Wallets & Cases > Wallets & Money Clips", "2668"],
};
const catMap = { ...clientCats, ...extra };
const catAlias = { "Ankle Boots": "Boots" };

const result = JSON.parse(readFileSync(RESULT, "utf8"));
const groups = new Map();
for (const r of result.rows) {
  const h = r.originalData.Handle;
  if (!groups.has(h)) groups.set(h, []);
  groups.get(h).push(r);
}

const rows = [];
const review = [];
const fileNames = [];
let productCount = 0;

for (const [handle, members] of groups) {
  members.sort((a, b) => a.rowIndex - b.rowIndex);
  const prim = members.find((m) => m.enrichedData?.custom_title) || members[0];
  const e = prim.enrichedData || {};
  const o0 = members[0].originalData;
  productCount += 1;

  let catName = e.categories || "";
  if (catAlias[catName]) catName = catAlias[catName];
  if (/shopper/i.test(o0["NOMBRE EN"] || "")) catName = "Shopper Bags";
  if (catName === "Clutch Bags" || catName === "Tote Bags") catName = catName; // keep
  const cat = catMap[catName] || ["", "", ""];

  const images = (e.imageUrls || []).map((i) => i.imageUrl).filter(Boolean);
  const nRows = Math.max(members.length, images.length, 1);
  const alt = e.custom_image_alt_text || "";

  for (let i = 0; i < nRows; i++) {
    const m = members[i];
    const o = m?.originalData;
    const row = {};
    row["Handle"] = handle;
    row["Command"] = "NEW";
    row["Title"] = e.custom_title || "";
    row["Vendor"] = o0.Vendor;
    row["Type"] = e.custom_type || "";
    row["Tags"] = e.custom_tags || "";
    row["Tags Command"] = "REPLACE";
    row["Status"] = o0.Status || "Draft";
    row["Gift Card"] = "false";
    row["Row #"] = i + 1;
    row["Category: ID"] = cat[0];
    row["Category: Name"] = catName;
    row["Category"] = cat[1];
    if (i === 0) {
      row["Body HTML"] = e.custom_body_html || "";
      row["Top Row"] = "true";
      row["Metafield: title_tag [string]"] = e.custom_metafield_title_tag_string || "";
      row["Metafield: description_tag [string]"] = e.custom_metafield_description_tag_string || "";
      row["Metafield: mm-google-shopping.age_group [string]"] = "0-80";
      if (cat[2]) row["Metafield: mc-facebook.google_product_category [string]"] = cat[2];
    }
    if (images[i]) {
      row["Image Type"] = "IMAGE";
      row["Image Src"] = images[i];
      row["Image Command"] = "NEW";
      row["Image Position"] = i + 1;
      row["Image Alt Text"] = alt;
    }
    if (o) {
      row["Variant Command"] = "NEW";
      row["Option1 Name"] = o["Option1 Name"];
      row["Option1 Value"] = o["Option1 Value"];
      row["Option2 Name"] = o["Option2 Name"];
      row["Option2 Value"] = o["Option2 Value"];
      if (o["Option3 Name"] && o["Option3 Value"]) {
        row["Option3 Name"] = o["Option3 Name"];
        row["Option3 Value"] = o["Option3 Value"];
      }
      row["Variant Position"] = i + 1;
      row["Variant SKU"] = o["Variant SKU"] || o.SKU;
      row["Variant Barcodes"] = String(o["Variant Barcodes"] || o.EAN || "");
      row["Variant Barcodes Command"] = "REPLACE";
      row["Variant Price"] = o["Variant Price"] || "";
      row["Variant Compare At Price"] = o["Variant Compare At Price"] || "";
      row["Variant Taxable"] = "true";
      row["Variant Inventory Tracker"] = "shopify";
      row["Variant Inventory Policy"] = "deny";
      row["Variant Fulfillment Service"] = "manual";
      row["Variant Inventory Qty"] = o["Variant Inventory Qty"] || "";
      row["Variant Requires Shipping"] = "true";
      row["Variant Weight Unit"] = "kg";
      row["Variant Country of Origin"] = o["MADE IN"] || "";
    }
    rows.push(row);
  }

  fileNames.push({
    Handle: handle,
    "Image File Name": e.custom_image_file_name || "",
    "Image Alt Text": alt,
    "Image URLs (first)": images[0] || "",
  });
  review.push({
    Handle: handle,
    Reference: o0.REFERENCIAS,
    Title: e.custom_title || "",
    Variants: members.length,
    Images: images.length,
    Category: catName,
    "Source URL": (e.sourceUrls || [])[0]?.uri || "",
    "Image source page": (e.imageSourceUrls || [])[0]?.uri || "",
    "Needs attention": [
      !images.length ? "no images found" : images.length < 3 ? "only " + images.length + " image(s)" : "",
      !cat[0] ? "category id missing" : "",
    ]
      .filter(Boolean)
      .join("; "),
  });
}

const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet("Products");
ws.addRow(header);
for (const r of rows) {
  const arr = header.map((h) => (r[h] === undefined || r[h] === "" ? null : r[h]));
  ws.addRow(arr);
}
ws.getRow(1).font = { bold: true };
ws.views = [{ state: "frozen", ySplit: 1, xSplit: 2 }];
for (const name of ["Variant Barcodes"]) {
  const c = header.indexOf(name) + 1;
  ws.getColumn(c).numFmt = "@";
}
const widths = { Handle: 44, Title: 42, "Body HTML": 60, Tags: 60, "Image Src": 60, "Image Alt Text": 50, "Metafield: title_tag [string]": 56, "Metafield: description_tag [string]": 70 };
header.forEach((h, i) => (ws.getColumn(i + 1).width = widths[h] || 16));

const wr = wb.addWorksheet("Review (not for import)");
const rk = Object.keys(review[0]);
wr.addRow(rk);
review.forEach((r) => wr.addRow(rk.map((k) => r[k])));
wr.getRow(1).font = { bold: true };
rk.forEach((k, i) => (wr.getColumn(i + 1).width = k === "Handle" || k === "Source URL" || k === "Image source page" || k === "Title" ? 60 : 18));

const wf = wb.addWorksheet("Image file names");
const fk = Object.keys(fileNames[0]);
wf.addRow(fk);
fileNames.forEach((r) => wf.addRow(fk.map((k) => r[k])));
wf.getRow(1).font = { bold: true };
fk.forEach((k, i) => (wf.getColumn(i + 1).width = k === "Image File Name" ? 60 : k === "Handle" ? 60 : 50));

await wb.xlsx.writeFile(OUT);
console.log("WROTE", OUT, "| products", productCount, "| rows", rows.length, "| columns", header.length);
console.log("products without images:", review.filter((r) => !r.Images).length);
console.log("categories without id:", [...new Set(review.filter((r) => /category id/.test(r["Needs attention"])).map((r) => r.Category))]);
