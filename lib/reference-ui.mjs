import { presets, normalizeHours, scheduleSegments } from "./planner.mjs";
const all = (root, selector) => Array.from(root.querySelectorAll(selector));
export function activateConsoleTab(button) {
  const list = button.closest("[role=tablist]");
  if (!list) return;
  for (const tab of all(list, "[role=tab]")) {
    const selected = tab === button;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    const panel = button.ownerDocument.getElementById(
      tab.getAttribute("aria-controls"),
    );
    if (!panel) continue;
    Object.assign(panel.style, {
      opacity: selected ? "1" : "0",
      visibility: selected ? "visible" : "hidden",
      pointerEvents: selected ? "auto" : "none",
    });
    panel.setAttribute("aria-hidden", String(!selected));
    panel.toggleAttribute("inert", !selected);
    if (selected)
      for (const child of all(
        panel,
        '[class*="transition-"][class*="opacity-0"]',
      ))
        Object.assign(child.style, {
          opacity: "1",
          visibility: "visible",
          translate: "0 0",
          filter: "none",
        });
  }
}
export function updateScheduleView(root, value) {
  const hours = normalizeHours(value);
  for (const button of all(root, "button[data-hour]")) {
    const selected = hours.includes(Number(button.dataset.hour));
    button.setAttribute("aria-pressed", String(selected));
    button.setAttribute(
      "aria-label",
      `${button.dataset.hour}:00 ${selected ? "idle" : "in use"}`,
    );
    button.style.background = selected
      ? "var(--color-sky-300)"
      : "var(--subtle-hover)";
    button.style.color = selected ? "#0a0a0a" : "var(--muted)";
  }
  all(root, "dd")
    .slice(0, 3)
    .forEach((el, index) => {
      if (el.firstChild?.nodeType === 3)
        el.firstChild.textContent = String(
          [hours.length, hours.length * 7, 24 - hours.length][index],
        );
    });
  for (const label of all(root, "p")) {
    const text = label.textContent.trim();
    if (text === "Idle a day" || text === "Idle a week") {
      if (label.nextElementSibling) {
        const output = label.nextElementSibling;
        const count = text === "Idle a day" ? hours.length : hours.length * 7;
        if (output.firstChild?.nodeType === 3)
          output.firstChild.textContent = String(count);
        else output.textContent = String(count) + " hours";
      }
    }
  }
  for (const button of all(root, "[data-preset]")) {
    const expected = presets[button.dataset.preset];
    button.setAttribute(
      "aria-pressed",
      String(!!expected && JSON.stringify(hours) === JSON.stringify(expected)),
    );
  }
  const panel = root.closest("[role=tabpanel]");
  if (panel) {
    all(panel, "[data-schedule-bar] > span").forEach(
      (bar, hour) =>
        (bar.style.background = hours.includes(hour)
          ? "var(--color-sky-300)"
          : "var(--subtle-hover)"),
    );
    const ranges = panel.querySelector("[data-schedule-ranges]");
    if (ranges) {
      ranges.replaceChildren(
        ...scheduleSegments(hours).map((segment) => {
          const li = root.ownerDocument.createElement("li");
          li.className =
            "flex items-center gap-3 border-b border-line-soft px-4 last:border-b-0 py-3";
          const time = (h) => String(h === 24 ? 0 : h).padStart(2, "0") + ":00";
          li.innerHTML =
            '<span aria-hidden="true" class="size-2 flex-none rounded-full ' +
            (segment.idle
              ? "bg-sky-300 ring-1 ring-sky-600/40"
              : "bg-gray-300") +
            '"></span><span class="min-w-0 flex-1"><span class="block text-sm font-medium text-ink tabular-nums">' +
            time(segment.start) +
            " &#8211; " +
            time(segment.end) +
            '</span><span class="block text-xs text-muted">' +
            (segment.idle
              ? "Idle &#183; GPU runs jobs"
              : "In use &#183; node steps aside") +
            '</span></span><span class="text-sm whitespace-nowrap tabular-nums"><span class="font-medium text-ink">' +
            (segment.end - segment.start) +
            '</span><span class="text-xs text-muted"> h</span></span>';
          return li;
        }),
      );
    }
    const tab = root.ownerDocument.querySelector(
      '[role=tab][id$="-tab-planner"] .font-mono',
    );
    if (tab) tab.textContent = hours.length + " h/day idle";
  }
  return hours;
}
export function toggleReferenceAccordion(button) {
  const panel = button.ownerDocument.getElementById(
    button.getAttribute("aria-controls"),
  );
  if (!panel) return;
  const expanded = button.getAttribute("aria-expanded") !== "true";
  button.setAttribute("aria-expanded", String(expanded));
  panel.style.gridTemplateRows = expanded ? "1fr" : "0fr";
  panel.style.opacity = expanded ? "1" : "0";
  panel.firstElementChild?.toggleAttribute("inert", !expanded);
  const icon = button.lastElementChild;
  if (icon) {
    icon.style.rotate = expanded ? "45deg" : "0deg";
    icon.style.background = expanded
      ? "var(--color-sky-300)"
      : "var(--surface)";
  }
}
export function activateHowStep(button) {
  const list = button.closest("[role=tablist]");
  const doc = button.ownerDocument;
  const stage = doc.getElementById("how-stage");
  if (!list || !stage) return;
  const tabs = all(list, "[role=tab]");
  const index = tabs.indexOf(button);
  tabs.forEach((tab) => {
    const selected = tab === button;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    const description = tab.querySelector('[class*="grid-template-rows"]');
    if (description) {
      description.style.gridTemplateRows = selected ? "1fr" : "0fr";
      description.style.opacity = selected ? "1" : "0";
      description.firstElementChild?.toggleAttribute("inert", !selected);
    }
  });
  const layers = all(stage, ":scope > div[aria-hidden=true]").filter((el) =>
    el.querySelector(".relative"),
  );
  layers.forEach((layer, i) =>
    Object.assign(layer.style, {
      opacity: i === index ? "1" : "0",
      translate: i === index ? "0 0" : "0 16px",
      filter: i === index ? "none" : "blur(2px)",
      pointerEvents: i === index ? "auto" : "none",
    }),
  );
  stage.setAttribute("aria-labelledby", button.id);
  const count = stage.querySelector(".tabular-nums");
  if (count) count.textContent = `0${index + 1} / 04`;
  const title = stage.querySelector(".absolute.inset-x-0.top-0 span.flex");
  if (title?.lastChild?.nodeType === 3)
    title.lastChild.textContent = [
      "rest node start",
      "hold $100 of $REST",
      "rest node run",
      "rewards credited",
    ][index];
}
export function toggleDocumentToc(button) {
  const aside = button.closest("aside");
  const source = aside?.querySelector('nav[aria-label="Docs sections"]');
  if (!source) return;
  let popup = aside.querySelector("[data-reference-mobile-toc]");
  if (!popup) {
    popup = source.cloneNode(true);
    popup.id = "reference-mobile-toc";
    popup.className =
      "max-h-[60dvh] overflow-y-auto border-t border-line-soft py-4";
    popup.setAttribute("data-reference-mobile-toc", "");
    popup.setAttribute("aria-label", "On this page");
    button.parentElement.append(popup);
  }
  const expanded = button.getAttribute("aria-expanded") !== "true";
  button.setAttribute("aria-expanded", String(expanded));
  popup.hidden = !expanded;
  const icon = button.querySelector("svg");
  if (icon) icon.style.rotate = expanded ? "180deg" : "0deg";
}
export function updateDocumentToc(root, id) {
  for (const link of all(root, 'aside a[href^="#"]')) {
    const active = link.getAttribute("href") === "#" + id;
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
    link.style.borderColor = active ? "var(--ink)" : "transparent";
    link.style.color = active ? "var(--ink)" : "var(--muted)";
    link.style.fontWeight = active ? "500" : "400";
  }
  const active = root.querySelector(
    `nav[aria-label="Docs sections"] a[aria-current="location"]`,
  );
  const label = root.querySelector(
    "[data-reference-toc-toggle] span.font-medium",
  );
  if (active && label) label.textContent = active.textContent;
}
export function updateEpochClocks(root, date = new Date()) {
  const seconds =
    date.getUTCHours() * 3600 +
    date.getUTCMinutes() * 60 +
    date.getUTCSeconds();
  const elapsed = seconds % 21600;
  const start = Math.floor(seconds / 21600) * 6;
  const end = (start + 6) % 24;
  const minutes = Math.ceil((21600 - elapsed) / 60);
  const time = (h) => String(h).padStart(2, "0") + ":00";
  for (const clock of all(root, '[aria-label="Epoch clock"]')) {
    const window = clock.querySelector("div > span.tabular-nums");
    if (window)
      window.textContent = time(start) + "\u2013" + time(end) + " UTC";
    const remaining = clock.querySelector("p span");
    if (remaining)
      remaining.textContent =
        Math.floor(minutes / 60) + "h " + (minutes % 60) + "m";
    const bar = clock.querySelector('[style*="width"]');
    if (bar) bar.style.width = (elapsed / 21600) * 100 + "%";
  }
}

