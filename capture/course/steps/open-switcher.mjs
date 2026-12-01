// Probe step: opens the workspace switcher, prints its items, then the user menu.
export default async function (page) {
  await page.getByRole("button", { name: "Switch workspace" }).click();
  await page.waitForTimeout(1200);
  console.log("SWITCHER:", (await page.locator('[role="menu"] [role="menuitem"], [role="menu"] a, [role="menu"] button').allInnerTexts()).map((t) => t.replace(/\s+/g, " ")).join(" | "));
  await page.screenshot({ path: "qa/course/probe/switcher.png" });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: /Abbas/ }).first().click();
  await page.waitForTimeout(1200);
  console.log("USERMENU:", (await page.locator('[role="menu"] [role="menuitem"], [role="menu"] [role="menuitemradio"]').allInnerTexts()).map((t) => t.replace(/\s+/g, " ")).join(" | "));
  await page.screenshot({ path: "qa/course/probe/usermenu.png" });
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+K");
  await page.waitForTimeout(1000);
  await page.keyboard.type("cat", { delay: 80 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: "qa/course/probe/palette.png" });
  await page.keyboard.press("Escape");
}
