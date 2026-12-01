import { readFileSync, writeFileSync } from "node:fs";

const NEW_TAGS =
  "Return ONLY a comma-separated tag list copied from the client's real FW26 patterns below, replacing {TYPE} with the Type column value (UPPERCASE) exactly. " +
  "CLOTHING (coats, trousers, sweaters, cardigans, t-shirts, dresses, skirts, tops): BIMBA Y LOLA FW26, byl clothing, byl fw26, byl textile, CLOTHING, {TYPE}, WOMEN, women clothing, WOMEN {TYPE}. " +
  "ACCESSORIES (scarves, shawls, hats, gloves, key rings): ACCESSORIES, BIMBA Y LOLA FW26, byl accessories, byl fw26, {TYPE}, WOMEN, women accessories, WOMEN {TYPE}. " +
  "JEWELRY (necklaces, earrings, rings, bracelets): BIMBA Y LOLA FW26, byl accessories, byl fw26, BYL Jewelry, JEWELRY, {TYPE}, WOMEN, women accessories, WOMEN {TYPE}. " +
  "BAGS (shoulder, tote, crossbody, clutch, pouch and hand bags): BAGS, BIMBA Y LOLA FW26, byl bags, byl fw26, LEATHER GOODS LUGGAGE, WOMEN, WOMEN BAGS. " +
  "WALLETS: BIMBA Y LOLA FW26, byl accessories, byl fw26, SMALL LEATHER GOODS, WALLETS, WOMEN, women accessories, WOMEN WALLETS. " +
  "PURSES: BIMBA Y LOLA FW26, byl bags, byl fw26, PURSES, SMALL LEATHER GOODS, WOMEN, women bags, WOMEN PURSES. " +
  "SHOES (boots, ballerinas, sneakers, sandals): BIMBA Y LOLA FW26, byl fw26, byl shoes, FOOTWEAR, {TYPE}, WOMEN, women shoes, WOMEN {TYPE}. " +
  "Example for a coat: BIMBA Y LOLA FW26, byl clothing, byl fw26, byl textile, CLOTHING, JACKETS AND COATS, WOMEN, women clothing, WOMEN JACKETS AND COATS.";

for (const f of ["capture/myholdal-ci-run.mjs", "capture/myholdal-ci-configure.mjs"]) {
  let t = readFileSync(f, "utf8");
  const start = t.indexOf('"Return ONLY a comma-separated tag list');
  if (start < 0) throw new Error("tags instruction not found in " + f);
  const end = t.indexOf('",', start);
  t = t.slice(0, start) + JSON.stringify(NEW_TAGS).slice(0, -1) + t.slice(end);
  writeFileSync(f, t);
  console.log("patched", f);
}
