// Fast-seeking proxies of course recordings for Remotion: same size and frame count, every 5th frame a
// keyframe, no B-frames, yuv420p (TV range). Originals stay untouched.
// Output: public/captures/course/proxy/<stage>.mp4, listed in src/course/captures/proxies.json
// (ClipPlayer plays the proxy for every listed stage).
// Usage: node capture/course/make-proxies.mjs <stage|prefix*> [...]
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const ROOT = join("public", "captures", "course");
const LIST = join("src", "course", "captures", "proxies.json");
const wanted = process.argv.slice(2);
if (!wanted.length) throw new Error("Usage: node capture/course/make-proxies.mjs <stage|prefix*> ...");
const match = (s) => wanted.some((w) => (w.endsWith("*") ? s.startsWith(w.slice(0, -1)) : s === w));
const stages = readdirSync(ROOT).filter((s) => match(s) && existsSync(join(ROOT, s, "video.mp4")));
mkdirSync(join(ROOT, "proxy"), { recursive: true });
const done = new Set(existsSync(LIST) ? JSON.parse(readFileSync(LIST, "utf8")) : []);

const nvenc = spawnSync("ffmpeg", ["-hide_banner", "-encoders"], { encoding: "utf8" }).stdout.includes("h264_nvenc");
const codec = nvenc
  ? ["-c:v", "h264_nvenc", "-preset", "p5", "-rc", "vbr", "-cq", "21", "-b:v", "0"]
  : ["-c:v", "libx264", "-preset", "ultrafast", "-crf", "18"];

const frames = (file) =>
  spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=nb_frames", "-of", "csv=p=0", file], { encoding: "utf8" }).stdout.trim();

for (const stage of stages) {
  const src = join(ROOT, stage, "video.mp4");
  const out = join(ROOT, "proxy", `${stage}.mp4`);
  const t0 = Date.now();
  const r = spawnSync(
    "ffmpeg",
    ["-v", "error", "-y", "-i", src, "-an", "-vf", "scale=in_range=pc:out_range=tv,format=yuv420p", ...codec, "-g", "5", "-bf", "0", "-movflags", "+faststart", out],
    { stdio: "inherit" }
  );
  if (r.status !== 0) throw new Error(`ffmpeg failed for ${stage}`);
  const [a, b] = [frames(src), frames(out)];
  if (a !== b) throw new Error(`${stage}: frame count ${b} differs from the original ${a}`);
  done.add(stage);
  writeFileSync(LIST, JSON.stringify([...done].sort(), null, 1) + "\n");
  console.log(`PROXY ${stage}: ${b} frames, ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
