// Lesson 1, first minute: signing in, then creating the "Acme Electronics" demo workspace.
// Two recorded stages: l1-signin and l1-create-workspace.
//   node capture/course/l1-first-minute.mjs --rehearse   everything except the final Create click; stills in qa/course/
//   node capture/course/l1-first-minute.mjs              the real takes (creates the workspace once)
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { BASE_URL, demoLogin, guard, hasLogin, loadWorkspaces, openSession, record, ROOT, saveWorkspaces, settle } from "./rec.mjs";

const REHEARSE = process.argv.includes("--rehearse");
const WORKSPACE = { name: "Acme Electronics", description: "Consumer electronics: audio, wearables, cameras and accessories." };
const QA = join(ROOT, "qa", "course");
mkdirSync(QA, { recursive: true });

if (!hasLogin()) {
  console.log("BLOCKED: DEMO_USER / DEMO_PASS are not set.");
  process.exit(2);
}
if (!REHEARSE && loadWorkspaces().acme) {
  console.log("Acme Electronics was already created by an earlier take; not creating it again.");
  process.exit(3);
}

const { browser, page } = await openSession({ signedIn: false });
const still = (name) => page.screenshot({ path: join(QA, `l1-${name}.png`) });
try {
  // ── Sign in ───────────────────────────────────────────────────────────────
  await page.goto(`${BASE_URL}/login`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  await page.locator("#email").waitFor();
  // The owner's address is typed for real but shown soft-blurred; the field itself stays crisp.
  await page.addStyleTag({ content: "#email { color: transparent !important; text-shadow: 0 0 9px rgba(20,20,30,0.6) !important; }" });
  await settle(page, 1500);
  const { email, password } = demoLogin();
  const doSignIn = async (act) => {
    await act.wait(900);
    await act.move(page.getByRole("button", { name: /Continue with Google/i }), "google");
    await act.wait(900);
    await act.click(page.locator("#email"), "email");
    await act.type(page.locator("#email"), email, { name: "email", secret: true, delay: 45 });
    await act.click(page.locator("#password"), "password");
    await act.type(page.locator("#password"), password, { name: "password", secret: true, delay: 45 });
    await act.wait(300);
    await act.spot("forgot", page.getByText("Forgot password?"));
    await act.move(page.getByText("Forgot password?"), "forgot");
    await act.wait(1100);
    await act.click(page.locator('button[type="submit"]'), "signin", { hold: 200 });
    await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 90_000 });
    act.mark("signed-in");
    await settle(page, 1800);
    await guard(page);
    act.mark("landed", { url: new URL(page.url()).pathname });
  };
  if (REHEARSE) {
    await doSignIn({ wait: (ms) => page.waitForTimeout(ms), move: (l) => l.hover(), click: (l) => l.click(), type: (l, t) => l.fill(t), spot: async () => {}, mark: () => {} });
  } else {
    await record(page, "l1-signin", doSignIn);
  }
  await page.context().storageState({ path: join(ROOT, "capture", ".auth", "course-state.json") });
  console.log(`Signed in; landed on ${new URL(page.url()).pathname}`);
  await still("after-signin");

  // ── Create the workspace ──────────────────────────────────────────────────
  if (!new URL(page.url()).pathname.startsWith("/workspaces/new")) {
    await page.goto(`${BASE_URL}/workspaces`, { waitUntil: "domcontentloaded" });
    await settle(page, 1500);
    await guard(page);
    await still("workspaces");
  }
  const createWorkspace = async (act) => {
    await act.wait(1500);
    if (!new URL(page.url()).pathname.startsWith("/workspaces/new")) {
      await act.click(page.getByRole("button", { name: /New Workspace|Create Workspace/i }).first(), "new-workspace");
      const limit = page.getByText(/Workspace limit reached/i);
      await Promise.race([page.waitForURL(/\/workspaces\/new/, { timeout: 20_000 }), limit.waitFor({ timeout: 20_000 })]);
      if (await limit.isVisible().catch(() => false)) throw new Error("The demo plan's workspace limit is reached; cannot create Acme Electronics.");
      await settle(page, 1200);
    }
    act.mark("form");
    await act.spot("form", page.locator("form"));
    await act.click(page.locator("#name"), "name");
    await act.type(page.locator("#name"), WORKSPACE.name, { name: "name", delay: 70 });
    await act.spot("slug", page.locator("#slug"));
    await act.wait(700);
    await act.click(page.locator("#cms"), "cms");
    await page.getByRole("menuitem", { name: /^Shopify$/ }).waitFor();
    await act.spot("cms-menu", page.getByRole("menu"));
    await act.wait(900);
    await act.click(page.getByRole("menuitem", { name: /^Shopify$/ }), "shopify");
    await act.wait(500);
    await act.click(page.locator("#desc"), "desc");
    await act.type(page.locator("#desc"), WORKSPACE.description, { name: "desc", delay: 30 });
    await act.wait(600);
    await guard(page);
    if (REHEARSE) return;
    await act.click(page.getByRole("button", { name: /^Create Workspace$/ }), "create", { hold: 200 });
    const failed = page.getByText(/already exists|Failed to create workspace/i);
    await Promise.race([page.waitForURL(/\/w\/[^/]+/, { timeout: 60_000 }), failed.waitFor({ timeout: 60_000 })]);
    if (await failed.isVisible().catch(() => false)) throw new Error("Create Workspace failed on the page (slug taken or server error).");
    act.mark("created", { url: new URL(page.url()).pathname });
    saveWorkspaces({ acme: { name: WORKSPACE.name, slug: new URL(page.url()).pathname.split("/")[2] } });
    await settle(page, 2500);
    await guard(page);
    act.mark("dashboard");
    await act.wait(1500);
  };
  if (REHEARSE) {
    await createWorkspace({ wait: (ms) => page.waitForTimeout(ms), move: (l) => l.hover(), click: (l) => l.click(), type: (l, t) => l.fill(t), spot: async () => {}, mark: () => {} });
    await still("create-form-filled");
    console.log("REHEARSAL OK (workspace not created)");
  } else {
    await record(page, "l1-create-workspace", createWorkspace);
    await still("after-create");
  }
} finally {
  await browser.close();
}
