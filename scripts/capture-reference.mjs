import fs from "node:fs/promises";
import { load } from "cheerio";
const origin = "https://www.idlex.network";
await fs.mkdir("reference/pages", { recursive: true });
const home = await fs.readFile("reference/home.html", "utf8");
const $ = load(home);
const paths = new Set(["/"]);
$("a[href]").each((_, el) => {
  let href = $(el).attr("href");
  if (href.startsWith("/") && !href.startsWith("//")) {
    href = href.split("#")[0].split("?")[0];
    if (href) paths.add(href);
  }
});
const nav = await fs.readFile("reference/chunks/0meonuq9z2ahd.js", "utf8");
for (const m of nav.matchAll(/href:"(\/[a-z][a-z/-]*)"/g)) paths.add(m[1]);
const records = [];
const failures = [];
const queue = [...paths];
async function worker() {
  while (queue.length) {
    const path = queue.shift();
    try {
      const response = await fetch(origin + path, {
        signal: AbortSignal.timeout(30000),
      });
      const text = await response.text();
      if (!response.ok) throw new Error("HTTP " + response.status);
      const file = path === "/" ? "home" : path.slice(1).replaceAll("/", "--");
      await fs.writeFile("reference/pages/" + file + ".html", text);
      const doc = load(text);
      records.push({
        path,
        file,
        title: doc("title").text(),
        description: doc("meta[name=description]").attr("content") || "",
        bytes: text.length,
      });
      console.log("captured", path, text.length);
    } catch (e) {
      failures.push({ path, error: e.message });
      console.log("failed", path, e.message);
    }
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);
await fs.writeFile(
  "reference/pages-manifest.json",
  JSON.stringify({ records, failures }, null, 2),
);
for (const endpoint of ["/api/network/state", "/api/network/rewards/rules"]) {
  try {
    const r = await fetch(origin + endpoint, {
      signal: AbortSignal.timeout(30000),
    });
    const data = await r.text();
    await fs.writeFile(
      "reference/" + endpoint.split("/").at(-1) + ".json",
      data,
    );
    console.log(endpoint, r.status, data.slice(0, 500));
  } catch (e) {
    console.log(e.message);
  }
}
