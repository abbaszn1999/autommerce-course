import { readFileSync } from "node:fs";
const p = JSON.parse(readFileSync("capture/files/myholdal-ci-result.json", "utf8"));
const seen = new Set();
for (const r of p.rows) {
  const h = r.originalData.Handle;
  if (seen.has(h)) continue;
  seen.add(h);
  const e = r.enrichedData || {};
  console.log(
    [r.originalData.REFERENCIAS, e.custom_title, "|", e.custom_type, "|", e.categories, "|", e.custom_tags, "|", e.custom_image_file_name, "|", e.custom_metafield_title_tag_string?.length].join(" ")
  );
}
