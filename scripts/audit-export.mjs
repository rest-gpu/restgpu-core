import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { load } from "cheerio";
import { applyElysiumPalette } from "../lib/elysium-palette.mjs";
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
  const expectedIcons =
    JSON.parse(
      fs.readFileSync(
        "lib/reference/pages/" +
          routes.find((entry) => entry.path === route).file +
          ".json",
        "utf8",
      ),
    )
      .sections.map((section) => section.html)
      .join("")
      .split("M2.84 24h").length - 1;
  const officialPath = load(
    fs.readFileSync("public/brand/elysium-mark.svg", "utf8"),
    { xmlMode: true },
  )("path").attr("d");
  const networkIcons = $('svg[data-network-icon="elysium"]');
  if (networkIcons.length !== expectedIcons)
    issues.push(route + " is missing an Elysium badge icon");
  networkIcons.each((_, icon) => {
    if ($(icon).find("path").attr("d") !== officialPath)
      issues.push(route + " has incorrect Elysium artwork");
  });
  if (
    $("path")
      .toArray()
      .some((el) => ($(el).attr("d") || "").startsWith("M2.84 24h"))
  )
    issues.push(route + " still uses the Robinhood feather");
  if ($('a[href*="robinhood"]').length)
    issues.push(route + " links to the previous chain");
  $("[style],[fill],[stroke],[stop-color]").each((_, element) => {
    for (const attr of ["style", "fill", "stroke", "stop-color"]) {
      const value = $(element).attr(attr) || "";
      if (applyElysiumPalette(value) !== value)
        issues.push(route + " has an old theme color in " + attr);
    }
  });
  const visible = $.root().clone();
  visible.find("script,style").remove();
  if (/robinhood|chain id 4663/i.test(visible.text()))
    issues.push(route + " contains previous-chain text");
  if (/usdg/i.test(visible.text()) || $('a[href*="paxos.com/usdg"]').length)
    issues.push(route + " contains previous payment token metadata");
  if ($('path').toArray().some((el) => ($(el).attr('d') || '').startsWith('M69.092 15.352')))
    issues.push(route + " contains the old token illustration");
  if (route === "/" && $('#how-stage img[data-rest-token-art][src="/brand/rest-token.png"]').length !== 2)
    issues.push("Walkthrough is missing REST token images");
  if (/idlex/i.test(visible.text()))
    issues.push(route + " contains legacy brand text");
  $("[aria-label],[alt],[title],[placeholder],meta[content]").each((_, el) => {
    for (const attr of ["aria-label", "alt", "title", "placeholder", "content"])
      if (/idlex/i.test($(el).attr(attr) || ""))
        issues.push(route + " legacy metadata: " + attr);
  });
  if ($('img[src="/reference-assets/images/logo-tile.png"]').length)
    issues.push(route + " uses the legacy logo");
  if (!$('img[src="/brand/rest-token.png"]').length)
    issues.push(route + " is missing the REST logo");
  if ($('link[rel="icon"]').attr("href") !== "/brand/rest-token.png")
    issues.push(route + " has the wrong favicon");
  if ($('meta[name="token:ticker"]').attr("content") !== "$REST")
    issues.push(route + " has the wrong ticker");
  if ($('meta[name="token:contract"]').attr('content') !== '0x724256CD933C47231DfdC302B7eE0962b774227c' || $('meta[name="token:status"]').attr('content') !== 'live')
    issues.push(route + " has incorrect REST token metadata");
  if (/0x524988ccc8d7a23566e2fffb24b1b07e5aa2f134|contracts are live|Launched on Elysium|Jobs (?:have been )?running since epoch 0/i.test(visible.text()))
    issues.push(route + " contains stale source-network claims");
  if (route === "/" && ($('[data-rest-copy-ca]').attr('data-rest-copy-ca') !== '0x724256CD933C47231DfdC302B7eE0962b774227c' || $('[data-rest-copy-ca]').is(':disabled') || $('[data-rest-contract-panel] code').text() !== '0x724256CD933C47231DfdC302B7eE0962b774227c'))
    issues.push("Homepage is missing the enabled official CA field");
  if ($('a[href*="github.com"],a[href*="x.com/idlexnetwork"]').length)
    issues.push(route + " has a legacy social link");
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
for (const file of [
  "app/reference.css",
  "app/fidelity.css",
  "lib/reference-art/hero.mjs",
  "lib/reference-art/film.mjs",
  "lib/reference-art/mini-gpu.mjs",
  "lib/reference-art/backdrop.mjs",
]) {
  const text = fs.readFileSync(file, "utf8");
  if (applyElysiumPalette(text) !== text)
    issues.push(file + " contains legacy palette values");
}
console.log(
  JSON.stringify(
    { routes: routes.length, references, assets: assets.length, issues },
    null,
    2,
  ),
);
if (issues.length) process.exitCode = 1;
