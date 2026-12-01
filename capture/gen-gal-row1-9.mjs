// Runs Generate Mode (Premium) on Row 1 and Row 9 in the "kaystore" Products Gallery project (2d5bb622-e575-4add-86d4-82a86a67db08)
// so both showcase demo items also have 4 AI gallery images in Products Gallery.
import { writeFileSync } from "node:fs";
import { goto, openSession, settle } from "./lib.mjs";

const WORKSPACE_ID = "164c4c00-74b5-46fb-ae98-42a86a67db08";
const PROJECT_ID = "2d5bb622-e575-4add-86d4-82a86a67db08";
const { browser, page } = await openSession();
const aside = () => page.locator("aside").last();
const runButton = () => page.getByRole("button", { name: /^(Generate gallery|Generating)/ });
const stopButton = () => page.getByRole("button", { name: /^(Stop|Stopping…)$/ });

try {
  await goto(page, `/products-gallery?project=${PROJECT_ID}`);
  await settle(page, 3500);

  await aside().getByRole("button", { name: "Generate", exact: true }).click();
  await page.waitForTimeout(600);
  await aside().getByRole("button", { name: "Premium", exact: true }).click();
  await page.waitForTimeout(400);
  await page.getByLabel("Gallery images").selectOption("4");
  await page.getByLabel("Style").selectOption("lifestyle");
  await page.waitForTimeout(400);

  for (let i = 1; i <= 25; i += 1) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if (await box.count()) {
      if (i === 1 || i === 9) await box.check();
      else await box.uncheck();
    }
  }
  await page.waitForTimeout(600);

  await runButton().click();
  await stopButton().waitFor({ timeout: 90_000 }).catch(() => undefined);
  const started = Date.now();
  while (await stopButton().count()) {
    if (Date.now() - started > 15 * 60_000) break;
    await page.waitForTimeout(8000);
  }
  await settle(page, 3500);

  // Uncheck rows
  for (const i of [1, 9]) {
    const box = page.getByRole("checkbox", { name: `Select row ${i}`, exact: true });
    if ((await box.count()) && (await box.isChecked().catch(() => false))) await box.uncheck();
  }

  const galData = await page.evaluate(async (galId) => {
    const res = await fetch(`/api/gallery/sessions/${galId}?workspaceId=164c4c00-74b5-46fb-ae98-4265d6d40120&includeSignedUrls=1`);
    return res.json();
  }, PROJECT_ID);

  writeFileSync(
    "capture/files/kaystore/gal-row1-row9.json",
    JSON.stringify(
      {
        row1: galData?.worksheet?.rows?.[0],
        row9: galData?.worksheet?.rows?.[8],
        signedUrls: galData?.signedUrls,
      },
      null,
      2
    )
  );
  console.log("Saved gal-row1-row9.json");
} finally {
  await browser.close();
}
