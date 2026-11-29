import fs from "node:fs/promises";
import path from "node:path";
import { load } from "cheerio";
const origin = "https://www.idlex.network";
const manifest = JSON.parse(
  await fs.readFile("reference/pages-manifest.json", "utf8"),
);
const state = JSON.parse(await fs.readFile("reference/state.json", "utf8"));
await fs.mkdir("lib/reference/pages", { recursive: true });
await fs.mkdir("public/reference-assets/fonts", { recursive: true });
await fs.mkdir("public/reference-assets/images", { recursive: true });
const styles = new Set();
const media = new Map();
const assetManifest = [];
const escape = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const short = (s) => s?.slice(0, 6) + "…" + s?.slice(-4);
async function asset(url, dest) {
  if (media.has(url)) return media.get(url);
  const local = "/reference-assets/" + dest;
  media.set(url, local);
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw Error("HTTP " + response.status);
    const bytes = Buffer.from(await response.arrayBuffer());
    await fs.mkdir(path.dirname("public" + local), { recursive: true });
    await fs.writeFile("public" + local, bytes);
    assetManifest.push({ source: url, local, bytes: bytes.length });
    return local;
  } catch (e) {
    media.delete(url);
    throw e;
  }
}
await asset(origin + "/logo-tile.png", "images/logo-tile.png");
for (const [i, job] of state.jobs.filter((j) => j.output_url).entries()) {
  job.local_image = await asset(job.output_url, `images/job-${i + 1}.png`);
}
function strip($) {
  $(
    "script,iframe,object,embed,link[rel=preload],link[rel=modulepreload]",
  ).remove();
  $("*").each((_, node) => {
    for (const key of Object.keys(node.attribs || {})) {
      if (/^on/i.test(key)) $(node).removeAttr(key);
    }
    for (const attr of ["href", "src", "action"]) {
      if (/^javascript:/i.test($(node).attr(attr) || ""))
        $(node).removeAttr(attr);
    }
  });
}
function annotate($) {
  $('a[href="#toolkit"]').attr("href", "/agents#toolkit");
  $('[role=tabpanel][id$="-panel-planner"]').each((_, el) => {
    const panel = $(el);
    panel
      .find("div[aria-hidden=true]")
      .filter((_, node) => $(node).children("span").length === 24)
      .attr("data-schedule-bar", "");
    panel
      .find("p")
      .filter((_, node) => $(node).text() === "Your day")
      .closest(".rounded-xl.bg-surface")
      .children("ul")
      .attr("data-schedule-ranges", "");
  });
  $("#roadmap ol > li").each((i, el) => {
    $(el)
      .removeClass("opacity-0 translate-y-3")
      .attr("data-reference-reveal", "")
      .attr("style", `transition-delay:${i * 90}ms`);
  });
  // Stable hooks leave the reference's original markup and classes intact.
  $("[role=tablist]").each((_, el) => {
    const list = $(el);
    if (list.attr("aria-label") === "What Idlex does")
      list.attr("data-reference-tabs", "console");
    if (list.attr("aria-label") === "How it works, step by step")
      list.attr("data-reference-tabs", "how");
    if (list.attr("aria-label") === "API example")
      list.attr("data-reference-tabs", "api");
  });
  $("button").each((_, el) => {
    const button = $(el),
      label = button.attr("aria-label") || "",
      text = button.text().trim();
    if (/^\d\d:00/.test(label)) button.attr("data-hour", label.slice(0, 2));
    if (
      [
        "While I sleep",
        "Sleep + work",
        "Sleep + work hours",
        "Always on",
        "Custom",
      ].includes(text)
    )
      button.attr(
        "data-preset",
        text.startsWith("While")
          ? "sleep"
          : text.startsWith("Sleep")
            ? "work"
            : text.startsWith("Always")
              ? "always"
              : "custom",
      );
    if (
      button.attr("aria-controls") &&
      button.attr("aria-expanded") !== undefined
    )
      button.attr("data-reference-accordion", "");
    if (/Chapter \d/.test(label))
      button.attr("data-film-chapter", label.match(/\d/)[0]);
    if (label === "Play film") button.attr("data-film-play", "");
    if (/copy/i.test(label)) button.attr("data-reference-copy", "");
  });
  $("button[data-hour]").each((_, el) => {
    let parent = $(el).parent();
    while (parent.length && parent.find("button[data-hour]").length !== 24)
      parent = parent.parent();
    if (parent.length) parent.attr("data-reference-planner", "");
  });
  $("[data-reference-planner]").each((_, el) => {
    let p = $(el);
    while (p.length && !p.find("[data-preset]").length) p = p.parent();
    if (p.length) p.attr("data-reference-planner-root", "");
  });
  $("[data-reference-planner-root]").each((_, el) => {
    let p = $(el);
    while (
      p.length &&
      !p.find("dd").length &&
      !p.find("p").filter((_, p) => /Idle a day/.test($(p).text())).length
    )
      p = p.parent();
    if (p.length) p.attr("data-reference-schedule", "");
  });
  $("#top>div>div")
    .first()
    .children("div")
    .eq(1)
    .find("div")
    .first()
    .attr("data-reference-art", "hero");
  $("#journey")
    .find("div")
    .filter((_, el) => ($(el).attr("class") || "").includes("aspect-video"))
    .first()
    .empty()
    .attr("data-reference-art", "film");
  $("#how-stage div[aria-hidden=true]")
    .filter((_, el) => ($(el).attr("class") || "").includes("aspect-[406/272]"))
    .attr("data-reference-art", "mini-gpu");
  $("#how-stage > div[aria-hidden=true][style]")
    .filter((_, el) => ($(el).attr("style") || "").includes("radial-gradient"))
    .attr("data-reference-backdrop", "dark");
  $("#top div[style]")
    .filter(
      (_, el) =>
        ($(el).attr("class") || "").includes("-z-10") &&
        ($(el).attr("style") || "").includes("radial-gradient"),
    )
    .attr("data-reference-backdrop", "light");
  $("form").attr("data-reference-form", "");
}
function hydrateFixture($) {
  const root = $("#live");
  if (!root.length) return;
  const counts = [
    Number(state.totals.verified).toLocaleString(),
    String(state.nodes.filter((n) => n.online).length),
    "03:28:31",
    String(state.totals.x402_paid),
  ];
  root
    .find("ul")
    .first()
    .children("li")
    .each((i, el) => {
      const ps = $(el).children("p");
      ps.eq(1).text(counts[i]);
      if (i === 0)
        ps.eq(2).text(`${state.totals.cross_checked} re-run by a second node`);
      if (i === 1) ps.eq(2).text(`of ${state.totals.nodes} registered`);
    });
  root
    .find("p")
    .filter((_, el) => $(el).text() === "connecting…")
    .text("Reference snapshot");
  const imageList = root.find("ul").eq(1);
  imageList.empty();
  for (const job of state.jobs.filter((j) => j.local_image).slice(0, 6)) {
    imageList.append(
      `<li class="overflow-hidden rounded-xl bg-surface shadow-control"><button type="button" class="block w-full text-left" data-reference-image="${escape(job.local_image)}" aria-label="View ${escape(job.prompt)}"><img src="${escape(job.local_image)}" alt="${escape(job.prompt)}" width="512" height="512" loading="lazy" class="aspect-square w-full object-cover"/><div class="p-3"><p class="line-clamp-2 text-xs text-ink">${escape(job.prompt)}</p><p class="mt-2 text-2xs text-muted">Reference · team test</p><span class="mt-2 inline-flex h-5 items-center rounded-full bg-success-soft px-2 text-2xs text-success">verified${job.checked ? " · cross-checked" : ""}</span></div></button></li>`,
    );
  }
  const textList = root.find("ul").eq(2);
  for (const job of state.jobs.filter((j) => j.output_text).slice(0, 3)) {
    textList.append(
      `<li class="rounded-xl bg-surface p-4 shadow-control"><div class="flex items-center justify-between gap-2 text-2xs text-muted"><span>Qwen2.5 3B</span><span class="rounded-full bg-success-soft px-2 py-0.5 text-success">verified</span></div><p class="mt-3 text-xs font-medium text-ink">${escape(job.prompt)}</p><p class="mt-2 line-clamp-5 whitespace-pre-line text-xs text-soft">${escape(job.output_text)}</p><p class="mt-3 text-2xs text-muted">Reference · team test job</p></li>`,
    );
  }
  const nodes = root.find("ul").eq(3);
  nodes.empty();
  for (const node of state.nodes.slice(0, 4)) {
    nodes.append(
      `<li class="flex items-center gap-3 border-b border-line-soft px-4 py-3 last:border-b-0"><span class="size-2 rounded-full bg-gray-300"></span><div class="min-w-0 flex-1"><p class="text-sm font-medium text-ink">${escape(node.gpu || node.gpu_model || node.model || "NVIDIA GPU")}</p><p class="mt-1 text-xs text-muted">${escape(short(node.address))} · ${escape(node.vram_gb || node.vram || 8)} GB</p></div><span class="font-mono text-2xs text-muted">offline</span></li>`,
    );
  }
  const epochs = root.find("ul").eq(4);
  for (const epoch of state.epochs.slice(0, 4)) {
    epochs.append(
      `<li class="flex items-center justify-between gap-3 border-b border-line-soft px-4 py-3 last:border-b-0"><div><p class="text-sm text-ink">Epoch ${escape(epoch.epoch || epoch.id || "")}</p><p class="mt-1 text-xs text-muted">${escape(epoch.receipts?.length || epoch.receipts_count || "")} receipts · sealed</p></div><span class="text-2xs text-muted">Reference</span></li>`,
    );
  }
}
let frame;
const routeRecords = [];
for (const item of manifest.records) {
  const html = await fs.readFile(
    "reference/pages/" + item.file + ".html",
    "utf8",
  );
  const $ = load(html);
  $("style").each((_, el) => styles.add($(el).html()));
  strip($);
  annotate($);
  hydrateFixture($);
  $("img").each((_, el) => {
    const img = $(el);
    let src = img.attr("src") || "";
    if (src.startsWith("/_next/image")) {
      const u = new URL(src, origin);
      src = u.searchParams.get("url") || src;
    }
    if (src === "/logo-tile.png") {
      img
        .attr("src", "/reference-assets/images/logo-tile.png")
        .removeAttr("srcset")
        .removeAttr("srcSet");
    }
  });
  // Change chain branding only; preserve source copy and component content.
  let body = $("body")
    .html()
    .replaceAll("Robinhood Chain", "Elysium")
    .replaceAll("ROBINHOOD CHAIN", "ELYSIUM")
    .replaceAll(
      "https://docs.robinhood.com/chain",
      "https://elysium.kinetiq.xyz",
    );
  const doc = load(body, null, false);
  if (item.path === "/") {
    frame = {
      htmlClass: $("html").attr("class"),
      defs: doc("svg")
        .filter(
          (_, el) =>
            doc(el).find("defs").length > 0 &&
            !doc(el).closest("main,header,footer").length,
        )
        .toString(),
      header: doc("header[data-site-header]").toString(),
      footer: doc("footer").last().toString(),
    };
  }
  const main = doc("main");
  const sections = main
    .children()
    .toArray()
    .map((el, index) => ({
      name: doc(el).attr("id") || `${item.file}-${index}`,
      html: doc(el).toString(),
    }));
  const documentShell = doc("div.flex.min-h-dvh").first();
  const layout = main.length ? "site" : "document";
  if (!main.length) {
    if (!documentShell.length)
      throw new Error("No content shell found for " + item.path);
    documentShell.children(".flex-1").first().attr("role", "main");
    documentShell
      .find("aside button[aria-expanded]")
      .attr("data-reference-toc-toggle", "")
      .attr("aria-controls", "reference-mobile-toc");
    sections.push({
      name: item.file + "-document",
      html: documentShell.toString(),
    });
  }
  if (!sections.length) throw new Error("Empty reference page: " + item.path);
  const data = {
    ...item,
    layout,
    title: item.title.replaceAll("Robinhood Chain", "Elysium"),
    sections,
    mainClass: main.attr("class") || "",
  };
  await fs.writeFile(
    "lib/reference/pages/" + item.file + ".json",
    JSON.stringify(data, null, 2),
  );
  routeRecords.push({
    path: item.path,
    file: item.file,
    title: data.title,
    description: item.description,
  });
}
let css = [...styles].join("\n");
for (const m of [...css.matchAll(/url\((\/[^)]+\.woff2)\)/g)]) {
  const url = m[1];
  const local = await asset(origin + url, "fonts/" + url.split("/").at(-1));
  css = css.replaceAll(url, local);
}
await fs.writeFile("app/reference.css", css);
await fs.writeFile("lib/reference/frame.json", JSON.stringify(frame, null, 2));
await fs.writeFile(
  "lib/reference/routes.json",
  JSON.stringify(routeRecords, null, 2),
);
await fs.writeFile(
  "lib/reference/assets.json",
  JSON.stringify(assetManifest, null, 2),
);
console.log(
  JSON.stringify(
    {
      routes: routeRecords.length,
      styles: styles.size,
      css: css.length,
      assets: assetManifest.length,
    },
    null,
    2,
  ),
);
