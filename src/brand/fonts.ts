import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

/**
 * The brand font is Uni Neue (Latin) and Expo (Arabic). Their files are not
 * available yet, so Kanit stands in: squared geometric shapes and a full
 * weight + italic range, close to Uni Neue's heavy headlines and light italics.
 *
 * The Kanit files (Google Fonts v17, latin subset) are bundled in
 * public/fonts/kanit so renders need no network access.
 */
export const BRAND_FONT = "Kanit";

const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";

const FACES: [style: "normal" | "italic", weight: string][] = [
  ["normal", "300"],
  ["normal", "400"],
  ["normal", "500"],
  ["normal", "600"],
  ["normal", "700"],
  ["normal", "800"],
  ["italic", "300"],
  ["italic", "400"],
  ["italic", "600"],
];

if (typeof document !== "undefined") {
  const handle = delayRender("Loading bundled Kanit font files");
  Promise.all(
    FACES.map(([style, weight]) => {
      const face = new FontFace(BRAND_FONT, `url(${staticFile(`fonts/kanit/Kanit-${style}-${weight}.woff2`)}) format("woff2")`, {
        style,
        weight,
        unicodeRange: LATIN,
      });
      return face.load().then((loaded) => document.fonts.add(loaded));
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => cancelRender(err));
}
