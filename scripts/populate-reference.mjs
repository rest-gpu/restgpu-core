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
for (const route of routeManifest) {
  const file = "lib/reference/pages/" + route.file + ".json";
  const data = JSON.parse(await fs.readFile(file, "utf8"));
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
        const count = $(el).find("span.font-medium.text-ink");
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
    section.html = $.html();
  }
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}
console.log(
  "Applied source-network snapshots without polling the original backend.",
);
