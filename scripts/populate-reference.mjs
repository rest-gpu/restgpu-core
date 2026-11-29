import fs from "node:fs/promises";
import { load } from "cheerio";
const state = JSON.parse(await fs.readFile("reference/state.json", "utf8"));
const routeManifest = JSON.parse(
  await fs.readFile("lib/reference/routes.json", "utf8"),
);
const escape = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const modelLabels = {
  sd15: "Stable Diffusion 1.5",
  sdxl: "SDXL",
  "qwen2.5-3b": "Qwen2.5 3B",
  "qwen2.5-7b": "Qwen2.5 7B",
  "qwen2.5-14b": "Qwen2.5 14B",
};
function textAfterLabel($, root, label, value) {
  root
    .find("p")
    .filter((_, el) => $(el).text().trim() === label)
    .each((_, el) => $(el).next("p").text(value));
}

function restoreFixtureDetails($) {
  const short = (value) =>
    String(value || "").slice(0, 6) + "\u2026" + String(value || "").slice(-4);
  const gpu = (node) =>
    String(node.gpu || "")
      .replace(/^NVIDIA\s+/i, "")
      .replace(/^GeForce\s+/i, "");
  const vram = (node) => Math.round(Number(node.vram_mb) / 1024);
  const tiers = ["New", "Steady", "Trusted"];
  const visibleNodes = state.nodes.filter(
    (node) => node.gpu && node.gpu !== "test",
  );
  const owner = $("#owners");
  owner.find("li").each((index, element) => {
    const li = $(element);
    const slots = li.children("span");
    if (slots.length !== 2 || !slots.eq(0).hasClass("flex-1")) return;
    const labels = ["Stable Diffusion 1.5", "Qwen2.5 3B"];
    const label = slots.eq(0).children("span").first();
    if (index < 2) {
      label.text(labels[index]);
      slots
        .last()
        .find("span.font-medium")
        .first()
        .text(
          Number(
            index === 0
              ? state.totals.verified_image
              : state.totals.verified_text,
          ).toLocaleString(),
        );
    }
  });
  const live = $("#live");
  if (live.length) {
    const lists = live.find("ul");
    lists
      .eq(0)
      .children("li")
      .eq(2)
      .children("p")
      .first()
      .text("Epoch " + state.epoch);
    lists.eq(3).html(
      visibleNodes
        .slice(0, 4)
        .map((node) => {
          const tier = Number(node.tier || 0),
            owners = node.owners?.length || 0;
          return (
            '<li class="flex items-start gap-3 border-b border-line-soft px-4 py-3 last:border-b-0"><span title="' +
            (node.online ? "online" : "offline") +
            '" class="mt-1.5 size-1.5 flex-none rounded-full ' +
            (node.online ? "bg-lime" : "bg-gray-300") +
            '"></span><div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-2"><p class="truncate text-sm font-medium text-ink">' +
            escape(gpu(node)) +
            '</p><span title="Reputation tier: ' +
            tiers[tier] +
            '" class="inline-flex h-4.5 flex-none items-center rounded-full px-1.5 font-mono text-[10px] leading-none tracking-[0.04em] uppercase ' +
            (tier === 2
              ? "bg-lime text-ink"
              : tier === 1
                ? "bg-sky-soft text-sky-text"
                : "bg-gray-100 text-muted") +
            '">' +
            tiers[tier] +
            '</span></div><p class="mt-1 font-mono text-2xs text-muted">' +
            short(node.address) +
            " \u00b7 " +
            vram(node) +
            " GB</p>" +
            (owners > 1
              ? '<p class="mt-1 text-2xs text-muted">' +
                owners +
                " owners \u00b7 " +
                owners +
                " earn each job\u2019s draw</p>"
              : "") +
            '</div><div class="flex-none text-right font-mono text-2xs text-muted"><p>' +
            node.jobs_done +
            ' jobs</p><p class="mt-1">' +
            node.checks_done +
            " checks</p></div></li>"
          );
        })
        .join(""),
    );
    lists.eq(4).html(
      state.epochs
        .slice(0, 4)
        .map(
          (epoch) =>
            '<li class="flex items-center justify-between gap-3 border-b border-line-soft px-4 py-3 last:border-b-0"><div class="min-w-0"><p class="text-sm font-medium text-ink">Epoch ' +
            epoch.epoch +
            '</p><p class="mt-1 font-mono text-2xs text-muted">' +
            Number(epoch.receipts).toLocaleString() +
            " receipts \u00b7 root " +
            short(epoch.root) +
            '</p></div><a class="text-xs text-muted underline decoration-transparent underline-offset-4 hover:decoration-current" href="https://robinhoodchain.blockscout.com/tx/' +
            escape(epoch.chain.seal) +
            '" target="_blank" rel="noreferrer" title="Original reference-network seal">Onchain</a></li>',
        )
        .join(""),
    );
  }
  const builder = $("#builders");
  builder
    .find("p")
    .filter((_, element) =>
      $(element).text().startsWith("Scheduler \u00b7 nodes for sd15"),
    )
    .each((_, element) => {
      const list = $(element).parent().next("ul");
      list.html(
        visibleNodes
          .filter((node) => node.caps?.includes("image:sd15"))
          .slice(0, 3)
          .map(
            (node) =>
              '<li class="flex items-center gap-2 py-1.5 text-xs"><span class="min-w-0 flex-1 truncate text-soft">' +
              escape(gpu(node)) +
              " \u00b7 " +
              vram(node) +
              ' GB</span><span class="font-mono text-2xs text-muted">' +
              short(node.address) +
              '</span><span class="font-mono text-2xs text-muted">' +
              node.jobs_done +
              ' jobs</span><span class="font-mono text-2xs text-muted">' +
              (node.online ? "online" : "offline") +
              "</span></li>",
          )
          .join(""),
      );
    });
  const latest = state.jobs[0];
  if (latest) {
    textAfterLabel($, builder, "Job", latest.id.slice(0, 8));
    textAfterLabel(
      $,
      builder,
      "Model",
      modelLabels[latest.model] || latest.model,
    );
    textAfterLabel($, builder, "Status", latest.status);
  }
}

