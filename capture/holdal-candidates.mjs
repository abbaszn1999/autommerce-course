import { readFileSync } from "node:fs";
const all = JSON.parse(readFileSync("capture/files/holdal/products.json", "utf8"));
const want = [
  ["LONGCHAMP", "TOP HANDLE BAGS"], ["LONGCHAMP", "SHOPPING BAGS"], ["KIPLING", "BACKPACKS"], ["DELSEY", ""], ["VICTORINOX", ""],
  ["ORIS", ""], ["SEIKO", ""], ["DOXA", ""], ["FREDERIQUE CONSTANT", ""], ["S.T. DUPONT", ""],
  ["LACOSTE", "SNEAKERS"], ["LACOSTE", "POLOS"], ["BIMBA Y LOLA", "DRESSES"], ["FRATELLI ROSSETTI", ""], ["ECOALF", ""],
  ["JO MALONE LONDON", ""], ["LA ROCHE POSAY", ""], ["KIEHL'S", ""], ["YVES SAINT LAURENT", ""], ["LANCÔME", ""], ["M·A·C", ""],
  ["DYSON", ""], ["MUSTELA", ""], ["BOBOLI", ""], ["KÉRASTASE", ""], ["GIORGIO ARMANI", ""], ["BEESLINE", ""], ["IMAGES D'ORIENT", ""],
];
for (const [vendor, type] of want) {
  const list = all
    .filter((p) => p.vendor === vendor && (!type || p.product_type === type))
    .filter((p) => p.variants.some((v) => Number(v.price) > 20 && v.available) && p.images[0] && p.images[0].width >= 700)
    .slice(0, 6);
  console.log(`\n## ${vendor} ${type} (${list.length})`);
  for (const p of list) {
    const v = p.variants[0];
    console.log(`${p.id} | ${p.title} | ${p.product_type} | sku ${v.sku} | $${v.price} | img ${p.images[0].width}x${p.images[0].height} (${p.images.length}) | body ${p.body_html.length}`);
  }
}
