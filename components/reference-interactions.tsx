"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ReferenceNavigation } from "./reference-navigation";
import {
  activateConsoleTab,
  activateHowStep,
  updateEpochClocks,
  toggleDocumentToc,
  updateDocumentToc,
  updateScheduleView,
  toggleReferenceAccordion,
} from "../lib/reference-ui.mjs";
import { ReferenceHeroArt, ReferenceJobFilm } from "./reference-art";
import { ReferenceMiniGpu } from "./reference-mini-gpu";
import { ReferenceBackdrop } from "./reference-backdrop";
import { normalizeHours, presets, toggleHour } from "../lib/planner.mjs";
const navGroups: Record<string, [string, string, string][]> = {
  Network: [
    ["Idle planner", "Count the hours your GPU sits idle", "/idle-planner"],
    ["How it works", "Four steps from idle to earning", "/how-it-works"],
    ["Run a node", "Hold $100 of $IDLEX, then set up", "/run-a-node"],
    ["My Node", "Status, tier, work and rewards", "/node"],
    ["Claim rewards", "Your node’s $IDLEX, hour by hour", "/claim"],
    ["Verify", "Recompute seals and rewards yourself", "/verify"],
    ["Explorer", "Every job, its nodes, receipts and payouts", "/explorer"],
  ],
  Build: [
    ["Builder API", "API keys and top-ups in USDG or $IDLEX", "/build"],
    ["Playground", "Run a job from your browser, no code", "/playground"],
    ["Agents", "Agents that buy and run compute", "/agents"],
    ["Open market", "Live asks · cheapest or fastest", "/market"],
    ["Rent a GPU", "Book a GPU by the hour", "/rent"],
    ["Docs", "Nodes, rewards, contracts", "/docs"],
  ],
  $IDLEX: [
    ["Rewards", "Where one job’s money goes", "/rewards"],
    ["Tokenomics", "Supply and fair launch", "/tokenomics"],
    ["Roadmap", "Launch to open market", "/roadmap"],
    ["Whitepaper", "The full design, v0.1", "/whitepaper"],
  ],
};
const chapterFrames = [0, 72, 144, 228, 294, 420];
const all = <T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document,
) => Array.from(root.querySelectorAll<T>(selector));
export default function ReferenceInteractions({ route }: { route: string }) {
  const [heroHost, setHeroHost] = useState<HTMLElement | null>(null),
    [filmHost, setFilmHost] = useState<HTMLElement | null>(null),
    [navHost, setNavHost] = useState<HTMLElement | null>(null);
  const [miniGpuHosts, setMiniGpuHosts] = useState<HTMLElement[]>([]);
  const [backdropHosts, setBackdropHosts] = useState<HTMLElement[]>([]);
  const [menu, setMenu] = useState<string | null>(null),
    [seekFrame, setSeekFrame] = useState(0),
    [playing, setPlaying] = useState(false);
  const [dialog, setDialog] = useState<{
    title: string;
    message?: string;
    image?: string;
  } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const menuRef = useRef(menu);
  menuRef.current = menu;
  const onFrame = useCallback((frame: number) => {
    const film = document.querySelector<HTMLElement>(
      "[data-reference-art=film]",
    );
    const container = film?.parentElement;
    if (!container) return;
    const controls = all<HTMLElement>("[data-film-chapter]", container);
    controls.forEach((button, index) => {
      const progress = Math.max(
        0,
        Math.min(
          100,
          ((frame - chapterFrames[index]) /
            (chapterFrames[index + 1] - chapterFrames[index])) *
            100,
        ),
      );
      const current =
        frame >= chapterFrames[index] && frame < chapterFrames[index + 1];
      button.setAttribute("aria-current", current ? "step" : "false");
      const bar = button.firstElementChild
        ?.firstElementChild as HTMLElement | null;
      if (bar) {
        bar.style.width = progress + "%";
        bar.style.background = current
          ? "var(--color-sky-300)"
          : "var(--color-gray-500)";
      }
    });
    const time = all<HTMLElement>("span", container).find((el) =>
      el.textContent?.includes("/ 0:14"),
    );
    if (time)
      time.textContent = `0:${String(Math.floor(frame / 30)).padStart(2, "0")} / 0:14`;
    if (frame >= 419) setPlaying(false);
  }, []);
  useEffect(() => {
    if (dialog) {
      dialogRef.current?.showModal();
    }
  }, [dialog]);
  useEffect(() => {
    const cleanup: (() => void)[] = [];
    let disposed = false;
    setHeroHost(
      document.querySelector<HTMLElement>("[data-reference-art=hero]"),
    );
    setFilmHost(
      document.querySelector<HTMLElement>("[data-reference-art=film]"),
    );
    setMiniGpuHosts(all<HTMLElement>("[data-reference-art=mini-gpu]"));
    setBackdropHosts(all<HTMLElement>("[data-reference-backdrop]"));
    const header = document.querySelector<HTMLElement>(
      "header[data-site-header]",
    );
    const shell = header?.firstElementChild
      ?.firstElementChild as HTMLElement | null;
    setNavHost(shell);
    let navCloseTimer: ReturnType<typeof setTimeout> | undefined;
    const navEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (navCloseTimer) clearTimeout(navCloseTimer);
      const target = event.target as Element;
      const trigger = target.closest<HTMLElement>("[data-entry]");
      if (trigger && navGroups[trigger.dataset.entry || ""])
        setMenu(trigger.dataset.entry!);
    };
    const navLeave = (event: PointerEvent) => {
      if (
        event.relatedTarget instanceof Node &&
        header?.contains(event.relatedTarget)
      )
        return;
      navCloseTimer = setTimeout(() => setMenu(null), 140);
    };
    header?.addEventListener("pointerover", navEnter);
    header?.addEventListener("pointerout", navLeave);
    let scrollFrame = 0;
    const updateHeader = () => {
      scrollFrame = 0;
      const behind = document
        .elementsFromPoint(window.innerWidth / 2, 36)
        .find((el) => !el.closest("[data-site-header]"));
      const dark = !!behind?.closest(".theme-dark") && !menuRef.current;
      shell?.classList.toggle("theme-dark", dark);
      shell?.classList.toggle("theme-light", !dark);
      const stripe = shell?.querySelector<HTMLElement>(
        ":scope > span.pointer-events-none",
      );
      const extent = document.documentElement.scrollHeight - window.innerHeight;
      if (stripe) {
        stripe.style.scale =
          String(extent > 0 ? Math.min(1, window.scrollY / extent) : 0) + " 1";
        stripe.style.opacity = window.scrollY > 24 ? "1" : "0";
      }
    };
    const scroll = () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateHeader);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    updateHeader();
    cleanup.push(() => {
      if (navCloseTimer) clearTimeout(navCloseTimer);
      cancelAnimationFrame(scrollFrame);
      header?.removeEventListener("pointerover", navEnter);
      header?.removeEventListener("pointerout", navLeave);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    });

    const reveals = all<HTMLElement>("[data-reference-reveal]");
    if (
      "IntersectionObserver" in window &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target as HTMLElement;
            el.dataset.revealed = "true";
            el.animate?.(
              [
                { opacity: 0, transform: "translateY(12px)" },
                { opacity: 1, transform: "translateY(0)" },
              ],
              {
                duration: 700,
                delay: reveals.indexOf(el) * 90,
                easing: "ease-out",
              },
            );
            observer.unobserve(el);
          });
        },
        { threshold: 0.1 },
      );
      reveals.forEach((el) => observer.observe(el));
      cleanup.push(() => observer.disconnect());
    }
    const documentSections = all<HTMLElement>("article section[id]");
    if (documentSections.length && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort(
              (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
            )[0];
          if (visible) updateDocumentToc(document, visible.target.id);
        },
        { rootMargin: "-80px 0px -55% 0px", threshold: 0 },
      );
      documentSections.forEach((el) => observer.observe(el));
      cleanup.push(() => observer.disconnect());
    }
    updateEpochClocks(document);
    const clockTimer = setInterval(() => updateEpochClocks(document), 1000);
    cleanup.push(() => clearInterval(clockTimer));
    const scheduleState = new Map<HTMLElement, number[]>();
    const plannerRoots = all<HTMLElement>("[data-reference-schedule]").filter(
      (el) => !el.parentElement?.closest("[data-reference-schedule]"),
    );
    function updateSchedule(root: HTMLElement, hours: number[]) {
      scheduleState.set(root, hours);
      updateScheduleView(root, hours);
      try {
        localStorage.setItem(
          `idlex-reference:${route}:${plannerRoots.indexOf(root)}`,
          JSON.stringify(hours),
        );
      } catch {}
    }
    plannerRoots.forEach((root, index) => {
      let hours = all<HTMLButtonElement>("button[data-hour]", root)
        .filter((b) => b.getAttribute("aria-pressed") === "true")
        .map((b) => Number(b.dataset.hour));
      try {
        const saved = localStorage.getItem(`idlex-reference:${route}:${index}`);
        if (saved) hours = normalizeHours(JSON.parse(saved));
      } catch {}
      updateSchedule(root, hours);
    });
    const selectConsole = activateConsoleTab;
    all<HTMLElement>("[data-reference-tabs=console]").forEach((list) => {
      const selected = list.querySelector<HTMLButtonElement>(
        "[role=tab][aria-selected=true]",
      );
      if (selected) activateConsoleTab(selected);
    });
    const selectHow = activateHowStep;
    const howList = document.querySelector<HTMLElement>(
      "[data-reference-tabs=how]",
    );
    let paused = false;
    let howIndex = 0;
    if (howList) {
      const stage = howList.closest("section");
      const pause = () => {
          paused = true;
        },
        resume = () => {
          paused = false;
        };
      stage?.addEventListener("mouseenter", pause);
      stage?.addEventListener("mouseleave", resume);
      const timer = setInterval(() => {
        if (
          paused ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
          !stage?.getBoundingClientRect().height
        )
          return;
        const tabs = all<HTMLButtonElement>("[role=tab]", howList);
        if (tabs.length) selectHow(tabs[++howIndex % tabs.length]);
      }, 6000);
      cleanup.push(() => {
        clearInterval(timer);
        stage?.removeEventListener("mouseenter", pause);
        stage?.removeEventListener("mouseleave", resume);
      });
    }
    const toggleAccordion = toggleReferenceAccordion;
    function showResult(button: HTMLElement, message: string) {
      let target =
        button.closest("section,form") ||
        button.parentElement ||
        document.querySelector("main");
      if (!target) return;
      let result = target.querySelector<HTMLElement>("[data-reference-result]");
      if (!result) {
        result = document.createElement("div");
        result.className = "reference-action-result";
        result.dataset.referenceResult = "";
        result.setAttribute("role", "status");
        target.append(result);
      }
      result.textContent = message;
    }
    async function wallet(button: HTMLButtonElement) {
      const provider = (
        window as unknown as {
          ethereum?: {
            request: (args: { method: string }) => Promise<unknown>;
          };
        }
      ).ethereum;
      if (!provider) {
        showResult(
          button,
          "No browser wallet found. Open this page with an injected EVM wallet.",
        );
        return;
      }
      try {
        const accounts = await provider.request({
          method: "eth_requestAccounts",
        });
        if (disposed) return;
        if (Array.isArray(accounts) && accounts[0]) {
          showResult(
            button,
            `Connected: ${accounts[0]}\nElysium signing and transactions are not configured in this UI fork.`,
          );
          button.textContent =
            String(accounts[0]).slice(0, 6) +
            "…" +
            String(accounts[0]).slice(-4);
        }
      } catch {
        if (!disposed) showResult(button, "Wallet connection was declined.");
      }
    }
    function selectGenericTab(button: HTMLButtonElement) {
      const list = button.closest("[role=tablist]");
      if (!list) return;
      all<HTMLButtonElement>("[role=tab]", list).forEach((tab) => {
        const selected = tab === button;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        tab.classList.toggle("reference-mode-active", selected);
      });
      const label = list.getAttribute("aria-label");
      if (label === "Job type")
        changeJobType(button.textContent?.trim() || "Chat");
      if (label === "Pay with") {
        const section =
          list.closest("section") || document.querySelector("main");
        let input = section?.querySelector<HTMLInputElement>(
          "[data-preview-api-key]",
        );
        if (button.textContent === "API key" && section && !input) {
          input = document.createElement("input");
          input.type = "password";
          input.placeholder = "idx_…";
          input.autocomplete = "off";
          input.dataset.previewApiKey = "";
          input.setAttribute("aria-label", "API key");
          input.className =
            "mt-3 h-9 w-full rounded-md border border-line bg-surface px-3 text-sm";
          list.after(input);
        }
        if (input) input.hidden = button.textContent !== "API key";
      }
      if (route === "/verify") {
        const block = list.nextElementSibling;
        const pre =
          block?.querySelector("pre") ||
          list.parentElement?.querySelector("pre");
        if (pre)
          pre.textContent =
            button.textContent === "Epoch seals"
              ? "node src/verify-proofs.ts --epoch 44"
              : button.textContent === "Holder payouts"
                ? "node src/verify-proofs.ts --holders --epoch 44"
                : "node src/verify-proofs.ts --round 272";
      }
    }
    function changeJobType(kind: string) {
      const main = document.querySelector("main");
      if (!main) return;
      const select = main.querySelector("select"),
        textarea = main.querySelector("textarea");
      const modelMap: Record<string, [string, string][]> = {
        Chat: [
          ["qwen2.5-3b", "Qwen2.5 3B"],
          ["qwen2.5-7b", "Qwen2.5 7B"],
          ["qwen2.5-14b", "Qwen2.5 14B"],
        ],
        Image: [
          ["sd15", "Stable Diffusion 1.5"],
          ["sdxl", "SDXL"],
        ],
        Embeddings: [["nomic-embed-v1.5", "nomic-embed-text v1.5"]],
        Voice: [["whisper", "Whisper · transcription"]],
        "3D": [["trellis", "TRELLIS · image to 3D"]],
      };
      if (select) {
        select.replaceChildren(
          ...(modelMap[kind] || modelMap.Chat).map(
            ([value, label]) => new Option(label, value),
          ),
        );
      }
      if (textarea) {
        textarea.placeholder =
          kind === "Image"
            ? "Describe the image you want to generate"
            : kind === "Embeddings"
              ? "Enter text to embed"
              : "Write your prompt";
        textarea.value =
          kind === "Image"
            ? "a rig glowing at night"
            : kind === "Embeddings"
              ? "Useful compute from idle GPUs"
              : "In two sentences: why does Idlex re-run some jobs on a second node?";
      }
      let extra = main.querySelector<HTMLElement>("[data-job-fields]");
      if (!extra) {
        extra = document.createElement("div");
        extra.dataset.jobFields = "";
        textarea?.after(extra);
      }
      extra.replaceChildren();
      if (kind === "Image") {
        const label = document.createElement("label");
        label.className = "mt-3 block text-xs text-muted";
        label.textContent = "Image size";
        const dimensions = document.createElement("select");
        dimensions.className =
          "mt-2 h-9 w-full rounded-md border border-line bg-surface px-3 text-sm";
        dimensions.setAttribute("aria-label", "Image size");
        dimensions.append(
          new Option("512 × 512", "512"),
          new Option("1024 × 1024", "1024"),
        );
        extra.append(label, dimensions);
      }
      if (kind === "Voice" || kind === "3D") {
        const label = document.createElement("label");
        label.className = "mt-3 block text-xs text-muted";
        label.textContent = kind === "Voice" ? "Audio file" : "Source image";
        const file = document.createElement("input");
        file.type = "file";
        file.accept = kind === "Voice" ? "audio/*" : "image/*";
        file.className = "mt-2 block w-full text-sm";
        extra.append(label, file);
      }
    }
    const click = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!(target instanceof Element)) return;
      const image = target.closest<HTMLElement>("[data-reference-image]");
      if (image) {
        setDialog({
          title:
            image.getAttribute("aria-label")?.replace(/^View /, "") ||
            "Network output",
          image: image.dataset.referenceImage,
        });
        return;
      }
      const button = target.closest<HTMLButtonElement>("button");
      if (!button) {
        const tocLink = target.closest<HTMLAnchorElement>('aside a[href^="#"]');
        if (tocLink) {
          updateDocumentToc(document, tocLink.hash.slice(1));
          const toggle = document.querySelector<HTMLButtonElement>(
            "[data-reference-toc-toggle][aria-expanded=true]",
          );
          if (toggle) toggleDocumentToc(toggle);
        }

        if (menuRef.current && !target.closest(".reference-nav-panel"))
          setMenu(null);
        return;
      }
      if (button.hasAttribute("data-reference-toc-toggle")) {
        toggleDocumentToc(button);
        return;
      }
      const menuLabel = button.dataset.entry;
      if (menuLabel && navGroups[menuLabel]) {
        setMenu(menuRef.current === menuLabel ? null : menuLabel);
        return;
      }
      if (
        button.getAttribute("aria-label")?.match(/Open the menu|Close the menu/)
      ) {
        setMenu(menuRef.current ? null : "mobile");
        button.setAttribute("aria-expanded", String(!menuRef.current));
        return;
      }
      if (button.matches("[data-hour]") || button.matches("[data-preset]")) {
        const root = plannerRoots.find((root) => root.contains(button));
        if (root) {
          let hours = scheduleState.get(root) || [];
          if (button.dataset.hour)
            hours = toggleHour(hours, Number(button.dataset.hour));
          else if (button.dataset.preset !== "custom")
            hours = presets[button.dataset.preset as keyof typeof presets];
          else {
            root.querySelector<HTMLButtonElement>("button[data-hour]")?.focus();
            return;
          }
          updateSchedule(root, hours);
        }
        return;
      }
      if (button.closest("[data-reference-tabs=console]")) {
        selectConsole(button);
        return;
      }
      if (button.closest("[data-reference-tabs=how]")) {
        paused = true;
        selectHow(button);
        return;
      }
      if (button.hasAttribute("data-reference-accordion")) {
        toggleAccordion(button);
        return;
      }
      if (button.hasAttribute("data-film-play")) {
        setPlaying((value) => !value);
        const isPlaying = button.getAttribute("aria-label") === "Pause film";
        button.setAttribute(
          "aria-label",
          isPlaying ? "Play film" : "Pause film",
        );
        const svg = button.querySelector("svg");
        if (svg)
          svg.innerHTML = isPlaying
            ? '<path d="m9 5 12 7-12 7V5Z"/>'
            : '<path d="M9 5v14M15 5v14"/>';
        return;
      }
      if (button.dataset.filmChapter) {
        setSeekFrame(chapterFrames[Number(button.dataset.filmChapter) - 1]);
        setPlaying(true);
        return;
      }
      if (button.closest("[data-reference-tabs=api]")) {
        const tabs = button.closest("[role=tablist]")!;
        all("[role=tab]", tabs).forEach((tab) =>
          tab.setAttribute("aria-selected", String(tab === button)),
        );
        const panel = document.getElementById("api-panel");
        if (panel) {
          if (!panel.dataset.original) panel.dataset.original = panel.innerHTML;
          if (button.textContent?.trim() === "response") {
            const pre = document.createElement("pre");
            pre.className = "p-4 font-mono text-xs leading-6 text-soft";
            pre.textContent = JSON.stringify(
              {
                status: 402,
                error: "Payment Required",
                accepts: [
                  {
                    scheme: "exact",
                    network: "Elysium",
                    asset: "USDG",
                    amount: "0.004",
                  },
                ],
                note: "Reference response. Payment integration pending.",
              },
              null,
              2,
            );
            panel.replaceChildren(pre);
          } else panel.innerHTML = panel.dataset.original;
          panel.setAttribute("aria-labelledby", button.id);
        }
        return;
      }
      if (button.hasAttribute("data-reference-copy")) {
        const parent = button.closest("div")?.parentElement;
        const code =
          parent?.querySelector("pre,code") ||
          button.closest("section")?.querySelector("pre,code");
        if (code)
          navigator.clipboard
            .writeText(code.textContent || "")
            .then(() => {
              const old = button.getAttribute("aria-label");
              button.setAttribute("aria-label", "Copied");
              const timer = setTimeout(
                () => button.setAttribute("aria-label", old || "Copy code"),
                1500,
              );
              cleanup.push(() => clearTimeout(timer));
            })
            .catch(() =>
              showResult(
                button,
                "Copy unavailable. Select the code to copy it.",
              ),
            );
        return;
      }
      if (button.getAttribute("role") === "tab") {
        selectGenericTab(button);
        return;
      }
      const text = button.textContent?.trim() || "";
      if (/connect wallet/i.test(text)) {
        void wallet(button);
        return;
      }
      if ((text === "Windows" || text === "Linux") && route === "/run-a-node") {
        all<HTMLButtonElement>("button", button.parentElement!).forEach((b) => {
          b.classList.toggle("reference-mode-active", b === button);
          b.setAttribute("aria-pressed", String(b === button));
        });
        const block = button.parentElement?.parentElement;
        const code = block?.querySelector("pre");
        if (code) {
          if (!code.dataset.windows)
            code.dataset.windows = code.textContent || "";
          code.textContent =
            text === "Linux"
              ? "curl -fsSL https://raw.githubusercontent.com/idlexnetwork/idlex/main/install.sh -o install.sh\nbash install.sh"
              : code.dataset.windows;
        }
        return;
      }
      if (text === "Use an example") {
        const section = button.closest("section");
        let preview = section?.querySelector<HTMLTextAreaElement>(
          "[data-batch-example]",
        );
        if (!preview && section) {
          preview = document.createElement("textarea");
          preview.dataset.batchExample = "";
          preview.className =
            "mt-4 w-full rounded-md border border-line bg-surface p-3 font-mono text-xs";
          preview.rows = 5;
          button.parentElement?.after(preview);
        }
        if (preview)
          preview.value = JSON.stringify(
            [
              { prompt: "Explain verified compute in one sentence." },
              { prompt: "Write a haiku about an idle GPU." },
            ],
            null,
            2,
          );
        return;
      }
      if (
        /Run job|Check price|File the batch|Show my batches|All models/.test(
          text,
        )
      ) {
        if (text === "All models") {
          setDialog({
            title: "Models on the network",
            message:
              "Stable Diffusion 1.5 · SDXL · Qwen2.5 3B · Qwen2.5 7B · Qwen2.5 14B · nomic-embed-text v1.5",
          });
          return;
        }
        showResult(
          button,
          "The interface is ready. An Elysium scheduler and payment integration are required to run this action.",
        );
        return;
      }
    };
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu(null);
        return;
      }
      const target = event.target as HTMLElement;
      if (target.getAttribute("role") !== "tab") return;
      if (
        ![
          "ArrowRight",
          "ArrowLeft",
          "ArrowDown",
          "ArrowUp",
          "Home",
          "End",
        ].includes(event.key)
      )
        return;
      const list = target.closest("[role=tablist]");
      if (!list) return;
      event.preventDefault();
      const tabs = all<HTMLButtonElement>("[role=tab]", list),
        index = tabs.indexOf(target as HTMLButtonElement);
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? tabs.length - 1
            : (index +
                (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1) +
                tabs.length) %
              tabs.length;
      tabs[next].focus();
      tabs[next].click();
    };
    const submit = (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement;
      if (!form.matches("[data-reference-form]")) return;
      event.preventDefault();
      const field = form.querySelector<HTMLInputElement>("input");
      const value = field?.value.trim() || "";
      const button = form.querySelector<HTMLButtonElement>("button") || form;
      if (!value) {
        field?.setCustomValidity("Enter a value to look up.");
        field?.reportValidity();
        return;
      }
      field?.setCustomValidity("");
      if (
        (route === "/claim" || route === "/node") &&
        !/^0x[0-9a-fA-F]{40}$/.test(value)
      ) {
        showResult(
          button,
          "Enter a valid 0x wallet or node address (40 hexadecimal characters).",
        );
        return;
      }
      showResult(
        button,
        `No Elysium data connection is configured for this UI fork.\nLookup: ${value}`,
      );
    };
    const input = (event: Event) => {
      if (event.target instanceof HTMLInputElement)
        event.target.setCustomValidity("");
    };
    document.addEventListener("click", click);
    document.addEventListener("keydown", keydown);
    document.addEventListener("submit", submit);
    document.addEventListener("input", input);
    cleanup.push(() => {
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", keydown);
      document.removeEventListener("submit", submit);
      document.removeEventListener("input", input);
    });
    return () => {
      disposed = true;
      cleanup.forEach((fn) => fn());
    };
  }, [route]);
  useEffect(() => {
    document
      .querySelectorAll<HTMLButtonElement>("header [data-entry]")
      .forEach((button) =>
        button.setAttribute(
          "aria-expanded",
          String(button.dataset.entry === menu),
        ),
      );
  }, [menu]);
  return (
    <>
      {heroHost && createPortal(<ReferenceHeroArt />, heroHost)}
      {miniGpuHosts.map((host, index) =>
        createPortal(<ReferenceMiniGpu />, host, "mini-" + index),
      )}
      {backdropHosts.map((host, index) =>
        createPortal(
          <ReferenceBackdrop
            tone={host.dataset.referenceBackdrop === "dark" ? "dark" : "light"}
          />,
          host,
          "backdrop-" + index,
        ),
      )}
      {filmHost &&
        createPortal(
          <ReferenceJobFilm
            frame={seekFrame}
            playing={playing}
            onFrame={onFrame}
          />,
          filmHost,
        )}
      {navHost &&
        menu &&
        createPortal(
          <ReferenceNavigation
            menu={menu}
            groups={navGroups}
            onClose={() => setMenu(null)}
          />,
          menu === "mobile" ? document.body : navHost,
        )}
      {dialog && (
        <dialog
          className="reference-dialog"
          ref={dialogRef}
          onClose={() => setDialog(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget)
              event.currentTarget.close();
          }}
        >
          <div className="reference-dialog-head">
            <span>{dialog.title}</span>
            <button
              className="reference-close"
              aria-label="Close dialog"
              onClick={() => dialogRef.current?.close()}
            >
              ×
            </button>
          </div>
          {dialog.image ? (
            <img src={dialog.image} alt={dialog.title} />
          ) : (
            <div className="reference-dialog-body">{dialog.message}</div>
          )}
        </dialog>
      )}
    </>
  );
}
