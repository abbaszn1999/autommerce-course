import ExcelJS from "exceljs";
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile("capture/files/MYHOLDAL-BimbaYLola-FW26-Matrixify-Pilot.xlsx");
const ws = wb.getWorksheet("Products");
const head = []; ws.getRow(1).eachCell({includeEmpty:true},(c,i)=>head[i]=String(c.value??""));
let shown = 0;
for (let r = 2; r <= ws.rowCount && shown < 9; r++) {
  const h = String(ws.getRow(r).getCell(head.indexOf("Handle")).value);
  if (!/short-black-double-face/.test(h)) continue;
  const o = {}; head.forEach((k,i)=>{ if(!k) return; const v = ws.getRow(r).getCell(i).value; if (v!=null && v!=="" && !/^(Handle|Command|Title|Vendor|Type|Tags|Tags Command|Status|Gift Card)$/.test(k)) o[k] = String(v).slice(0,70); });
  console.log(r, JSON.stringify(o)); shown++;
}
console.log(wb.worksheets.map(w=>w.name+":"+w.rowCount));
