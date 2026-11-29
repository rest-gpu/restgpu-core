"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bot,
  CalendarClock,
  ChartPie,
  Code2,
  Coins,
  Cpu,
  FileText,
  Github,
  ListTree,
  Map,
  MonitorCog,
  ShieldCheck,
  Store,
  Terminal,
  Wallet,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";

type NavigationGroups = Record<
  string,
  [title: string, description: string, href: string][]
>;
type Props = { menu: string; groups: NavigationGroups; onClose: () => void };
const intros: Record<string, { title: string; text: string; hint: string }> = {
  Network: {
    title: "Put an idle GPU to work",
    text: "Your rig joins the network in the hours you don't use it.",
    hint: "for gpu owners",
  },
  Build: {
    title: "Compute for apps and agents",
    text: "One API for image and inference jobs, paid per job in USDG.",
    hint: "for builders",
  },
  $IDLEX: {
    title: "The token behind verified work",
    text: "Rewards per epoch for nodes. 1B supply, 100% fair launch.",
    hint: "token",
  },
};
const icons: Record<string, LucideIcon> = {
  "Idle planner": CalendarClock,
  "How it works": Workflow,
  "Run a node": Cpu,
  "My Node": MonitorCog,
  "Claim rewards": Wallet,
  Verify: ShieldCheck,
  Explorer: ListTree,
  "Builder API": Code2,
  Playground: Terminal,
  Agents: Bot,
  "Open market": Store,
  "Rent a GPU": MonitorCog,
  Docs: BookOpen,
  Rewards: Coins,
  Tokenomics: ChartPie,
  Roadmap: Map,
  Whitepaper: FileText,
};

function FeaturedCard({
  group,
  onClose,
}: {
  group: string;
  onClose: () => void;
}) {
  if (group === "Network")
    return (
      <a
        href="/idle-planner"
        onClick={onClose}
        className="group/f flex h-full flex-col rounded-xl bg-gray-50 p-4 shadow-control transition-shadow hover:shadow-card-hover"
      >
        <p className="font-mono text-2xs tracking-[0.08em] text-muted uppercase">
          Idle planner
        </p>
        <div aria-hidden="true" className="mt-3 grid grid-cols-12 gap-[3px]">
          {Array.from({ length: 24 }, (_, hour) => (
            <span
              key={hour}
              className={`h-3 rounded-[2px] ${hour < 8 || (hour >= 9 && hour < 17) ? "bg-sky-300" : "bg-gray-200"}`}
            />
          ))}
        </div>
        <p className="mt-3 text-title-sm tabular-nums">
          16 h{" "}
          <span className="text-sm font-normal text-muted">idle a day</span>
        </p>
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-medium text-ink">
          Count my idle hours
          <ArrowRight
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-3 transition-transform group-hover/f:translate-x-0.5"
          />
        </span>
      </a>
    );
  if (group === "Build")
    return (
      <a
        href="/build"
        onClick={onClose}
        className="theme-dark group/f flex h-full flex-col rounded-xl bg-page p-4 transition-opacity hover:opacity-95"
      >
        <p className="font-mono text-2xs tracking-[0.08em] text-muted uppercase">
          Builder API
        </p>
        <pre
          aria-hidden="true"
          className="mt-3 font-mono text-[0.6875rem] leading-5 text-soft"
        >
          <span className="text-sky-300">POST</span>
          {" /api/network/jobs\n  Bearer "}
          <span className="text-ink">idx_…</span>
          {"\n  model: "}
          <span className="text-ink">qwen2.5-3b</span>
          {"\n"}
          <span className="text-faint">← 200 · queued</span>
        </pre>
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-medium text-ink">
          Get an API key
          <ArrowRight
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-3 transition-transform group-hover/f:translate-x-0.5"
          />
        </span>
      </a>
    );
  return (
    <div className="flex h-full flex-col rounded-xl bg-gray-50 p-4 shadow-control">
      <p className="font-mono text-2xs tracking-[0.08em] text-muted uppercase">
        $IDLEX
      </p>
      <p className="mt-3 text-title-sm tabular-nums">1,000,000,000</p>
      <p className="text-xs text-muted">total supply · fixed</p>
    </div>
  );
}

function XLogo() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-3.5"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

