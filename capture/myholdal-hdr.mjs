import ExcelJS from "exceljs";
const val = (v) => (v && typeof v === "object" ? (v.text ?? v.result ?? JSON.stringify(v)) : v);
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile("C:/Users/abbas/Downloads/Export_2026-11-06_110946.xlsx");
const ws = wb.worksheets[0];
console.log(wb.worksheets.map(w=>w.name), ws.rowCount, ws.columnCount);
const head = []; ws.getRow(1).eachCell({includeEmpty:true},(c,i)=>head[i]=String(val(c.value)??""));
console.log(JSON.stringify(head.slice(1)));
const rows=[]; for (let r=2;r<=ws.rowCount;r++){ const o={}; head.forEach((h,i)=>{ if(!h) return; const v=val(ws.getRow(r).getCell(i).value); if(v!==null&&v!==undefined&&v!=="") o[h]=String(v).slice(0,110)}); rows.push(o);}
const top = rows.findIndex(o=>o["Top Row"]);
console.log("top index", top);
for (const i of [top, top+1, top+2, top+3]) console.log(i, JSON.stringify(rows[i]));
