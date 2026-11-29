import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Window } from "happy-dom";
import { activateApiExampleTab } from "../lib/reference-ui.mjs";

test("curl and response keep exclusive selection and the same numbered code layout when switched repeatedly", () => {
  const window = new Window();
  const page = JSON.parse(
    fs.readFileSync("lib/reference/pages/home.json", "utf8"),
  );
  window.document.body.innerHTML = page.sections
    .map((section) => section.html)
    .join("");
  const doc = window.document;
  const curl = doc.getElementById("api-tab-curl");
  const response = doc.getElementById("api-tab-response");
  const panel = doc.getElementById("api-panel");
  const original = panel.innerHTML;
  const originalClasses = panel.querySelector("li").className;
  for (let i = 0; i < 3; i++) {
    activateApiExampleTab(response);
    assert.equal(response.getAttribute("aria-selected"), "true");
    assert.equal(curl.getAttribute("aria-selected"), "false");
    assert.equal(response.tabIndex, 0);
    assert.equal(curl.tabIndex, -1);
    assert.equal(panel.getAttribute("aria-labelledby"), response.id);
    assert.equal(panel.querySelector("pre"), null);
    const rows = Array.from(panel.querySelectorAll("ol > li"));
    assert.ok(rows.length > 0);
    assert.ok(
      rows.every(
        (row, index) =>
          row.className === originalClasses &&
          row.firstElementChild.textContent === String(index + 1),
      ),
    );
    const json = JSON.parse(
      rows.map((row) => row.lastElementChild.textContent).join("\n"),
    );
    assert.equal(json.status, 402);
    assert.equal(json.accepts[0].asset, "USDC");
    assert.equal(json.accepts[0].network, "Elysium");
    activateApiExampleTab(curl);
    assert.equal(panel.innerHTML, original);
    assert.equal(curl.getAttribute("aria-selected"), "true");
    assert.equal(response.getAttribute("aria-selected"), "false");
    assert.equal(curl.tabIndex, 0);
    assert.equal(response.tabIndex, -1);
    assert.equal(panel.getAttribute("aria-labelledby"), curl.id);
  }
});
