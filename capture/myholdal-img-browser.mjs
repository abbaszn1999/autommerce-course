// Does a Palacio de Hierro image load as <img> from the app origin, with and without referrer?
import { goto, openSession, settle } from "./lib.mjs";
const { browser, page } = await openSession();
const urls = {
  palacio:
    "https://www.elpalaciodehierro.com/dw/image/v2/BDKB_PRD/on/demandware.static/-/Sites-palacio-master-catalog/default/dw5eeadbe8/images/45673769/large/45673769_x1.jpg?sh=1152&sw=960",
};
try {
  await goto(page, "/catalog-intelligence");
  await settle(page, 1500);
  // use the real URL from the data
  const { readFileSync } = await import("node:fs");
  const chk = JSON.parse(readFileSync("capture/files/myholdal-img-check.json", "utf8"));
  const real = chk.filter((c) => /elpalaciodehierro/.test(c.url)).slice(0, 2).map((c) => c.url);
  real.push(...chk.filter((c) => /lfmall/.test(c.url)).slice(0, 1).map((c) => c.url));
  real.push(...chk.filter((c) => /md-fashion/.test(c.url)).slice(0, 1).map((c) => c.url));
  real.push(...chk.filter((c) => /elcorteingles/.test(c.url)).slice(0, 1).map((c) => c.url));
  for (const url of real) {
    for (const policy of ["", "no-referrer"]) {
      const r = await page.evaluate(
        ({ url, policy }) =>
          new Promise((resolve) => {
            const img = new Image();
            if (policy) img.referrerPolicy = policy;
            img.onload = () => resolve(`OK ${img.naturalWidth}x${img.naturalHeight}`);
            img.onerror = () => resolve("FAIL");
            img.src = url + (url.includes("?") ? "&" : "?") + "cb=" + Math.random();
            setTimeout(() => resolve("TIMEOUT"), 15000);
          }),
        { url, policy }
      );
      console.log(new URL(url).host, policy || "(default referrer)", r);
    }
  }
} finally {
  await browser.close();
}
