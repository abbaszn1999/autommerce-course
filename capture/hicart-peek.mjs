import { readFileSync } from "node:fs";
const a = JSON.parse(readFileSync("capture/files/hicart/candidates.json", "utf8"));
for (const id of process.argv.slice(2).map(Number)) {
  const p = a.find((x) => x.id === id);
  console.log(JSON.stringify(p, null, 1));
}
