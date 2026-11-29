import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
const urls = [
  "/downloads/idlex-node-windows.zip",
  "/downloads/idlex-mcp.zip",
  "/downloads/idlex-skill.zip",
  "/skill.md",
  "/changelog/feed.xml",
  "/videos/idlex-node-setup.mp4",
  "/videos/idlex-node-setup-poster.jpg",
];
const records = [];
for (const url of urls) {
  const r = await fetch("https://www.idlex.network" + url, {
    signal: AbortSignal.timeout(45000),
  });
  if (!r.ok) {
    console.log(url, r.status);
    continue;
  }
  const bytes = Buffer.from(await r.arrayBuffer());
  const dest = "public" + url;
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, bytes);
  records.push({
    source: "https://www.idlex.network" + url,
    local: url,
    bytes: bytes.length,
    sha256: crypto.createHash("sha256").update(bytes).digest("hex"),
    type: "original-reference-download",
  });
  console.log(url, bytes.length);
}
const file = "lib/reference/assets.json";
const assets = JSON.parse(await fs.readFile(file, "utf8"));
for (const item of assets) {
  const bytes = await fs.readFile("public" + item.local);
  item.sha256 = crypto.createHash("sha256").update(bytes).digest("hex");
}
await fs.writeFile(
  file,
  JSON.stringify(
    [
      ...new Map(
        [...assets, ...records].map((item) => [item.local, item]),
      ).values(),
    ],
    null,
    2,
  ),
);
