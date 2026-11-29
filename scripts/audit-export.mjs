import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { load } from "cheerio";
const routes = JSON.parse(fs.readFileSync("lib/reference/routes.json", "utf8"));
const docs = new Map(
  routes.map((route) => [
    route.path,
    load(
      fs.readFileSync(
        route.path === "/"
          ? "out/index.html"
          : "out" + route.path + "/index.html",
        "utf8",
      ),
    ),
  ]),
);
const issues = [];
let references = 0;
for (const [route, $] of docs) {
  $(
    "a[href],img[src],link[href],script[src],video[src],video[poster],source[src],audio[src]",
  ).each((_, el) => {
    for (const attr of ["href", "src", "poster"]) {
      const value = $(el).attr(attr);
      if (
        !value ||
        (!value.startsWith("/") && !value.startsWith("#")) ||
        value.startsWith("//")
      )
        continue;
      const url = new URL(
        value,
        "https://local" + route + (route.endsWith("/") ? "" : "/"),
      );
      const routeKey = url.pathname.replace(/\/$/, "") || "/";
      references++;
      if (attr === "href" && url.hash) {
        const target = docs.get(routeKey);
        if (
          target &&
          !target("[id]")
            .toArray()
            .some(
              (el) =>
                target(el).attr("id") === decodeURIComponent(url.hash.slice(1)),
            )
        )
          issues.push(route + " missing anchor " + value);
      }
      let file = path.join(
        path.resolve("out"),
        decodeURIComponent(url.pathname),
      );
      if (fs.existsSync(file) && fs.statSync(file).isDirectory())
        file = path.join(file, "index.html");
      if (!fs.existsSync(file))
        issues.push(route + " missing resource " + value);
    }
  });
}
const assets = JSON.parse(fs.readFileSync("lib/reference/assets.json", "utf8"));
for (const asset of assets) {
  const bytes = fs.readFileSync("public" + asset.local);
  if (crypto.createHash("sha256").update(bytes).digest("hex") !== asset.sha256)
    issues.push("Asset hash mismatch: " + asset.local);
}
console.log(
  JSON.stringify(
    { routes: routes.length, references, assets: assets.length, issues },
    null,
    2,
  ),
);
if (issues.length) process.exitCode = 1;
