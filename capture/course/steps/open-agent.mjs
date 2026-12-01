// Probe step: opens Agent Mode in a Catalog Intelligence project.
export default async function (page) {
  await page.locator('[data-agent-id="sheet"]').waitFor({ timeout: 120_000 });
  await page.getByLabel("Open Agent Mode").click();
  await page.waitForTimeout(2500);
}
