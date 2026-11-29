"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  Bot,
  CalendarClock,
  Check,
  CheckCheck,
  ChevronDown,
  Code2,
  Copy,
  Cpu,
  Gamepad2,
  ImageIcon,
  ListChecks,
  Menu,
  Moon,
  Play,
  Power,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import {
  normalizeHours,
  presets,
  summarizeHours,
  toggleHour,
} from "../lib/planner.mjs";
import { network } from "../lib/network";

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="IDLEX home">
      <span className="brand-mark">
        <i />
        <i />
        <i />
      </span>
      <b>IDLEX</b>
    </Link>
  );
}
export function Header() {
  const [menu, setMenu] = useState<string | null>(null);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const outside = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setMenu(null);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(null);
    };
    document.addEventListener("click", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", outside);
      document.removeEventListener("keydown", key);
    };
  }, []);
  const groups: Record<string, [string, string, string][]> = {
    Network: [
      ["Live network", "/status", "Explore network activity"],
      ["How it works", "/how-it-works", "From idle to verified"],
      ["GPU compatibility", "/#gpus", "Find your card"],
    ],
    Build: [
      ["Developer docs", "/docs", "Start building with IDLEX"],
      ["Playground", "/playground", "Try a job in your browser"],
      ["Agents & x402", "/agents", "Compute for your agents"],
    ],
    $IDLEX: [
      ["Rewards", "/rewards", "Understand node rewards"],
      ["Tokenomics", "/tokenomics", "The token behind the network"],
      ["Claim rewards", "/claim", "View your node balance"],
    ],
  };
  return (
    <header className="header" ref={ref}>
      <div className="nav-shell">
        <Brand />
        <span className="nav-divider" />
        <Link className="network-chip" href="/status">
          <span className="elysium-symbol">&#10022;</span> On Elysium
        </Link>
        <nav aria-label="Main navigation">
          {Object.keys(groups).map((label) => (
            <button
              key={label}
              onClick={() => setMenu(menu === label ? null : label)}
              aria-expanded={menu === label}
            >
              {label}
              <ChevronDown size={13} />
            </button>
          ))}
          <Link href="/#faq">FAQ</Link>
        </nav>
        <div className="nav-right">
          <a
            href={network.website}
            target="_blank"
            rel="noreferrer"
            className="chain-link"
            aria-label="Elysium website"
          >
            &#10022;
          </a>
          <Link className="button dark compact" href="/run-a-node">
            Run a node <Cpu size={15} />
          </Link>
          <button
            className="mobile-menu icon-button"
            onClick={() => setMenu(menu ? "" : "mobile")}
            aria-label="Toggle navigation"
            aria-expanded={!!menu}
          >
            <Menu size={20} />
          </button>
        </div>
        {menu && (
          <div className="nav-dropdown">
            {(menu === "mobile"
              ? Object.values(groups).flat()
              : groups[menu] || []
            ).map(([label, href, desc]) => (
              <Link key={href} href={href} onClick={() => setMenu(null)}>
                <span>{label}</span>
                <small>{desc}</small>
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="footer-top">
        <div>
          <Brand />
          <p>Your idle GPU. A little more possibility.</p>
          <a className="eyebrow" href={network.website}>
            BUILT FOR ELYSIUM · HYPERLIQUID
          </a>
        </div>
        <div>
          <b>Network</b>
          <Link href="/status">Network status</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/run-a-node">Run a node</Link>
        </div>
        <div>
          <b>Build</b>
          <Link href="/docs">Documentation</Link>
          <Link href="/playground">Playground</Link>
          <Link href="/agents">Agents & x402</Link>
        </div>
        <div>
          <b>Explore</b>
          <Link href="/tokenomics">Tokenomics</Link>
          <Link href="/rewards">Rewards</Link>
          <Link href="/#faq">FAQs</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} IDLEX · Elysium edition</span>
        <span>Interactive preview · network integration pending</span>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}
export function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="eyebrow">
      <span className="label-line" />
      {children}
    </div>
  );
}
export function DemoBadge() {
  return <span className="badge">Demo data</span>;
}
export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  return (
    <button
      className="icon-button"
      aria-label={copied ? "Copied" : "Copy code"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          timer.current = setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? <Check size={16} /> : <Copy size={16} />}
    </button>
  );
}
export function Planner({ compact = false }: { compact?: boolean }) {
  const [hours, setHours] = useState<number[]>(presets.work);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("idlex-elysium-hours");
      if (saved) setHours(normalizeHours(JSON.parse(saved)));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded)
      try {
        localStorage.setItem("idlex-elysium-hours", JSON.stringify(hours));
      } catch {}
  }, [hours, loaded]);
  const summary = summarizeHours(hours);
  return (
    <div className={"planner " + (compact ? "compact-planner" : "")}>
      <div className="card-title">
        <span>
          <CalendarClock size={16} /> Your idle hours
        </span>
        <small>Tap the hours you’re away</small>
      </div>
      <div className="hours-grid">
        {Array.from({ length: 24 }, (_, h) => (
          <button
            key={h}
            aria-label={`${String(h).padStart(2, "0")}:00 ${hours.includes(h) ? "idle" : "in use"}`}
            aria-pressed={hours.includes(h)}
            className={hours.includes(h) ? "selected" : ""}
            onClick={() => setHours(toggleHour(hours, h))}
          >
            {String(h).padStart(2, "0")}
          </button>
        ))}
      </div>
      <div className="preset-row">
        {(
          [
            ["sleep", "While I sleep"],
            ["work", "Sleep + work"],
            ["always", "Always on"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            aria-pressed={
              JSON.stringify(hours) === JSON.stringify(presets[key])
            }
            onClick={() => setHours(presets[key])}
          >
            {key === "sleep" && <Moon size={13} />} {label}
          </button>
        ))}
      </div>
      <div className="planner-summary">
        <div>
          <small>Idle a day</small>
          <strong>
            {summary.daily}
            <em> h</em>
          </strong>
        </div>
        <div>
          <small>Idle a week</small>
          <strong>
            {summary.weekly}
            <em> h</em>
          </strong>
        </div>
        <div>
          <small>Yours to use</small>
          <strong>
            {summary.available}
            <em> h</em>
          </strong>
        </div>
      </div>
      <div className="day-bar">
        {Array.from({ length: 24 }, (_, h) => (
          <span key={h} className={hours.includes(h) ? "idle" : ""} />
        ))}
      </div>
      <div className="bar-labels">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>24:00</span>
      </div>
    </div>
  );
}
const models = [
  ["Stable Diffusion 1.5", "Image · 512 × 512", "0.004"],
  ["SDXL", "Image · 1024 × 1024", "0.012"],
  ["Qwen2.5 3B", "Text · 1,000 tokens", "0.002"],
  ["Qwen2.5 7B", "Text · 1,000 tokens", "0.004"],
];
export function Models() {
  return (
    <div className="models paper">
      <div className="card-title">
        <span>Models on the network</span>
        <DemoBadge />
      </div>
      {models.map(([name, desc, price], i) => (
        <div className="model" key={name}>
          {i < 2 ? <ImageIcon size={17} /> : <Bot size={17} />}
          <span>
            <b>{name}</b>
            <small>{desc}</small>
          </span>
          <span className="model-price">
            {price}
            <small>USD equivalent</small>
          </span>
        </div>
      ))}
    </div>
  );
}
function GpuArt() {
  return (
    <div className="gpu-scene" aria-hidden="true">
      <div className="orbit orbit-one" />
      <div className="orbit orbit-two" />
      <div className="floating-tag tag-one">
        <span className="tiny-led" /> GPU online
      </div>
      <div className="floating-tag tag-two">
        <ShieldCheck size={14} /> Result verified
      </div>
      <div className="floating-tag tag-three">
        <span>&#10022;</span> Elysium
      </div>
      <div className="gpu-board">
        <div className="gpu-top">
          <span>IDLEX / COMPUTE UNIT</span>
          <Cpu size={18} />
        </div>
        <div className="gpu-fans">
          {[0, 1].map((n) => (
            <div className="fan" key={n}>
              <div className="fan-blades">
                {Array.from({ length: 9 }, (_, i) => (
                  <i key={i} style={{ transform: `rotate(${i * 40}deg)` }} />
                ))}
              </div>
              <span className="fan-hub">&#10022;</span>
            </div>
          ))}
        </div>
        <div className="gpu-bottom">
          <span>GEFORCE RTX</span>
          <div className="contacts">
            {Array.from({ length: 18 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
          <span>16 GB</span>
        </div>
      </div>
      <div className="gpu-shadow" />
      <div className="scene-coordinate">IDLE / COMPUTE / VERIFIED</div>
    </div>
  );
}
export function Console() {
  const [active, setActive] = useState(0);
  const tabs = [
    { name: "Node", detail: "your GPU, connected", icon: Cpu },
    {
      name: "Idle planner",
      detail: "make time work for you",
      icon: CalendarClock,
    },
    { name: "Jobs", detail: "verified work", icon: ListChecks },
    { name: "Agents", detail: "compute on demand", icon: Bot },
  ];
  return (
    <div className="console" id="console">
      <aside className="console-sidebar">
        <div className="eyebrow console-label">IDLEX CONSOLE</div>
        <div className="console-tabs" role="tablist" aria-label="Explore IDLEX">
          {tabs.map(({ name, detail, icon: Icon }, i) => (
            <button
              id={`console-tab-${i}`}
              role="tab"
              tabIndex={active === i ? 0 : -1}
              aria-controls="console-panel"
              aria-selected={active === i}
              key={name}
              className={active === i ? "active" : ""}
              onClick={() => setActive(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                  e.preventDefault();
                  const n = (i + 1) % 4;
                  setActive(n);
                  document.getElementById(`console-tab-${n}`)?.focus();
                }
                if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  const n = (i + 3) % 4;
                  setActive(n);
                  document.getElementById(`console-tab-${n}`)?.focus();
                }
              }}
            >
              <span className="tab-icon">
                <Icon size={18} />
              </span>
              <span>
                {name}
                <small>{detail}</small>
              </span>
              <span className="tab-dot" />
            </button>
          ))}
        </div>
        <div className="console-network">
          <small>NETWORK</small>
          <b>&#10022; Elysium</b>
          <span>Part of the Hyperliquid ecosystem</span>
        </div>
      </aside>
      <div
        className="console-stage"
        id="console-panel"
        role="tabpanel"
        aria-labelledby={`console-tab-${active}`}
      >
        <div className="stage-top">
          <span className="mono">
            {
              [
                "node.overview",
                "your.schedule",
                "network.jobs",
                "agent.request",
              ][active]
            }
          </span>
          <DemoBadge />
        </div>
        <div key={active} className="stage-content">
          {active === 0 ? (
            <>
              <div className="node-card paper">
                <div className="card-title">
                  <span>
                    <span className="tiny-led" /> Your node is ready
                  </span>
                  <Cpu size={16} />
                </div>
                <div className="node-device">
                  <div className="device-icon">
                    <Cpu size={30} />
                  </div>
                  <div>
                    <b>NVIDIA RTX 4080</b>
                    <small>16 GB VRAM · Gaming GPU</small>
                  </div>
                </div>
                <div className="node-metrics">
                  <div>
                    <small>GPU utilization</small>
                    <strong>
                      78<em>%</em>
                    </strong>
                    <div className="meter">
                      <span />
                    </div>
                  </div>
                  <div>
                    <small>Temperature</small>
                    <strong>
                      64<em>°C</em>
                    </strong>
                    <div className="meter blue">
                      <span />
                    </div>
                  </div>
                </div>
                <div className="node-job">
                  <span className="spinner" />
                  <span>
                    Running image generation<small>SDXL · 1024 × 1024</small>
                  </span>
                  <span className="badge green">Computing</span>
                </div>
                <div className="node-stats">
                  <div>
                    <small>Jobs completed</small>
                    <b>128</b>
                  </div>
                  <div>
                    <small>Verified results</small>
                    <b>100%</b>
                  </div>
                </div>
                <div className="node-foot">
                  <ShieldCheck size={14} /> Your GPU. Your hours. Your control.
                </div>
              </div>
              <div className="stacked-models">
                <Models />
                <div className="receipt">
                  <CheckCheck size={16} />
                  <span>Work verified. Rewards earned.</span>
                  <span className="reward-pill">+$IDLEX</span>
                </div>
              </div>
            </>
          ) : active === 1 ? (
            <Planner compact />
          ) : active === 2 ? (
            <div className="paper jobs-panel">
              <div className="card-title">
                Recent verified jobs
                <DemoBadge />
              </div>
              {[
                "Image generation",
                "Text inference",
                "Image generation",
                "Text inference",
              ].map((s, i) => (
                <div className="job-row" key={i}>
                  <span className="job-icon">
                    {i % 2 ? <Bot size={18} /> : <ImageIcon size={18} />}
                  </span>
                  <div>
                    <b>{s}</b>
                    <small>
                      job_0e{142 + i} · {i % 2 ? "Qwen2.5 7B" : "SDXL"}
                    </small>
                  </div>
                  <span className="badge green">
                    <Check size={12} /> Verified
                  </span>
                </div>
              ))}
              <small className="demo-note">
                Illustrative activity. Elysium scheduler is not connected.
              </small>
            </div>
          ) : (
            <div className="paper agent-panel">
              <div className="card-title">
                <span>
                  <Bot size={17} /> An API your agent can use
                </span>
                <span className="badge blue">x402</span>
              </div>
              <pre>
                <span>POST</span> /api/jobs
                {`\n\n{\n  "model": "sdxl",\n  "prompt": "a better use for idle",\n  "network": "elysium"\n}`}
              </pre>
              <div className="node-foot">
                <ShieldCheck size={15} /> Submit · verify · settle
              </div>
              <Link href="/playground" className="button dark">
                Open playground
              </Link>
            </div>
          )}
        </div>
        <div className="stage-bottom">
          <span>
            <ShieldCheck size={13} /> Verified compute
          </span>
          <span>
            Designed for Elysium{" "}
            <span className="elysium-symbol">&#10022;</span>
          </span>
        </div>
      </div>
    </div>
  );
}
const stepContent = [
  [
    "Install the node",
    "Set up your GPU, choose your hours, and link your wallet.",
    "detecting GPU … RTX 4080 · 16 GB\nbenchmark … passed\nwallet … linked\nready for work",
  ],
  [
    "Set your limits",
    "Decide when your GPU works and how much power it can use.",
    "schedule … 00:00–08:00\npower cap … 80%\nthermal limit … 80°C\nyour rules … saved",
  ],
  [
    "Run a job",
    "The scheduler finds a job that fits your GPU. Results are checked.",
    "job matched … SDXL\nrendering … 1024 × 1024\nspot-check … passed\nresult … verified",
  ],
  [
    "Earn rewards",
    "Verified work earns node rewards. Settlement is designed for Elysium.",
    "result hash … 0x7c1e…9a04\nreceipt … verified\nreward … credited (demo)\nnetwork … Elysium",
  ],
];
export function HowItWorks() {
  const [step, setStep] = useState(0);
  return (
    <section className="section" id="how-it-works">
      <div className="section-heading">
        <Label>HOW IT WORKS</Label>
        <h2>
          Four steps from idle
          <br />
          to earning.
        </h2>
        <p>
          A little setup. A lot more possibility for the GPU you already own.
        </p>
      </div>
      <div className="steps-layout">
        <div className="steps">
          {stepContent.map(([title, desc], i) => (
            <button
              key={title}
              className={step === i ? "active" : ""}
              onClick={() => setStep(i)}
              aria-pressed={step === i}
            >
              <span className="step-number">0{i + 1}</span>
              <span>
                <b>{title}</b>
                <p>{desc}</p>
              </span>
              <span className="step-indicator">
                {step === i ? <Check size={14} /> : null}
              </span>
            </button>
          ))}
        </div>
        <div className="terminal-demo" key={step}>
          <div className="terminal-title">
            <span>
              <i />
              <i />
              <i />
            </span>
            <span>~/idlex · preview</span>
            <Terminal size={15} />
          </div>
          <pre>
            <span className="terminal-prompt">
              $ idlex node{" "}
              {step === 0
                ? "start"
                : step === 1
                  ? "configure"
                  : step === 2
                    ? "run"
                    : "rewards"}
            </span>
            {"\n\n"}
            {stepContent[step][2].split("\n").map((line, i) => (
              <span
                key={line}
                className="terminal-line"
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                <span>›</span> {line}
                {"\n"}
              </span>
            ))}
            <span className="cursor">¦</span>
          </pre>
          <div className="terminal-receipt">
            <span className="gpu-mini">
              <Cpu size={22} />
            </span>
            <div>
              <b>Your rig, in the network.</b>
              <small>Compute that works around you.</small>
            </div>
            <span className="elysium-symbol">&#10022;</span>
          </div>
        </div>
      </div>
    </section>
  );
}
export function Lifecycle() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setStep((s) => (s + 1) % 5), 2800);
    return () => clearInterval(t);
  }, [playing]);
  const stages = ["Submitted", "Matched", "Computing", "Verified", "Settled"];
  return (
    <div className="lifecycle">
      <div className="lifecycle-header">
        <div>
          <Label>WATCH A JOB RUN</Label>
          <h2>One job. Start to finish.</h2>
        </div>
        <button className="button light" onClick={() => setPlaying(!playing)}>
          <Play size={14} />
          {playing ? "Pause demo" : "Play demo"}
        </button>
      </div>
      <div className="lifecycle-track">
        {stages.map((title, i) => (
          <button
            onClick={() => {
              setStep(i);
              setPlaying(false);
            }}
            key={title}
            className={step === i ? "active" : step > i ? "completed" : ""}
            aria-pressed={step === i}
          >
            <span>{step > i ? <Check size={18} /> : i + 1}</span>
            <b>{title}</b>
          </button>
        ))}
      </div>
      <div className="lifecycle-detail" key={step}>
        <span className="lifecycle-graphic">
          {
            [
              <Code2 key="c" />,
              <Cpu key="p" />,
              <Activity key="a" />,
              <ShieldCheck key="s" />,
              <Wallet key="w" />,
            ][step]
          }
        </span>
        <div>
          <h3>
            {
              [
                "A request becomes a job.",
                "The right GPU gets the call.",
                "Idle time becomes compute.",
                "Trust comes from verification.",
                "Work done. Receipt ready.",
              ][step]
            }
          </h3>
          <p>
            {
              [
                "An app or agent submits a prompt and selects a model.",
                "The scheduler matches the request to a suitable available node.",
                "A community GPU runs the job within its owner’s limits.",
                "The result is checked before the job can be settled.",
                "The proposed Elysium integration settles verified work onchain.",
              ][step]
            }
          </p>
          <small>Illustrative lifecycle · no transactions are submitted</small>
        </div>
        <span className="lifecycle-time mono">0{step + 1} / 05</span>
      </div>
    </div>
  );
}
const gpus = [
  ["RTX 3060", "12 GB", "Gaming", "S"],
  ["RTX 3080", "10 GB", "Gaming", "S"],
  ["RTX 4070 Ti", "12 GB", "Gaming", "M"],
  ["RTX 4080 Super", "16 GB", "Gaming", "M"],
  ["RTX 4090", "24 GB", "Gaming", "L"],
  ["RTX 5090", "32 GB", "Gaming", "XL"],
  ["RTX 6000 Ada", "48 GB", "Workstation", "XL"],
  ["A100", "80 GB", "Datacenter", "XXL"],
  ["H100", "80 GB", "Datacenter", "XXL"],
];
export function GpuList() {
  const [filter, setFilter] = useState("All GPUs");
  return (
    <section className="section" id="gpus">
      <div className="split-heading">
        <div>
          <Label>BUILT FOR YOUR HARDWARE</Label>
          <h2>
            Big rigs. Everyday rigs.
            <br />
            Room for both.
          </h2>
        </div>
        <p>
          From a gaming RTX 3060 to a datacenter H100. Explore the reference
          hardware tiers.
        </p>
      </div>
      <div className="gpu-table-wrap">
        <div className="gpu-table-head">
          <span>
            <Cpu size={17} /> GPU compatibility
          </span>
          <div className="filter">
            <SlidersHorizontal size={14} />
            <select
              aria-label="Filter GPU class"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {["All GPUs", "Gaming", "Workstation", "Datacenter"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <ChevronDown size={13} />
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>GPU</th>
                <th>VRAM</th>
                <th>Class</th>
                <th>Job size</th>
                <th>Architecture</th>
              </tr>
            </thead>
            <tbody>
              {gpus
                .filter((g) => filter === "All GPUs" || g[2] === filter)
                .map(([name, vram, type, size]) => (
                  <tr key={name}>
                    <td>
                      <span className="table-chip">
                        <Cpu size={16} />
                      </span>
                      <b>{name}</b>
                    </td>
                    <td className="mono">{vram}</td>
                    <td>
                      <span className="badge">{type}</span>
                    </td>
                    <td>
                      <span className="size-bars">
                        {Array.from({ length: 5 }, (_, i) => (
                          <i
                            key={i}
                            className={
                              i < ["S", "M", "L", "XL", "XXL"].indexOf(size) + 1
                                ? "filled"
                                : ""
                            }
                          />
                        ))}
                      </span>
                      {size}
                    </td>
                    <td>NVIDIA</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <p className="table-note">
          Reference hardware list · Elysium node software and availability are
          pending integration.
        </p>
      </div>
    </section>
  );
}
const faqs = [
  [
    "What is IDLEX on Elysium?",
    "This is an Elysium edition of the IDLEX experience: a community GPU compute interface for AI apps and agents. The current version is an interactive preview; compute scheduling, token rewards, and payment settlement need a deployed Elysium backend.",
  ],
  [
    "Can I use my PC while the node runs?",
    "The reference node is designed to step aside when another program needs your GPU. You can set an idle schedule, a power cap, and thermal limits. This preview lets you explore those controls without installing software.",
  ],
  [
    "Which GPUs are supported?",
    "The reference supports NVIDIA cards, with job eligibility depending on available VRAM. The compatibility list shows illustrative tiers. AMD support and actual Elysium node compatibility should be confirmed before launch.",
  ],
  [
    "How are rewards calculated?",
    "The reference rewards verified jobs rather than idle hours alone. Actual rewards depend on demand, hardware, uptime, and the deployed reward pool. This Elysium preview does not quote or promise earnings.",
  ],
  [
    "How do agents pay for compute?",
    "The reference uses an x402 flow: submit a job, receive payment requirements, authorize payment, and settle after verification. An Elysium payment token, facilitator, and settlement contracts still need to be configured.",
  ],
  [
    "Is this connected to the live IDLEX network?",
    "No. All displayed activity is illustrative. The preview never calls Robinhood services, submits payments, or claims access to a live Elysium compute network.",
  ],
];
export function FAQ() {
  return (
    <section className="section faq" id="faq">
      <div>
        <Label>A FEW GOOD QUESTIONS</Label>
        <h2>
          Before you
          <br />
          plug in.
        </h2>
        <p>Everything else? Start with the docs.</p>
        <Link className="button light" href="/docs">
          Read the documentation <Code2 size={15} />
        </Link>
      </div>
      <div className="faq-list">
        {faqs.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <span>+</span>
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
export default function Home() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.08 },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <Header />
      <main id="top">
        <section className="hero container">
          <div className="hero-copy">
            <div className="announcement">
              <span>New chapter</span> Compute meets Elysium{" "}
              <span className="elysium-symbol">&#10022;</span>
            </div>
            <h1>
              Your idle GPU,
              <br />
              <span className="gradient-word">earning.</span>
            </h1>
            <p>
              Most GPUs sit dark for most of the day. Put yours to work in a
              compute network for AI apps and agents. Your hardware. Your hours.
              Powered by Elysium.
            </p>
            <div className="hero-actions">
              <Link href="/run-a-node" className="button dark">
                Run a node <Cpu size={16} />
              </Link>
              <Link href="#planner" className="button ghost">
                Count my idle hours <CalendarClock size={16} />
              </Link>
            </div>
            <div className="hero-note">
              <span className="mini-os">&#10022;</span>
              <span>Windows & Linux · NVIDIA GPUs</span>
              <span className="note-dot">·</span>
              <span>Elysium edition preview</span>
            </div>
          </div>
          <GpuArt />
        </section>
        <div className="container">
          <Console />
        </div>
        <div className="ticker">
          <div>
            {[0, 1].map((n) => (
              <div className="ticker-group" key={n} aria-hidden={n === 1}>
                {[
                  "Image generation",
                  "LLM inference",
                  "Agent workloads",
                  "Verified work",
                  "Gaming PCs welcome",
                  "Elysium network",
                ].map((s) => (
                  <span key={s}>
                    <span className="ticker-star">&#10022;</span>
                    {s}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="container">
          <section className="section live-section reveal" id="live">
            <div className="split-heading">
              <div>
                <Label>THE NETWORK, AT A GLANCE</Label>
                <h2>
                  A little idle.
                  <br />A lot of potential.
                </h2>
              </div>
              <div>
                <p>
                  Every job tells a story. Explore a preview of the compute
                  network in motion.
                </p>
                <Link href="/status" className="text-link">
                  Explore network status <Activity size={15} />
                </Link>
              </div>
            </div>
            <div className="network-stats">
              {[
                ["Verified jobs", "12,846", "Results that checked out"],
                ["Nodes online", "128", "Community-powered compute"],
                ["Models available", "5", "Image generation & inference"],
                ["Settlement network", "Elysium", "Built for Hyperliquid"],
              ].map(([title, value, desc]) => (
                <div key={title}>
                  <small>{title}</small>
                  <strong>{value}</strong>
                  <span>{desc}</span>
                </div>
              ))}
            </div>
            <div className="stats-caption">
              <DemoBadge />
              <span>
                Sample activity for interface exploration. Live scheduler not
                connected.
              </span>
            </div>
          </section>
          <div className="section-rule" />
          <div className="reveal">
            <HowItWorks />
          </div>
          <section className="section rig-section reveal">
            <div className="section-heading">
              <Label>YOUR NODE. YOUR RULES.</Label>
              <h2>
                Fits into your life.
                <br />
                <span className="serif">Not the other way around.</span>
              </h2>
              <p>Keep control of the machine you love.</p>
            </div>
            <div className="feature-grid">
              {[
                {
                  icon: CalendarClock,
                  title: "Your hours, your rules",
                  desc: "Nights, work hours, or always on. Put your idle time on your own schedule.",
                  art: "00  01  02  03  04  05  06  07",
                  color: "lime",
                },
                {
                  icon: Gamepad2,
                  title: "Your next game comes first",
                  desc: "When your GPU is needed, compute steps aside. Your machine stays yours.",
                  art: "GAME DETECTED  /  NODE PAUSED",
                  color: "pink",
                },
                {
                  icon: SlidersHorizontal,
                  title: "Keep things comfortable",
                  desc: "A power cap and a temperature ceiling. Useful work, inside your limits.",
                  art: "POWER CAP   =======    80%",
                  color: "blue",
                },
              ].map(({ icon: Icon, title, desc, art, color }) => (
                <article className="feature-card" key={title}>
                  <div className={"feature-art " + color}>
                    <Icon size={38} strokeWidth={1.2} />
                    <span className="mono">{art}</span>
                  </div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </article>
              ))}
            </div>
          </section>
          <section className="section planner-section reveal" id="planner">
            <div className="planner-copy">
              <Label>THE IDLE PLANNER</Label>
              <h2>
                You’re away.
                <br />
                <span className="gradient-word">It’s on the job.</span>
              </h2>
              <p>
                Sleeping. Studying. Out living your life. Mark the hours your PC
                sits unused and see how much time you could put to work.
              </p>
              <div className="planner-callout">
                <Moon size={22} />
                <p>
                  Eight hours a night.
                  <br />
                  <b>56 hours of possibility a week.</b>
                </p>
              </div>
              <small>
                Hours measure availability, not guaranteed jobs or earnings.
              </small>
            </div>
            <div className="paper">
              <Planner />
            </div>
          </section>
          <div className="reveal">
            <Lifecycle />
          </div>
          <section className="section builders reveal" id="build">
            <div>
              <Label>FOR BUILDERS & AGENTS</Label>
              <h2>
                Big ideas.
                <br />
                One small request.
              </h2>
              <p>
                Image generation and text inference behind a simple interface.
                Explore a payment-per-job workflow designed for Elysium.
              </p>
              <div className="hero-actions">
                <Link href="/playground" className="button dark">
                  Try the playground <Code2 size={16} />
                </Link>
                <Link href="/docs" className="button ghost">
                  Read the docs
                </Link>
              </div>
              <div className="builder-points">
                <span>
                  <Check size={15} /> Model-based jobs
                </span>
                <span>
                  <Check size={15} /> Verified results
                </span>
                <span>
                  <Check size={15} /> x402 architecture
                </span>
              </div>
            </div>
            <div className="code-card">
              <div className="code-header">
                <span>
                  <Terminal size={15} /> A little code. A lot of compute.
                </span>
                <CopyButton
                  text={
                    '{ "model": "sdxl", "prompt": "a world worth building", "network": "elysium" }'
                  }
                />
              </div>
              <pre>
                <span className="code-comment">
                  // Your next idea starts here.
                </span>
                {"\n"}
                <span className="code-purple">const</span> job ={" "}
                <span className="code-purple">await</span> compute.submit({"{"}
                {"\n"} model: <span className="code-green">"sdxl"</span>,{"\n"}{" "}
                prompt:{" "}
                <span className="code-green">"a world worth building"</span>,
                {"\n"} network: <span className="code-green">"elysium"</span>
                {"\n"}
                {"})"};{"\n\n"}
                <span className="code-comment">
                  // Illustrative SDK · see integration docs
                </span>
              </pre>
              <div className="code-footer">
                <span>JavaScript · illustrative</span>
                <span>&#10022; Elysium</span>
              </div>
            </div>
          </section>
          <div className="reveal">
            <GpuList />
          </div>
          <section className="token-section reveal" id="token">
            <div className="token-art" aria-hidden="true">
              <div className="token-orbit" />
              <div className="token-coin">&#10022;</div>
              <span className="token-tag">$IDLEX</span>
            </div>
            <div>
              <Label>WORK WITH A PURPOSE</Label>
              <h2>
                Useful compute.
                <br />
                Shared opportunity.
              </h2>
              <p>
                The idea is simple: connect idle hardware with people who need
                it. Verified work earns node rewards. Elysium is the home we’re
                building toward.
              </p>
              <Link href="/tokenomics" className="button dark">
                Explore $IDLEX <Zap size={15} />
              </Link>
              <small className="block-note">
                Token contracts and rewards are not deployed in this preview.
              </small>
            </div>
          </section>
          <div className="reveal">
            <FAQ />
          </div>
          <section className="final-cta">
            <span className="eyebrow">LET YOUR HARDWARE DO A LITTLE MORE</span>
            <h2>
              Idle is just
              <br />
              <span className="serif">the beginning.</span>
            </h2>
            <div className="hero-actions">
              <Link href="/run-a-node" className="button dark">
                Set up your node <Cpu size={16} />
              </Link>
              <Link href="/playground" className="button light">
                Build with IDLEX <Code2 size={16} />
              </Link>
            </div>
            <span className="cta-foot">Your GPU. Your rules. On Elysium.</span>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
