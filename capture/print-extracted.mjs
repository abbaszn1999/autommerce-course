import { readFileSync } from "node:fs";

const d = JSON.parse(readFileSync("capture/files/kaystore/extracted-demo-items.json", "utf8"));
console.log("=== CI ROW 1 ===");
console.log("titleTag:", d.ciRow1.enrichedData.titleTag);
console.log("categories:", d.ciRow1.enrichedData.categories);
console.log("marketingDescription:\n", d.ciRow1.enrichedData.marketingDescription);
console.log("productSpecifications:\n", d.ciRow1.enrichedData.productSpecifications);
console.log("faq:\n", JSON.stringify(d.ciRow1.enrichedData.faq, null, 2));
console.log("custom_key_selling_highlights_html:\n", d.ciRow1.enrichedData.custom_key_selling_highlights_html);
console.log("custom_interior_styling_care_guide:\n", d.ciRow1.enrichedData.custom_interior_styling_care_guide);
console.log("custom_room_placement_gifting_profile:\n", d.ciRow1.enrichedData.custom_room_placement_gifting_profile);
console.log("imageUrls:", d.ciRow1.enrichedData.imageUrls);
console.log("galRow1:", JSON.stringify(d.galRow1, null, 2));
console.log("vizRow1 keys:", Object.keys(d.vizRow1 || {}), "images:", d.vizRow1?.images);

console.log("\n=== CI ROW 9 ===");
console.log("titleTag:", d.ciRow9.enrichedData.titleTag);
console.log("categories:", d.ciRow9.enrichedData.categories);
console.log("marketingDescription:\n", d.ciRow9.enrichedData.marketingDescription);
console.log("productSpecifications:\n", d.ciRow9.enrichedData.productSpecifications);
console.log("faq:\n", JSON.stringify(d.ciRow9.enrichedData.faq, null, 2));
console.log("custom_key_selling_highlights_html:\n", d.ciRow9.enrichedData.custom_key_selling_highlights_html);
console.log("custom_interior_styling_care_guide:\n", d.ciRow9.enrichedData.custom_interior_styling_care_guide);
console.log("custom_room_placement_gifting_profile:\n", d.ciRow9.enrichedData.custom_room_placement_gifting_profile);
console.log("imageUrls:", d.ciRow9.enrichedData.imageUrls);
console.log("galRow9:", JSON.stringify(d.galRow9, null, 2));
console.log("vizRow9 keys:", Object.keys(d.vizRow9 || {}), "images:", d.vizRow9?.images);
