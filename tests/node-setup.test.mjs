import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Window } from "happy-dom";
import { setNodeOperatingSystem } from "../lib/node-setup.mjs";

function setup() {
  const window = new Window();
  const page = JSON.parse(
    fs.readFileSync("lib/reference/pages/run-a-node.json", "utf8"),
  );
  window.document.body.innerHTML = page.sections
    .map((section) => section.html)
    .join("");
  const root = window.document.getElementById("install");
  const buttons = root.querySelectorAll(
    '[role="group"][aria-label="Your operating system"] button',
  );
  return { root, windows: buttons[0], linux: buttons[1] };
}

test("Linux selection updates requirements, installer, shell labels, and exclusive button state", () => {
  const { root, windows, linux } = setup();
  setNodeOperatingSystem(linux);
  assert.equal(root.dataset.nodeOs, "linux");
  assert.equal(linux.getAttribute("aria-pressed"), "true");
  assert.equal(windows.getAttribute("aria-pressed"), "false");
  assert.ok(linux.classList.contains("bg-primary"));
  assert.ok(!windows.classList.contains("bg-primary"));
  assert.match(
    root.querySelector("ol > li").textContent,
    /Ubuntu 24.04 or newer/,
  );
  assert.ok(
    !root.querySelector("ol > li").textContent.includes("Windows 10 or 11"),
  );
  assert.equal(
    root.querySelector('a[href*="python.org"]').getAttribute("href"),
    "https://www.python.org/downloads/",
  );
  assert.equal(root.querySelector("a[download]"), null);
  assert.match(
    root.querySelector("pre").textContent,
    /Linux installer URL is not configured/,
  );
  assert.ok(!root.textContent.includes("Open in Terminal"));
  assert.ok(!root.textContent.includes("PowerShell"));
  assert.match(
    root.querySelector("figcaption").textContent,
    /Windows walkthrough/,
  );
});

test("repeated switching restores Windows setup and preserves wallet input and common commands", () => {
  const { root, windows, linux } = setup();
  const input = root.querySelector("input");
  input.value = "0xuser-entered-node-key";
  const installStep = root.querySelector("ol").children[1];
  const originalHtml =
    installStep.querySelector("h3").nextElementSibling.innerHTML;
  const originalCommands = Array.from(root.querySelectorAll("pre"))
    .slice(1)
    .map((pre) => pre.textContent);
  for (let i = 0; i < 3; i++) {
    setNodeOperatingSystem(linux);
    assert.equal(root.querySelectorAll("[data-linux-release]").length, 1);
    setNodeOperatingSystem(windows);
    assert.equal(
      installStep.querySelector("h3").nextElementSibling.innerHTML,
      originalHtml,
    );
    assert.equal(windows.getAttribute("aria-pressed"), "true");
    assert.ok(!linux.classList.contains("bg-primary"));
    assert.equal(root.querySelectorAll("[data-linux-release]").length, 0);
    assert.equal(root.querySelector("input"), input);
    assert.equal(input.value, "0xuser-entered-node-key");
    assert.deepEqual(
      Array.from(root.querySelectorAll("pre"))
        .slice(1)
        .map((pre) => pre.textContent),
      originalCommands,
    );
  }
});
