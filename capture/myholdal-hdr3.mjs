import ExcelJS from "exceljs";
const val = (v) => (v && typeof v === "object" ? (v.text ?? v.result ?? JSON.stringify(v)) : v);
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile("C:/Users/abbas/Downloads/Export_2026-11-06_110946.xlsx");
const ws = wb.worksheets[0];
const head = []; ws.getRow(1).eachCell({includeEmpty:true},(c,i)=>head[i]=String(val(c.value)??""));
const g = (r, n) => { const v = val(ws.getRow(r).getCell(head.indexOf(n)).value); return v == null ? "" : String(v); };
const cols = ["Category: ID","Variant Country of Origin","Variant Metafield: mm-google-shopping.gender [single_line_text_field]","Variant Metafield: mm-google-shopping.condition [single_line_text_field]","Variant Metafield: mm-google-shopping.age_group [single_line_text_field]","Variant Metafield: mm-google-shopping.size_system [single_line_text_field]","Variant Metafield: mm-google-shopping.size_type [single_line_text_field]","Variant Metafield: mm-google-shopping.mpn [single_line_text_field]","Metafield: mm-google-shopping.age_group [string]","Metafield: mc-facebook.google_product_category [string]","Variant Taxable","Variant Requires Shipping","Variant Weight Unit","Published: Online Store","Image Type","Variant Barcodes Command","Gift Card","Template Suffix","Variant Image"];
for (const c of cols) { const d = {}; for (let r = 2; r <= ws.rowCount; r++) { if (g(r,"Vendor")!=="BIMBA Y LOLA") continue; const v=g(r,c).slice(0,70); if(v) d[v]=(d[v]||0)+1; } console.log(c, JSON.stringify(Object.entries(d).sort((a,b)=>b[1]-a[1]).slice(0,6))); }
// category id examples
for (let r=2;r<=ws.rowCount;r++) if (g(r,"Category: Name")==="Scarves & Shawls"){ console.log(g(r,"Category: ID"), "|", g(r,"Category"), "|", g(r,"Type"), "|", g(r,"Tags")); break; }
for (let r=2;r<=ws.rowCount;r++) if (g(r,"Top Row")==="true" && /Scarves/.test(g(r,"Category: Name"))){ console.log(g(r,"Title"),"|",g(r,"Type"),"|",g(r,"Tags"),"|",g(r,"Handle")); }
