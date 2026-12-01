# Course capture: resume notes (updated Tue 1 Dec 2026)

Lessons 1 and 2 are recorded, voiced (cedar) and edited. The finals are delivered to `out/course/` and the
owner is reviewing them. **Do not start Lesson 3 until the owner approves Lessons 1 and 2.**

## Clips recorded and verified

Each clip has its video in `public/captures/course/<folder>/video.mp4` and its event log in
`src/course/captures/<folder>.json`. Frames were checked for every one.

| Folder | Length | What it shows |
|---|---|---|
| `l1-signin` | 16.2 s | Sign-in page (first minute, approved) |
| `l1-create-workspace` | 22.7 s | Workspaces list, New Workspace, Acme Electronics created (first minute, approved) |
| `l1-switch` | 21.2 s | Switcher menu (client names allowed), All workspaces page, Acme card, user menu > Switch Workspace |
| `l1-header` | 20.6 s | Logo, workspace, Messages (hover), light/dark toggled and back, user menu, Sign out hovered |
| `l1-sidebar` | 25.3 s | Search, Ctrl K "cat", Catalog, Agents (hover only), Workspace groups |
| `l1-dash` | 24.2 s | Needs your attention, number cards (blurred), agents, catalog runs, taxonomy card, New import / Ask Vera |
| `l1-settings` | 30.8 s | General, Integrations > Connect > Shopify fields and scopes, back, WooCommerce fields. Nothing connected |
| `l1-team` | 18.9 s | Invite member, sara@example.com, Editor, Send invite hovered only, Role permissions |
| `l1-usage` | 12.1 s | What Uses Credits, Credit Transaction Log (amounts blurred) |
| `l1-subscription` | 16.7 s | Monthly/Yearly toggle, plans, Manage Billing hovered. There is no "Buy extra credits" button |
| `l2-variants` | 17.0 s | Acme Variants project: "3 products · 7 rows", "3 variants", ACM-WH5 expanded, Expand all |
| `l2-categories` ... `l2-agent` | | As before (see the Lesson 2 edit in `src/course/lesson2.tsx`) |

The Northline workspace could not be created (the account's workspace limit is reached), so the variants
demo is a second project, "Acme Variants" (id in `capture/.auth/course-workspaces.json`, `variantsProject`),
inside Acme Electronics.

## Credits

- Before the Lesson 2 runs: 7,389.606. After Agent Mode: 7,355.865. **Total used: about 33.7 of the
  ~150 cap.** The Lesson 1 clips and `l2-variants` (Dec 1) ran no AI jobs.

## Edit

- `src/course/lesson1.tsx`: `FIRST_MINUTE` (approved, unchanged) plus the rest of Lesson 1 (`LESSON1`).
- `src/course/lesson2.tsx`: `LESSON2`.
- Compositions `Course-L1-cedar` and `Course-L2-cedar` in `src/course/CourseRoot.tsx`.
- Music beds rotate at chapter cards (`src/course/music.ts`).
- Shots can carry `blurs` (frosted boxes); used on `l1-switch` (client workspace description) and
  `l2-agent` (credit balance in the plan).
- Check lengths, chapter starts and every event reference without rendering:
  `npx esbuild qa/course/timeline.tsx --bundle --platform=node --outfile=capture/course/.tmp/timeline.cjs --log-level=error; node capture/course/.tmp/timeline.cjs`
- Stills: `powershell -File qa/course/stills.ps1 <composition> <out-prefix> <frame> ...` (after
  `npx remotion bundle src/course/index.ts --out-dir capture/course/.tmp/bundle`).
- Delivery: render to `out/course/review/L*-master.mp4`, then `py qa\p2-deliver-final.py <master> <final>`
  (two-pass loudnorm -16 LUFS, -1.5 dBTP, AAC 320k, faststart, video copied).

## Narration

Applied the fixes listed earlier, plus: `l1-switch` (no second demo workspace), `l1-team` (roles as the
Role permissions card states them), `l1-subscription` (no "buy extra credits"), `l1-settings-2/3` (Shopify
scopes, then WooCommerce and Test Connection, nothing connected on screen). `l2-sources-1` and `l2-protip`
were rephrased so the voice doesn't drop their last sentence. Check dropped words with
`node qa/course/vo-words.mjs cedar l` (misses on "autommerce", "colour", "adds", "source finder" are
transcription spellings, not drops).

## Lesson 3 (not started)

Waits for the owner's approval of Lessons 1 and 2. Remaining recordings then: `l3-vera`, `l3-ads` (hover
only; never open the Google Ads or Meta Ads pages).

## Watch for

- Login: `capture/.auth/course-state.json`; `session.mjs` signs in again with `DEMO_USER` / `DEMO_PASS`
  from the environment. Never print them.
- Event names ending in a digit (`row-1`) must be referenced with `#1` (`click:row-1#1`), or the engine
  reads "-1" as a time offset.
- A stray `capture/course/l2-b.mjs.tmp` exists; unused, left in place (nothing is deleted in this project).
- No browser, recorder or node process is left running after a session.
