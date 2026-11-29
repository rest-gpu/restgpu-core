import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Window } from "happy-dom";
import {
  activateConsoleTab,
  updateScheduleView,
  toggleReferenceAccordion,
} from "../lib/reference-ui.mjs";
const home = JSON.parse(
  fs.readFileSync("lib/reference/pages/home.json", "utf8"),
);
function document() {
  const window = new Window();
  window.document.body.innerHTML = home.sections
    .map((section) => section.html)
    .join("");
  return window.document;
}
test("switching the original console reveals nested animated content and hides the previous panel", () => {
  const doc = document();
  const tabs = doc.querySelectorAll("[data-reference-tabs=console] [role=tab]");
  assert.equal(tabs.length, 4);
  activateConsoleTab(tabs[1]);
  const planner = doc.getElementById(tabs[1].getAttribute("aria-controls"));
  const node = doc.getElementById(tabs[0].getAttribute("aria-controls"));
  assert.equal(planner.style.visibility, "visible");
  assert.equal(planner.hasAttribute("inert"), false);
  assert.equal(node.getAttribute("aria-hidden"), "true");
  assert.equal(node.hasAttribute("inert"), true);
  const animated = planner.querySelectorAll(
    '[class*="transition-"][class*="opacity-0"]',
  );
  assert.ok(animated.length > 0);
  for (const element of animated) assert.equal(element.style.opacity, "1");
  assert.equal(tabs[1].tabIndex, 0);
  assert.equal(tabs[0].tabIndex, -1);
});
test("original owner planner updates all hour buttons, daily/weekly counters, and selected presets", () => {
  const doc = document();
  const root = doc.querySelector("#owners [data-reference-schedule]");
  assert.ok(root);
  updateScheduleView(root, [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(
    root.querySelectorAll("button[data-hour][aria-pressed=true]").length,
    8,
  );
  assert.deepEqual(
    [...root.querySelectorAll("dd")]
      .slice(0, 3)
      .map((el) => el.textContent.trim()),
    ["8h", "56h", "16h"],
  );
  assert.equal(
    root.querySelector("[data-preset=sleep]").getAttribute("aria-pressed"),
    "true",
  );
  updateScheduleView(root, []);
  assert.equal(
    root.querySelectorAll("button[data-hour][aria-pressed=true]").length,
    0,
  );
  assert.equal(root.querySelector("dd").textContent.trim(), "0h");
});
test("original FAQ expands its region and removes inert, then closes accessibly", () => {
  const doc = document();
  const button = doc.querySelectorAll("#faq [data-reference-accordion]")[1];
  const panel = doc.getElementById(button.getAttribute("aria-controls"));
  assert.equal(button.getAttribute("aria-expanded"), "false");
  toggleReferenceAccordion(button);
  assert.equal(button.getAttribute("aria-expanded"), "true");
  assert.equal(panel.style.gridTemplateRows, "1fr");
  assert.equal(panel.firstElementChild.hasAttribute("inert"), false);
  toggleReferenceAccordion(button);
  assert.equal(panel.style.opacity, "0");
  assert.equal(panel.firstElementChild.hasAttribute("inert"), true);
});
test("every reference route is sanitized, all original home sections and SVG artwork are retained", () => {
  const routes = JSON.parse(
    fs.readFileSync("lib/reference/routes.json", "utf8"),
  );
  assert.equal(routes.length, 20);
  assert.deepEqual(
    home.sections.map((section) => section.name),
    [
      "top",
      "live",
      "how",
      "owners",
      "journey",
      "builders",
      "agents",
      "network",
      "token",
      "roadmap",
      "faq",
    ],
  );
  for (const route of routes) {
    const page = JSON.parse(
      fs.readFileSync("lib/reference/pages/" + route.file + ".json", "utf8"),
    );
    const doc = new Window().document;
    doc.body.innerHTML = page.sections.map((s) => s.html).join("");
    assert.equal(doc.querySelectorAll("script,iframe,object,embed").length, 0);
    for (const el of doc.querySelectorAll("*"))
      for (const attr of el.attributes) assert.ok(!/^on/i.test(attr.name));
  }
  assert.ok(document().querySelectorAll("svg").length > 100);
});
import {
  activateHowStep,
  toggleDocumentToc,
  updateDocumentToc,
} from "../lib/reference-ui.mjs";
import { scheduleSegments } from "../lib/planner.mjs";
test("every original heading is retained on every route, including document-shell pages", () => {
  const coverage = JSON.parse(
    fs.readFileSync("lib/reference/coverage.json", "utf8"),
  );
  for (const route of coverage.routes) {
    const page = JSON.parse(
      fs.readFileSync("lib/reference/pages/" + route.file + ".json", "utf8"),
    );
    assert.ok(page.sections.length > 0, route.path + " must not be empty");
    const doc = new Window().document;
    doc.body.innerHTML = page.sections.map((s) => s.html).join("");
    const headings = [...doc.querySelectorAll("h1,h2,h3")].map((el) =>
      el.textContent.trim(),
    );
    assert.deepEqual(
      headings,
      route.headings,
      route.path + " must retain its original headings",
    );
    assert.equal(
      doc.querySelectorAll("h1").length,
      1,
      route.path + " must have one page title",
    );
    if (["docs", "roadmap", "whitepaper"].includes(route.file)) {
      assert.equal(page.layout, "document");
      assert.ok(doc.querySelector("nav[aria-label=Docs]"));
      assert.ok(doc.querySelector("[role=main]"));
    }
  }
});
test("homepage roadmap phases remain visible without a client observer", () => {
  const doc = document();
  const phases = [...doc.querySelectorAll("#roadmap ol > li")];
  assert.equal(phases.length, 4);
  assert.deepEqual(
    phases.map((el) => el.querySelector("h3").textContent),
    ["Launch", "Jobs", "Builders and agents", "Open market"],
  );
  for (const phase of phases) {
    assert.equal(phase.classList.contains("opacity-0"), false);
    assert.equal(phase.classList.contains("translate-y-3"), false);
    assert.notEqual(phase.style.opacity, "0");
  }
});
test("walkthrough step selection reveals the selected description and illustration", () => {
  const doc = document();
  const tabs = doc.querySelectorAll("[data-reference-tabs=how] [role=tab]");
  activateHowStep(tabs[1]);
  const active = tabs[1].querySelector('[class*="grid-template-rows"]');
  const previous = tabs[0].querySelector('[class*="grid-template-rows"]');
  assert.equal(active.style.gridTemplateRows, "1fr");
  assert.equal(active.style.opacity, "1");
  assert.equal(previous.style.gridTemplateRows, "0fr");
  assert.equal(
    doc.getElementById("how-stage").getAttribute("aria-labelledby"),
    tabs[1].id,
  );
});
test("document mobile contents opens, highlights a target, and closes", () => {
  const page = JSON.parse(
    fs.readFileSync("lib/reference/pages/docs.json", "utf8"),
  );
  const doc = new Window().document;
  doc.body.innerHTML = page.sections.map((s) => s.html).join("");
  const button = doc.querySelector("[data-reference-toc-toggle]");
  toggleDocumentToc(button);
  const popup = doc.getElementById("reference-mobile-toc");
  assert.equal(popup.hidden, false);
  assert.equal(button.getAttribute("aria-expanded"), "true");
  updateDocumentToc(doc, "contracts");
  assert.equal(
    doc.querySelector(
      'nav[aria-label="Docs sections"] a[aria-current="location"]',
    ).hash,
    "#contracts",
  );
  assert.equal(
    button.querySelector("span.font-medium").textContent,
    "Contracts",
  );
  toggleDocumentToc(button);
  assert.equal(popup.hidden, true);
});
test("planner keeps day ranges and colored timeline synchronized, including empty/always-on schedules", () => {
  const doc = document();
  const root = doc.querySelector("[data-reference-schedule]");
  const panel = root.closest("[role=tabpanel]");
  updateScheduleView(root, [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(
    panel.querySelector("[data-schedule-ranges]").children.length,
    2,
  );
  assert.match(
    panel.querySelector("[data-schedule-ranges]").textContent,
    /00:00 – 08:00/,
  );
  assert.equal(
    panel.querySelector("[data-schedule-bar]").children[8].style.background,
    "var(--subtle-hover)",
  );
  updateScheduleView(root, []);
  assert.equal(
    panel.querySelector("[data-schedule-ranges]").children.length,
    1,
  );
  assert.match(
    panel.querySelector("[data-schedule-ranges]").textContent,
    /In use/,
  );
  updateScheduleView(
    root,
    Array.from({ length: 24 }, (_, i) => i),
  );
  assert.equal(
    panel.querySelector("[data-schedule-ranges]").children.length,
    1,
  );
  assert.match(
    panel.querySelector("[data-schedule-ranges]").textContent,
    /Idle/,
  );
  assert.deepEqual(scheduleSegments([23]), [
    { start: 0, end: 23, idle: false },
    { start: 23, end: 24, idle: true },
  ]);
});
test("REST setup video and restored illustration mounts are present", () => {
  const setup = JSON.parse(
    fs.readFileSync("lib/reference/pages/run-a-node.json", "utf8"),
  );
  const doc = new Window().document;
  doc.body.innerHTML = setup.sections.map((s) => s.html).join("");
  const video = doc.querySelector("video");
  assert.ok(fs.existsSync("public" + video.getAttribute("src")));
  assert.equal(video.getAttribute("src"), "/videos/restr-install-video.mp4");
  assert.equal(video.getAttribute("poster"), null);
  assert.equal(video.getAttribute("preload"), "metadata");
  const homeDoc = document();
  assert.equal(
    homeDoc.querySelectorAll("[data-reference-art=mini-gpu]").length,
    1,
  );
  assert.equal(homeDoc.querySelectorAll("[data-reference-backdrop]").length, 2);
});
import { updateEpochClocks } from "../lib/reference-ui.mjs";
test("epoch clock renders its UTC window, countdown, and progress instead of permanent placeholders", () => {
  const doc = document();
  updateEpochClocks(doc, new Date("2026-11-29T09:00:00Z"));
  const clock = doc.querySelector('[aria-label="Epoch clock"]');
  assert.match(clock.textContent, /06:00\u201312:00 UTC/);
  assert.match(clock.textContent, /3h 0m/);
  assert.equal(clock.querySelector('[style*="width"]').style.width, "50%");
  updateEpochClocks(doc, new Date("2026-11-29T23:59:59Z"));
  assert.match(clock.textContent, /18:00\u201300:00 UTC/);
  assert.match(clock.textContent, /0h 1m/);
});