const apiRequests = new WeakMap();
export function activateApiExampleTab(button) {
  const tabs = button.closest('[data-reference-tabs="api"]');
  const panel = button.ownerDocument.getElementById(
    button.getAttribute("aria-controls"),
  );
  if (!tabs || !panel) return;
  const response = button.textContent.trim() === "response";
  if (!apiRequests.has(panel)) apiRequests.set(panel, panel.innerHTML);
  for (const tab of tabs.querySelectorAll('[role="tab"]')) {
    const selected = tab === button;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
  panel.innerHTML = apiRequests.get(panel);
  if (response) {
    const list = panel.querySelector("ol");
    const template = list?.firstElementChild;
    if (!list || !template) return;
    const content = JSON.stringify(
      {
        status: 402,
        error: "Payment Required",
        accepts: [
          {
            scheme: "exact",
            network: "Elysium",
            asset: "USDC",
            amount: "0.004",
          },
        ],
        note: "Reference response. Payment integration pending.",
      },
      null,
      2,
    );
    const rows = content.split("\n").map((line, index) => {
      const row = template.cloneNode(true);
      row.firstElementChild.textContent = String(index + 1);
      row.lastElementChild.textContent = line;
      return row;
    });
    list.replaceChildren(...rows);
  }
  panel.setAttribute("aria-labelledby", button.id);
}
