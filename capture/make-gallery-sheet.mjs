// Builds the Lesson 02 gallery worksheet: the same eight Acme Electronics
// products, each with one main product photo (a public URL) and nothing else.
// Products Gallery fills in the rest of each gallery.
import ExcelJS from "exceljs";
import { join } from "node:path";
import { FILES } from "./lib.mjs";

const ROWS = [
  ["ACM-1001", "Sony WH-1000XM5 Wireless Noise Canceling Headphones", "Sony", "WH-1000XM5", "Black", "https://i.ebayimg.com/images/g/JTEAAOSw~fFmkaqL/s-l1600.webp"],
  ["ACM-1002", "Apple AirPods Pro 2 with USB-C Charging Case", "Apple", "MTJV3", "White", "https://mojocameras.com/cdn/shop/files/1694690800_1787391_1_1920x.jpg?v=1721758742"],
  ["ACM-1003", "Samsung Galaxy Watch6 Classic 47mm Bluetooth", "Samsung", "SM-R960", "Black", "https://i5.walmartimages.com/seo/Samsung-Galaxy-Watch6-Classic-Smart-Watch-47mm-Large-Bluetooth-Black_53925617-c97c-4eae-add0-ccfb0a92322b.c532ff3d7b8c11e422151daa903fb108.jpeg?odnBg=FFFFFF&odnHeight=900&odnWidth=900"],
  ["ACM-1004", "Canon EOS R50 Mirrorless Camera with RF-S 18-45mm Lens", "Canon", "EOS R50", "Black", "https://ssephotovideo.com/cdn/shop/files/937842.jpg?v=1780490014&width=1445"],
  ["ACM-1005", "Anker 737 Power Bank PowerCore 24K 140W", "Anker", "A1289", "Black", "https://m.media-amazon.com/images/I/61EUVVvuk1L._AC_SL1500_.jpg"],
  ["ACM-1006", "Logitech MX Master 3S Wireless Performance Mouse", "Logitech", "910-006559", "Graphite", "https://content1.rozetka.com.ua/goods/images/big/306403766.png"],
  ["ACM-1007", "Sony PS5 DualSense Wireless Controller", "Sony", "CFI-ZCT1W", "White", "https://oboxliquidation.com/cdn/shop/products/ps53.png?v=1743196273&width=1946"],
  ["ACM-1008", "Google Nest Mini 2nd Gen Smart Speaker", "Google", "GA00638-US", "Chalk", "https://images.thdstatic.com/productImages/48668ed3-0c1d-4a7e-9b30-d42ccb85acc8/svn/chalk-google-smart-speakers-and-displays-ga00638-us-64_600.jpg"],
];

const book = new ExcelJS.Workbook();
const sheet = book.addWorksheet("Acme Q4 Gallery");
sheet.columns = [
  { header: "SKU", key: "sku", width: 12 },
  { header: "Product Name", key: "name", width: 52 },
  { header: "Brand", key: "brand", width: 12 },
  { header: "Model", key: "model", width: 14 },
  { header: "Color", key: "color", width: 10 },
  { header: "Product Image", key: "image", width: 60 },
];
for (const [sku, name, brand, model, color, image] of ROWS) sheet.addRow({ sku, name, brand, model, color, image });
sheet.getRow(1).font = { bold: true };
const out = join(FILES, "Acme Electronics Q4 - Gallery.xlsx");
await book.xlsx.writeFile(out);
console.log("wrote", out);