function MobileNavigation({ groups, onClose }: Omit<Props, "menu">) {
  const dialog = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeButton =
      dialog.current?.querySelector<HTMLButtonElement>("[data-menu-close]");
    closeButton?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close.current();
        return;
      }
      if (event.key !== "Tab" || !dialog.current) return;
      const items = Array.from(
        dialog.current.querySelectorAll<HTMLElement>(
          "a[href],button:not([disabled])",
        ),
      ).filter((el) => el.tabIndex >= 0 && !el.hasAttribute("aria-disabled"));
      const first = items[0],
        last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      previousFocus?.focus();
    };
  }, []);
  return (
    <div
      ref={dialog}
      className="reference-mobile-menu theme-light fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close the menu"
        onClick={onClose}
        className="absolute inset-0 bg-gray-950/30 backdrop-blur-[2px]"
      />
      <div className="absolute inset-x-2 top-2 max-h-[calc(100dvh-1rem)] animate-nav-sheet-in overflow-y-auto rounded-2xl bg-surface p-2 shadow-popover">
        <div className="flex items-center justify-between px-3 py-2">
          <a
            href="/"
            onClick={onClose}
            aria-label="Idlex, back to top"
            className="flex items-center gap-2 font-wordmark text-[0.9375rem] font-bold"
          >
            <img
              src="/reference-assets/images/logo-tile.png"
              width={128}
              height={128}
              alt=""
              aria-hidden="true"
              className="flex-none rounded-[24%] shadow-[0_0_0_1px_#0c0e0d14] size-[1.55em]"
            />
            <span className="tracking-[0.14em] uppercase">Idlex</span>
          </a>
          <button
            type="button"
            data-menu-close
            onClick={onClose}
            aria-label="Close the menu"
            className="inline-flex size-9 items-center justify-center rounded-full bg-gray-100 text-ink"
          >
            <X aria-hidden="true" strokeWidth={1.5} className="size-4" />
          </button>
        </div>
        <nav aria-label="Main" className="mt-1 flex flex-col gap-1">
          {Object.entries(groups).map(([group, items]) => (
            <div key={group} className="rounded-xl bg-gray-50 p-2">
              <p className="px-2 pt-1 pb-1.5 font-mono text-2xs tracking-[0.08em] text-muted uppercase">
                {group}
              </p>
              <ul className="grid grid-cols-2 gap-1">
                {items.map(([title, , href]) => {
                  const Icon = icons[title] || Cpu;
                  return (
                    <li key={title}>
                      <a
                        href={href}
                        onClick={onClose}
                        className="flex h-10 items-center gap-2 rounded-lg bg-surface px-2.5 text-sm font-medium text-ink shadow-control aria-disabled:pointer-events-none aria-disabled:text-faint"
                      >
                        <Icon
                          aria-hidden="true"
                          strokeWidth={1.5}
                          className="size-4 flex-none text-muted"
                        />
                        <span className="truncate">{title}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <a
            href="/#faq"
            onClick={onClose}
            className="flex h-11 items-center rounded-xl px-4 text-sm font-medium text-ink hover:bg-gray-50"
          >
            FAQ
          </a>
        </nav>
        <div className="mt-1 flex flex-col gap-2 border-t border-line-soft p-2 pt-3">
          <div className="flex items-center gap-2">
            <a
              href="https://x.com/idlexnetwork"
              onClick={onClose}
              target="_blank"
              rel="noreferrer"
              aria-label="Idlex on X, @idlexnetwork"
              className="inline-flex size-11 items-center justify-center rounded-full bg-gray-50 text-ink transition-colors hover:bg-subtle-hover"
            >
              <XLogo />
            </a>
            <a
              href="https://github.com/idlexnetwork/idlex"
              onClick={onClose}
              target="_blank"
              rel="noreferrer"
              aria-label="Idlex on GitHub, idlexnetwork/idlex"
              className="inline-flex size-11 items-center justify-center rounded-full bg-gray-50 text-ink transition-colors hover:bg-subtle-hover"
            >
              <Github aria-hidden="true" className="size-4" />
            </a>
          </div>
          <a
            href="/run-a-node"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-on-primary shadow-primary"
          >
            Run a node
            <ArrowUpRight
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-4"
            />
          </a>
        </div>
      </div>
    </div>
  );
}

/** Original IDLEX three-column flyout and compact mobile navigation sheet. */
export function ReferenceNavigation({ menu, groups, onClose }: Props) {
  if (menu === "mobile")
    return <MobileNavigation groups={groups} onClose={onClose} />;
  const intro = intros[menu];
  const items = groups[menu];
  if (!intro || !items) return null;
  const iconColor =
    menu === "$IDLEX"
      ? "group-hover/i:bg-pink-300"
      : menu === "Build"
        ? "group-hover/i:bg-lime"
        : "group-hover/i:bg-sky-300";
  return (
    <div
      className="reference-nav-panel absolute inset-x-0 top-full z-50 pt-2"
      data-reference-desktop-menu
    >
      <div className="theme-light animate-nav-panel-in overflow-hidden rounded-2xl bg-surface p-2 shadow-popover">
        <div
          key={menu}
          className="grid animate-nav-content-in grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)_minmax(0,1fr)] gap-2"
          style={{ "--nav-dir": 0 } as CSSProperties}
        >
          <div className="flex flex-col rounded-xl bg-gray-50/70 p-5">
            <p className="w-fit text-gradient-label text-xs font-medium">
              {intro.hint}
            </p>
            <p className="mt-3 text-title-sm text-balance text-ink">
              {intro.title}
            </p>
            <p className="mt-2 text-sm text-soft">{intro.text}</p>
            <a
              href={items[0]?.[2] || "/"}
              onClick={onClose}
              className="group/s mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium text-ink"
            >
              Start here
              <ArrowRight
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-3.5 transition-transform group-hover/s:translate-x-0.5"
              />
            </a>
          </div>
          <ul className="flex flex-col justify-center gap-0.5 p-1">
            {items.map(([title, description, href]) => {
              const Icon = icons[title] || Cpu;
              return (
                <li key={title}>
                  <a
                    href={href}
                    onClick={onClose}
                    className="group/i flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-gray-50 aria-disabled:pointer-events-none"
                  >
                    <span
                      className={`inline-flex size-9 flex-none items-center justify-center rounded-lg bg-gray-100 text-ink transition-colors group-hover/i:text-on-lime group-aria-disabled/i:text-faint ${iconColor}`}
                    >
                      <Icon
                        aria-hidden="true"
                        strokeWidth={1.5}
                        className="size-4"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-sm font-medium text-ink group-aria-disabled/i:text-faint">
                        {title}
                      </span>
                      <span className="block truncate text-xs text-muted">
                        {description}
                      </span>
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      strokeWidth={1.5}
                      className="size-3.5 flex-none -translate-x-1 text-muted opacity-0 transition-[opacity,translate] group-hover/i:translate-x-0 group-hover/i:opacity-100"
                    />
                  </a>
                </li>
              );
            })}
          </ul>
          <FeaturedCard group={menu} onClose={onClose} />
        </div>
      </div>
    </div>
  );
}
