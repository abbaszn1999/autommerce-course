import ExcelJS from "exceljs";
const val = (v) => (v && typeof v === "object" ? (v.text ?? v.result ?? JSON.stringify(v)) : v);
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile("C:/Users/abbas/Downloads/Export_2026-11-06_110946.xlsx");
const ws = wb.worksheets[0];
const head = []; ws.getRow(1).eachCell({includeEmpty:true},(c,i)=>head[i]=String(val(c.value)??""));
const col = (n) => head.indexOf(n);
const g = (r, n) => { const v = val(ws.getRow(r).getCell(col(n)).value); return v == null ? "" : String(v); };
const dist = {};
for (let r = 2; r <= ws.rowCount; r++) {
  if (g(r, "Vendor") !== "BIMBA Y LOLA" || g(r, "Option1 Name") === "") continue;
  const k = [g(r,"Option1 Name"), g(r,"Option2 Name"), g(r,"Option3 Name")].join(" / ");
  dist[k] = (dist[k] || 0) + 1;
}
console.log(dist);
// show cat / type for BYL
const cat = {};
for (let r = 2; r <= ws.rowCount; r++) { if (g(r,"Top Row")==="true" && g(r,"Vendor")==="BIMBA Y LOLA") { const k=g(r,"Category: Name")+" | "+g(r,"Category"); cat[k]=(cat[k]||0)+1; } }
console.log(cat);
// first clothing example with Size
for (let r = 2; r <= ws.rowCount; r++) if (g(r,"Option3 Name")==="Size" && g(r,"Vendor")==="BIMBA Y LOLA") { for (let k=r;k<r+3;k++){const o={};head.forEach((h,i)=>{if(!h)return;const v=g(k,h);if(v&&/Handle|Row|Top|Title$|Option|Variant (SKU|Barcodes|Position|Image|Price|Command|Inv)|Image (Src|Position|Alt|Command)|Type|Tags|Category|Status|Variant Country|Metafield: (title|desc)|google/.test(h))o[h]=v.slice(0,80)});console.log(JSON.stringify(o))} break; }
