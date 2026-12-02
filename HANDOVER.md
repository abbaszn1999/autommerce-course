# Handover: render Autommerce OS course Lessons 1 and 2 (cloud)

Written 2 Dec 2026 by the Cursor orchestrator for a cloud agent (Claude Code on the web) that has only
this repository. Owner: Abbas Zein (Autommerce).

## The job

Render the two finished course lessons to 1080p, normalise loudness, QA them, and hand the two MP4s back.
Everything is already recorded, voiced and edited. **Rendering needs no network, no API keys and no
login.** Do not record anything, do not regenerate the voice, and do not change the edit unless a QA
check fails (then report first).

| Lesson | Composition ID | Length (approx.) |
|---|---|---|
| Lesson 1: onboarding and the platform | `Course-L1-cedar` | ~4 min 49 s (8,666 frames at 30 fps) |
| Lesson 2: Catalog Intelligence, Categories, Agent Mode | `Course-L2-cedar` | ~11–12 min (~21,000 frames) |

Remotion entry for the course: `src/course/index.ts` (compositions defined in `src/course/CourseRoot.tsx`;
edits in `src/course/lesson1.tsx` and `src/course/lesson2.tsx`).

## Setup (Linux)

```bash
git lfs install && git lfs pull          # recordings, voice, music and images are in Git LFS
npm ci                                    # Remotion 4.0.535, React 19
npx remotion browser ensure               # downloads Chrome Headless Shell
# If Chrome fails to start, install its system libraries (Debian/Ubuntu):
# sudo apt-get install -y libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 \
#   libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2 libpango-1.0-0 libcairo2
npx tsc --noEmit -p tsconfig.json         # must pass (it passed on 2 Dec)
```

`ffmpeg` and `python3` are needed for the loudness pass. If system ffmpeg is missing, Remotion ships one at
`node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg` (put that folder on PATH).

## Render

```bash
npx remotion bundle src/course/index.ts --out-dir capture/course/.tmp/bundle
mkdir -p out/course/review
npx remotion render capture/course/.tmp/bundle Course-L1-cedar out/course/review/L1-master.mp4 --codec=h264 --crf=18
npx remotion render capture/course/.tmp/bundle Course-L2-cedar out/course/review/L2-master.mp4 --codec=h264 --crf=18
```

- Render one lesson at a time. Set `--concurrency` to about the number of CPU cores (check `nproc`) and
  watch memory; lower it if Chrome tabs crash.
- **Speed seen on the owner's laptop (16 threads):** about 15× slower than real time (155 s of rendering per
  10 s of video). Expect Lesson 1 ≈ 75 min and Lesson 2 ≈ 3 h on similar hardware. Report your measured
  speed after the first minute of frames.
- Speed tip: the screen recordings (3200×1800, long GOP) seek slowly. Short-GOP proxies exist for the ten
  Lesson 1 clips in `public/captures/course/proxy/` and are listed in `src/course/captures/proxies.json`;
  `src/course/engine/ClipPlayer.tsx` uses a proxy whenever the stage is listed (pass
  `--props='{"originals":true}'` to force originals). Lesson 2 has no proxies yet. To make them, for each
  `public/captures/course/l2-*/video.mp4`:
  `ffmpeg -i public/captures/course/<stage>/video.mp4 -an -c:v libx264 -preset ultrafast -crf 16 -g 5 -bf 0 -pix_fmt yuv420p public/captures/course/proxy/<stage>.mp4`,
  check the frame count matches the original, then add `<stage>` to `proxies.json` and re-bundle. The
  laptop test showed proxies alone did not remove the bottleneck (the renderer itself is heavy), so only
  do this if it measurably helps.

## Loudness pass (same as the promo deliveries)

```bash
python3 qa/p2-deliver-final.py out/course/review/L1-master.mp4 "out/course/Lesson 1 - Onboarding and the platform (final 1080p).mp4"
python3 qa/p2-deliver-final.py out/course/review/L2-master.mp4 "out/course/Lesson 2 - Catalog Intelligence (final 1080p).mp4"
```

Two-pass loudnorm to −16 LUFS integrated, −1.5 dB true peak, AAC 320k, faststart; video is copied.

## QA before handing back

Extract frames every ~10 s (`ffmpeg -i <final> -vf fps=1/10,scale=960:-1 qa/course/check-%03d.png`) and look
at them all:

- **Credit balance must never be readable.** Blurs are built into the edit (shot `blurs` and the capture
  blur rules). Check especially `l2-agent` in Lesson 2: from about 54 s into that clip a chat line
  "You have about 7,368 credits left" must sit under a frosted box until the end of the clip.
- **No client data.** Workspace names in the switcher and on the Workspaces page are allowed; nothing from
  inside a client workspace may appear. The `l1-switch` description area is blurred on purpose.
- No clipped or overlapping text on slides and captions; cursor and zooms land on the right controls.
- Voice in sync with the actions; no silent gaps or doubled audio at chapter cards.
- Lengths roughly as in the table; the whole course (with a future Lesson 3) must stay ≤ ~30 min.

## Handing the files back

`out/` is git-ignored. Commit the two finals on a new branch through Git LFS (`*.mp4` is already tracked):

```bash
git checkout -b course-renders
mkdir -p deliveries/course
cp "out/course/Lesson 1 - "*"(final 1080p).mp4" "out/course/Lesson 2 - "*"(final 1080p).mp4" deliveries/course/
git add deliveries/course && git commit -m "Course Lessons 1 and 2: final 1080p renders"
git push -u origin course-renders
```

Then report: file names, lengths, sizes, measured loudness, a chapter list with timestamps per lesson,
and anything that looked wrong. Do not merge into `main`.

## Rules (owner's standing constraints)

- Do not commit secrets. There are none needed for rendering; `.env*` and `capture/.auth/` are excluded.
- Do not delete project files.
- Lesson 3 (Vera, Google Ads and Meta Ads in summary) is **not** started and waits for the owner's
  approval of Lessons 1 and 2. It needs live screen recording against the real app with the owner's demo
  login, which stays on the owner's laptop. Do not attempt it in the cloud.
- `capture/course/RESUME.md` is the capture agent's diary. Its first lines say the finals were delivered;
  that is not true yet. Rendering them is this job.
