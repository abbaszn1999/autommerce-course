// Fetch every live help-center article page and save a compact text version for review.
// Usage: node kb/dump-articles.mjs <articles-list-dump.json>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const raw = readFileSync(process.argv[2], "utf8");
const list = JSON.parse(raw.slice(raw.indexOf("{"))).data;
mkdirSync("kb/articles", { recursive: true });

const decode = (s) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

function toText(html) {
  let t = html;
  t = t.replace(/<iframe[^>]*src="([^"]+)"[^>]*><\/iframe>/g, "\n[VIDEO $1]\n");
  t = t.replace(/<video[^>]*src="([^"]+)"[^>]*>[\s\S]*?<\/video>/g, "\n[VIDEO $1]\n");
  t = t.replace(/<img[^>]*?alt="([^"]*)"[^>]*>/g, "\n[IMG alt=\"$1\"]\n");
  t = t.replace(/<img[^>]*>/g, "\n[IMG]\n");
  t = t.replace(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/g, (_, n, x) => `\n${"#".repeat(Number(n))} ${x}\n`);
  t = t.replace(/<tr[^>]*>([\s\S]*?)<\/tr>/g, (_, row) => "\n| " + row.replace(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g, "$1 | ") + "\n");
  t = t.replace(/<li[^>]*>/g, "\n- ");
  t = t.replace(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, "[$2]($1)");
  t = t.replace(/<(strong|b)>([\s\S]*?)<\/\1>/g, "**$2**");
  t = t.replace(/<code>([\s\S]*?)<\/code>/g, "`$1`");
  t = t.replace(/<\/(p|div|ul|ol|blockquote)>/g, "\n");
  t = t.replace(/<[^>]+>/g, "");
  t = decode(t);
  return t.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

const all = [];
for (const a of list) {
  const url = `https://autommerce.featurebase.app/en/help/articles/${a.slug}`;
  const html = await (await fetch(url)).text();
  const start = html.indexOf('id="hc-body"');
  if (start < 0) {
    console.log("no body", a.id, a.title);
    continue;
  }
  const open = html.indexOf(">", start) + 1;
  // The body ends where the article footer (feedback / related) begins.
  const endMarkers = ['<div class="mt-', "Did this answer your question", "</article>"];
  let end = html.length;
  for (const m of endMarkers) {
    const i = html.indexOf(m, open);
    if (i > 0 && i < end) end = i;
  }
  const text = toText(html.slice(open, end));
  const doc = `# ${a.title}\nid ${a.id} · collection ${a.parentId} · order ${a.order ?? ""} · ${url}\n\n${text}\n`;
  writeFileSync(`kb/articles/${a.id}.md`, doc);
  all.push({ id: a.id, title: a.title, chars: text.length, imgs: (text.match(/\[IMG/g) ?? []).length, videos: (text.match(/\[VIDEO/g) ?? []).length });
}
for (const r of all) console.log(`${r.id}\t${r.chars}\timg ${r.imgs}\tvid ${r.videos}\t${r.title}`);
