import ExcelJS from "exceljs";
import { writeFileSync } from "node:fs";
const val = (v) => (v && typeof v === "object" ? (v.text ?? v.result ?? JSON.stringify(v)) : v);
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile("C:/Users/abbas/Downloads/Export_2026-11-06_110946.xlsx");
const ws = wb.worksheets[0];
const head = []; ws.getRow(1).eachCell({includeEmpty:true},(c,i)=>head[i]=String(val(c.value)??""));
const g = (r, n) => { const v = val(ws.getRow(r).getCell(head.indexOf(n)).value); return v == null ? "" : String(v); };
const cat = {}; const tags = {};
for (let r=2;r<=ws.rowCount;r++) {
  if (g(r,"Top Row")!=="true") continue;
  const cn = g(r,"Category: Name");
  if (cn && cn!=="Uncategorized") cat[cn] = [g(r,"Category: ID"), g(r,"Category"), g(r,"Metafield: mc-facebook.google_product_category [string]")];
  if (/FW26/.test(g(r,"Tags")) && g(r,"Vendor")==="BIMBA Y LOLA") { const k=g(r,"Type"); (tags[k] ??= new Set()).add(g(r,"Tags")); }
}
writeFileSync("capture/files/myholdal-client-categories.json", JSON.stringify(cat,null,1));
console.log(JSON.stringify(cat,null,0));
for (const [k,v] of Object.entries(tags)) console.log(k,"=>",[...v].slice(0,2));
