const windowsViews = new WeakMap();

/** Update only OS-dependent content; preserve wallet fields and shared setup state. */
export function setNodeOperatingSystem(button) {
  const group = button.closest(
    '[role="group"][aria-label="Your operating system"]',
  );
  const root = group?.closest("#install");
  const os = button.textContent.trim();
  if (!root || !["Windows", "Linux"].includes(os)) return;
  let view = windowsViews.get(root);
  if (!view) {
    const steps = root.querySelector("ol")?.children;
    const installBody = steps?.[1]?.querySelector("h3")?.nextElementSibling;
    if (!installBody) return;
    const requirements = Array.from(steps[0].querySelectorAll("ul li"));
    const value = (label) =>
      requirements.find(
        (item) => item.firstElementChild?.textContent.trim() === label,
      )?.lastElementChild;
    const pc = value("PC");
    const python = value("Python");
    const pythonLink = steps[0].querySelector('a[href*="python.org"]');
    const heading = root.querySelector(":scope > p");
    const caption = root.querySelector("figcaption");
    view = {
      installBody,
      installHtml: installBody.innerHTML,
      pc,
      pcText: pc?.textContent,
      python,
      pythonText: python?.textContent,
      pythonLink,
      pythonHref: pythonLink?.getAttribute("href"),
      heading,
      headingText: heading?.textContent,
      caption,
      captionText: caption?.textContent,
    };
    windowsViews.set(root, view);
  }
  const linux = os === "Linux";
  for (const option of group.querySelectorAll("button")) {
    const selected = option === button;
    option.setAttribute("aria-pressed", String(selected));
    option.classList.remove("reference-mode-active");
    option.classList.toggle("bg-primary", selected);
    option.classList.toggle("text-on-primary", selected);
    option.classList.toggle("text-soft", !selected);
    option.classList.toggle("hover:text-ink", !selected);
  }
  root.dataset.nodeOs = os.toLowerCase();
  if (view.pc)
    view.pc.textContent = linux ? "Ubuntu 24.04 or newer" : view.pcText;
  if (view.python)
    view.python.textContent = linux
      ? "Python 3.12, available on PATH"
      : view.pythonText;
  if (view.pythonLink)
    view.pythonLink.setAttribute(
      "href",
      linux ? "https://www.python.org/downloads/" : view.pythonHref,
    );
  if (view.heading)
    view.heading.textContent = linux
      ? "Setup ? Linux + NVIDIA"
      : view.headingText;
  if (view.caption)
    view.caption.textContent = linux
      ? "Windows walkthrough shown above. Follow the Linux instructions below for Ubuntu."
      : view.captionText;
  view.installBody.innerHTML = view.installHtml;
  if (linux) {
    const intro = view.installBody.querySelector("p");
    if (intro)
      intro.textContent =
        "Open a shell terminal for Linux setup. The REST Linux installer is not configured for this preview yet.";
    const download = view.installBody.querySelector("a[download]");
    if (download) {
      const notice = root.ownerDocument.createElement("p");
      notice.className = "text-sm text-muted";
      notice.dataset.linuxRelease = "";
      notice.textContent = "Linux client download is not available yet.";
      download.replaceWith(notice);
    }
    const installer = view.installBody.querySelector("pre code, pre");
    if (installer)
      installer.textContent = "# REST Linux installer URL is not configured.";
  }
  for (const pre of root.querySelectorAll("pre")) {
    const label = pre.parentElement?.querySelector("div > span");
    if (label) label.textContent = linux ? "Bash" : "PowerShell";
  }
}
