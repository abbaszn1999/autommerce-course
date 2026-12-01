// Report where a Featurebase API key is configured, without printing it.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const home = process.env.USERPROFILE;
const candidates = [
  join(home, ".cursor", "mcp.json"),
  "C:\\Users\\abbas\\Desktop\\projects\\Data entry\\.cursor\\mcp.json",
  "C:\\Users\\abbas\\Desktop\\projects\\Data entry\\.env",
  "C:\\Users\\abbas\\Desktop\\projects\\Data entry\\.env.local",
];
for (const f of candidates) {
  if (!existsSync(f)) continue;
  const text = readFileSync(f, "utf8");
  if (f.endsWith(".json")) {
    const cfg = JSON.parse(text);
    for (const [name, s] of Object.entries(cfg.mcpServers ?? {})) {
      if (!/featurebase/i.test(name + JSON.stringify(s))) continue;
      const shape = JSON.stringify(s, (k, v) => (typeof v === "string" && v.length > 24 && /key|token|auth|bearer/i.test(k + v) ? `<secret ${v.length} chars>` : v));
      console.log(f, name, shape);
    }
  } else {
    for (const line of text.split(/\r?\n/)) if (/featurebase/i.test(line.split("=")[0])) console.log(f, line.split("=")[0], "<set>");
  }
}
