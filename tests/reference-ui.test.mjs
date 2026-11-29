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
