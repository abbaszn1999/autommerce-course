// Checks the recorder on the public sign-in page without signing in: glide, click, type, rebuild.
// Usage: node capture/course/test-recorder.mjs
import { openSession, record, BASE_URL, settle } from "./rec.mjs";

const { browser, page } = await openSession({ signedIn: false });
try {
  await page.goto(`${BASE_URL}/login`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await settle(page, 1500);
  await record(page, "_test-recorder", async (act) => {
    await act.wait(600);
    await act.click(page.locator("#email"), "email");
    await act.type(page.locator("#email"), "demo@acme-electronics.com", { name: "email" });
    await act.spot("forgot", page.getByText("Forgot password?"));
    await act.move(page.getByText("Forgot password?"), "forgot");
    await act.wait(700);
  });
} finally {
  await browser.close();
}
