// Print the live HTML around a phrase (images kept, other markup stripped).
// Usage: node kb/around.mjs <slug> <phrase>
const [slug, phrase] = process.argv.slice(2);
const html = await (await fetch(`https://autommerce.featurebase.app/en/help/articles/${slug}`)).text();
const i = html.indexOf(phrase);
if (i < 0) {
  console.log("phrase not found");
  process.exit(0);
}
const seg = html
  .slice(i - 1500, i + 400)
  .replace(/(src|srcset)="[^"]+"/g, "")
  .replace(/<(?!img|\/?p\b|br|\/?h\d)[^>]+>/g, "");
console.log(seg);
