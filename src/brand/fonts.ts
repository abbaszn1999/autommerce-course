import { loadFont } from "@remotion/google-fonts/Kanit";

/**
 * The brand font is Uni Neue (Latin) and Expo (Arabic). Their files are not
 * available yet, so Kanit stands in: squared geometric shapes and a full
 * weight + italic range, close to Uni Neue's heavy headlines and light italics.
 */
const upright = loadFont("normal", { weights: ["300", "400", "500", "600", "700", "800"], subsets: ["latin"] });
loadFont("italic", { weights: ["300", "400", "600"], subsets: ["latin"] });

export const BRAND_FONT = upright.fontFamily;
