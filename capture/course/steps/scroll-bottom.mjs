// Probe step: scroll the main content to show the lower part of the page.
export default async (page) => {
  await page.mouse.move(900, 500);
  await page.mouse.wheel(0, 1400);
  await page.waitForTimeout(1500);
};
