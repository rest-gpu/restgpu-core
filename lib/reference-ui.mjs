import { presets, normalizeHours } from "./planner.mjs";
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
      if (label.nextElementSibling)
        label.nextElementSibling.textContent = `${text === "Idle a day" ? hours.length : hours.length * 7} hours`;
    }
  }
  for (const button of all(root, "[data-preset]")) {
    const expected = presets[button.dataset.preset];
    button.setAttribute(
      "aria-pressed",
      String(!!expected && JSON.stringify(hours) === JSON.stringify(expected)),
    );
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