for (const route of routeManifest) {
  const file = "lib/reference/pages/" + route.file + ".json";
  const data = JSON.parse(await fs.readFile(file, "utf8"));
  if (
    !data.sections.some((section) =>
      ["top", "live", "owners", "builders"].includes(section.name),
    )
  )
    continue;
  for (const section of data.sections) {
    const $ = load(section.html, null, false);
    const nodePanel = $("[role=tabpanel]").filter((_, el) =>
      ($(el).attr("id") || "").endsWith("-panel-node"),
    );
    if (nodePanel.length) {
      const node = state.nodes[0];
      nodePanel
        .find("p")
        .filter((_, el) => $(el).text().trim() === "Connecting…")
        .each((_, el) => {
          const dot = $(el).children().first().clone();
          $(el).empty().append(dot).append(" No node online right now");
        });
      textAfterLabel(
        $,
        nodePanel,
        "Running now",
        "Nothing, waiting for the next job",
      );
      textAfterLabel(
        $,
        nodePanel,
        "Jobs done",
        Number(node.jobs_done).toLocaleString(),
      );
      textAfterLabel($, nodePanel, "Checks for others", node.checks_done);
      textAfterLabel(
        $,
        nodePanel,
        "Network",
        `${state.nodes.filter((n) => n.online).length} online of ${state.nodes.length} registered · ${state.queue.queued} job(s) queued`,
      );
      nodePanel.find("li").each((_, el) => {
        const spans = $(el).find("span");
        const last = spans.last();
        if (last.text() === "…") last.text("no node online for it");
      });
    }
    $('a[href="#live"]')
      .filter((_, el) => $(el).text().includes("Connecting"))
      .each((_, el) => {
        const dot = $(el).find("span").first().clone();
        $(el).empty().append(dot).append("Reference snapshot");
      });
    const jobsPanel = $("[role=tabpanel]").filter((_, el) =>
      ($(el).attr("id") || "").endsWith("-panel-jobs"),
    );
    if (jobsPanel.length) {
      jobsPanel
        .find("p")
        .filter((_, el) => $(el).text().trim() === "— jobs")
        .text(`${Number(state.totals.verified).toLocaleString()} jobs`);
      jobsPanel
        .find("ol")
        .first()
        .html(
          state.jobs
            .slice(0, 5)
            .map(
              (job) =>
                `<li class="flex items-center justify-between gap-3 border-b border-line-soft px-4 py-3"><span class="font-mono text-xs text-muted">${escape(job.id.slice(0, 8))}</span><span class="text-sm text-ink">${escape(modelLabels[job.model] || job.model || job.kind)}</span><span class="rounded-full bg-success-soft px-2 py-1 text-2xs text-success">${escape(job.status)}</span></li>`,
            )
            .join(""),
        );
    }
    const owner = $("#owners");
    if (owner.length) {
      owner
        .find("p")
        .filter((_, el) => $(el).text().trim() === "— jobs")
        .html(
          `${Number(state.totals.verified).toLocaleString()} <span class="text-sm font-normal text-muted">jobs</span>`,
        );
      owner.find("li").each((i, el) => {
        const count = $(el)
          .children("span")
          .last()
          .find("span.font-medium.text-ink");
        if (count.length)
          count.text(
            Number(
              i === 0
                ? state.totals.verified_image
                : state.totals.verified_text,
            ).toLocaleString(),
          );
      });
    }
    // Correct vRAM units in captured network fixtures.
    $("#live")
      .find("li")
      .each((_, el) => {
        const li = $(el);
        if (li.text().includes("0x5fad"))
          li.find("p.text-xs").text("0x5fad…4693 · 8 GB");
        if (li.text().includes("0x2374"))
          li.find("p.text-xs").text("0x2374…3cbc · 32 GB");
      });
    restoreFixtureDetails($);
    section.html = $.html();
  }
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}
console.log(
  "Applied source-network snapshots without polling the original backend.",
);
