"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Bot,
  Check,
  ChevronDown,
  Code2,
  Cpu,
  ImageIcon,
  Info,
  LoaderCircle,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  Header,
  Footer,
  Label,
  DemoBadge,
  Planner,
  HowItWorks,
  Lifecycle,
  GpuList,
  CopyButton,
} from "./home";
import { network } from "../lib/network";
import { pages } from "../lib/pages";

function Notice() {
  return (
    <div className="page-notice">
      <Info size={18} />
      <span>
        This is an interactive Elysium preview. Node downloads, live compute,
        payments, and token claims are pending backend and contract integration.
      </span>
    </div>
  );
}
function Playground() {
  const [model, setModel] = useState("sdxl");
  const [prompt, setPrompt] = useState(
    "A quiet workstation glowing in a botanical garden, soft morning light",
  );
  const [step, setStep] = useState(-1);
  const [result, setResult] = useState("");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );
  function run() {
    if (!prompt.trim() || timer.current) return;
    setResult("");
    setStep(0);
    let current = 0;
    timer.current = setInterval(() => {
      current++;
      if (current === 5) {
        if (timer.current) clearInterval(timer.current);
        timer.current = null;
        setStep(5);
        setResult(
          model.startsWith("qwen")
            ? "Simulation complete. A real inference service would return the model’s generated text here."
            : "Simulation complete. A real image worker would return an image here.",
        );
      } else setStep(current);
    }, 650);
  }
  return (
    <div className="page-grid">
      <div className="content-card">
        <h2>Your request</h2>
        <DemoBadge />
        <label htmlFor="model" className="form-label">
          Model
        </label>
        <div className="field-select">
          <select
            className="field"
            id="model"
            value={model}
            disabled={step >= 0 && step < 5}
            onChange={(e) => {
              setModel(e.target.value);
              setResult("");
              setStep(-1);
            }}
          >
            <option value="sdxl">SDXL · Image generation</option>
            <option value="sd15">
              Stable Diffusion 1.5 · Image generation
            </option>
            <option value="qwen7b">Qwen2.5 7B · Text inference</option>
            <option value="qwen3b">Qwen2.5 3B · Text inference</option>
          </select>
          <ChevronDown size={16} />
        </div>
        <label htmlFor="prompt" className="form-label">
          Prompt
        </label>
        <textarea
          id="prompt"
          className="field"
          maxLength={2000}
          value={prompt}
          disabled={step >= 0 && step < 5}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your idea…"
        />
        <div className="hero-actions">
          <button
            className="button dark"
            disabled={!prompt.trim() || (step >= 0 && step < 5)}
            onClick={run}
          >
            {step >= 0 && step < 5 ? (
              <LoaderCircle size={16} className="spinner" />
            ) : (
              <Code2 size={16} />
            )}{" "}
            {step >= 0 && step < 5 ? "Running simulation" : "Simulate a job"}
          </button>
        </div>
        <p className="block-note">
          No request leaves your browser. This simulates scheduling and
          verification, not AI generation.
        </p>
      </div>
      <div className="content-card">
        <h2>Job output</h2>
        <div className="result-preview">
          <div>
            {step >= 0 && step < 5 ? (
              <LoaderCircle size={40} className="spinner" />
            ) : step === 5 ? (
              <ShieldCheck size={40} />
            ) : (
              <ImageIcon size={40} />
            )}
            <p>
              {step === 5 ? result : "Your job’s journey starts with a prompt."}
            </p>
          </div>
        </div>
        <div className="result-status" role="status" aria-live="polite">
          {step < 0
            ? "Ready when you are."
            : `${["Submitted", "Matched to a sample node", "Computing (simulated)", "Checking result", "Preparing receipt", "Complete"][step]}\n${model.toUpperCase()} · Elysium preview · No charge`}
        </div>
        {step === 5 && (
          <div className="hero-actions">
            <CopyButton
              text={JSON.stringify(
                {
                  demo: true,
                  model,
                  prompt,
                  status: "verified",
                  network: "elysium",
                  transaction: null,
                },
                null,
                2,
              )}
            />
            <small>Copy demo receipt</small>
          </div>
        )}
      </div>
    </div>
  );
}
function WalletPanel() {
  const [state, setState] = useState("");
  const [busy, setBusy] = useState(false);
  async function connect() {
    setBusy(true);
    try {
      const provider = (
        window as unknown as {
          ethereum?: {
            request: (args: { method: string }) => Promise<unknown>;
          };
        }
      ).ethereum;
      if (!provider) {
        setState(
          "No browser wallet found. Open this page in a browser with MetaMask or Rabby installed.",
        );
        return;
      }
      const accounts = await provider.request({
        method: "eth_requestAccounts",
      });
      if (!Array.isArray(accounts) || typeof accounts[0] !== "string")
        throw new Error("No wallet account returned.");
      setState(
        `Connected: ${accounts[0]}. Live rewards are unavailable until Elysium contracts are configured.`,
      );
    } catch (e) {
      setState(
        e instanceof Error ? e.message : "Wallet connection was declined.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="content-card">
      <h2>Your node wallet</h2>
      <p>
        Connect an injected wallet to view its address. This preview does not
        switch networks, request signatures, or send transactions.
      </p>
      <button className="button dark" onClick={connect} disabled={busy}>
        <Wallet size={16} />
        {busy ? "Connecting…" : "Connect wallet"}
      </button>
      <div className="wallet-state" role="status">
        {state}
      </div>
    </div>
  );
}
function NodeSetup() {
  const [os, setOs] = useState("Windows");
  const command =
    os === "Windows"
      ? "# Elysium node release pending\n# Verified installer URL will appear here."
      : "# Elysium node release pending\n# Verified Linux installer will appear here.";
  return (
    <>
      <div className="page-grid">
        <div className="content-card">
          <h2>A setup that works around you.</h2>
          <p>
            Select your platform to preview the requirements. Elysium binaries
            are not available in this build.
          </p>
          <div className="operating-systems">
            {["Windows", "Linux"].map((s) => (
              <button
                key={s}
                className={os === s ? "active" : ""}
                aria-pressed={os === s}
                onClick={() => setOs(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <ul>
            <li>
              {os === "Windows"
                ? "Windows 10 / 11, 64-bit"
                : "Ubuntu 24.04 or later"}
            </li>
            <li>NVIDIA GPU with suitable VRAM</li>
            <li>Current GPU drivers and a stable connection</li>
            <li>EVM wallet for the future Elysium integration</li>
          </ul>
          <pre>{command}</pre>
          <Link className="button light" href="/docs">
            Read integration notes <Code2 size={15} />
          </Link>
        </div>
        <WalletPanel />
      </div>
      <div style={{ marginTop: 35 }}>
        <Planner />
      </div>
    </>
  );
}
function Status() {
  return (
    <div className="page-grid">
      <div className="content-card">
        <h2>Integration readiness</h2>
        {[
          ["Frontend", "Ready"],
          ["Idle planner", "Available locally"],
          ["Compute scheduler", "Not connected"],
          ["Elysium reward contracts", "Not configured"],
          ["x402 facilitator", "Not configured"],
          ["Payment token", "Not configured"],
        ].map(([label, status]) => (
          <div className="status-row" key={label}>
            <span>{label}</span>
            <span>{status}</span>
          </div>
        ))}
      </div>
      <div className="content-card">
        <h2>Elysium · Hyperliquid</h2>
        <p>
          This edition targets Kinetiq’s Elysium, in the Hyperliquid ecosystem.
          Deployment settings are centralized and must be verified before
          enabling payments.
        </p>
        <a
          href={network.website}
          target="_blank"
          rel="noreferrer"
          className="button dark"
        >
          Visit Elysium <span>&#10022;</span>
        </a>
        <a
          href={network.explorer}
          target="_blank"
          rel="noreferrer"
          className="button light"
          style={{ marginLeft: 8 }}
        >
          Open explorer
        </a>
        <h3>Compute telemetry</h3>
        <p>
          No live job counts, balances, or receipts are available. The home
          console uses clearly labeled sample activity.
        </p>
      </div>
    </div>
  );
}
function Docs() {
  return (
    <div className="docs-layout">
      <aside className="docs-sidebar">
        {[
          ["overview", "Overview"],
          ["requests", "Job requests"],
          ["payments", "x402 payments"],
          ["configuration", "Configuration"],
          ["verification", "Verification"],
        ].map(([id, title]) => (
          <a href={`#${id}`} key={id}>
            {title}
          </a>
        ))}
      </aside>
      <div className="docs-main">
        <section id="overview" className="content-card">
          <h2>Architecture overview</h2>
          <p>
            The Next.js App Router UI is exported statically. Interactive
            components run locally in the browser. The planner persists to
            localStorage; job simulations do not call a backend. An Elysium
            compute deployment requires a scheduler, GPU workers, verification
            service, reward contracts, and payment facilitator.
          </p>
        </section>
        <section id="requests" className="content-card">
          <h2>Job requests</h2>
          <p>
            Proposed request schema. This is an integration contract, not an
            existing public endpoint.
          </p>
          <pre>
            {JSON.stringify(
              {
                model: "sdxl",
                prompt: "A world worth building",
                params: { width: 1024, height: 1024, steps: 25 },
                network: "elysium",
              },
              null,
              2,
            )}
          </pre>
          <p>
            Production clients should use idempotency keys, request deadlines,
            input validation, and a signed job receipt. The playground simulates
            a request entirely in the browser.
          </p>
          <Link href="/playground" className="button dark">
            Open playground
          </Link>
        </section>
        <section id="payments" className="content-card">
          <h2>Pay after verification</h2>
          <p>
            The reference uses x402: a client receives HTTP 402 payment
            requirements, authorizes payment, resubmits the request, and settles
            after verification. Robinhood token addresses and USDG
            authorizations cannot simply be reused on Elysium.
          </p>
          <h3>Required before launch</h3>
          <ul>
            <li>
              Select an Elysium payment token and verify its contract and
              decimals.
            </li>
            <li>Deploy or select a compatible x402 facilitator.</li>
            <li>
              Implement settlement, refunds, expiry, and replay protection.
            </li>
            <li>Keep quoted prices distinct from native HYPE gas fees.</li>
          </ul>
          <a
            className="text-link"
            href="https://www.x402.org/"
            target="_blank"
            rel="noreferrer"
          >
            x402 protocol documentation
          </a>
        </section>
        <section id="configuration" className="content-card">
          <h2>Network configuration</h2>
          <p>
            The chain is Elysium for Hyperliquid, not the similarly named
            Polkadot network. Verify current details with the official Elysium
            application before enabling wallet interactions.
          </p>
          <pre>
            {
              "NEXT_PUBLIC_CHAIN_ID=\nNEXT_PUBLIC_RPC_URL=\nNEXT_PUBLIC_SCHEDULER_URL=\nNEXT_PUBLIC_PAYMENT_TOKEN="
            }
          </pre>
          <p>
            Public environment variables are browser-visible. Keep private keys
            and service credentials on a backend. This preview connects a wallet
            only when requested and never signs or submits transactions.
          </p>
          <a
            href={network.website}
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            Official Elysium application
          </a>
        </section>
        <section id="verification" className="content-card">
          <h2>Check before settlement</h2>
          <p>
            Separate execution from verification. Bind receipts to the job ID,
            input digest, output digest, node identity, chain, and expiry. Spot
            checks, known-answer jobs, dispute windows, and anti-replay
            protections belong in the backend and contracts.
          </p>
        </section>
      </div>
    </div>
  );
}
function TokenContent({ rewards = false }: { rewards?: boolean }) {
  return (
    <div className="page-grid">
      <div className="content-card">
        <h2>{rewards ? "Work is the starting point." : "$IDLEX on Elysium"}</h2>
        <p>
          The reference rewards nodes for verified work. Availability alone does
          not guarantee jobs or income. An Elysium reward deployment needs its
          own token, pool, accounting, and claim contracts.
        </p>
        <h3>Deployment details</h3>
        {[
          ["Token address", "Pending deployment"],
          ["Rewards pool", "Not configured"],
          ["Claim contract", "Not configured"],
          ["Earnings estimate", "Unavailable"],
        ].map(([label, status]) => (
          <div key={label} className="status-row">
            <span>{label}</span>
            <span>{status}</span>
          </div>
        ))}
      </div>
      <div className="content-card">
        <h2>What must be decided</h2>
        <div className="integration-list">
          {[
            "Token supply, allocations, vesting, and governance",
            "Reward formula and auditable job receipts",
            "Job demand, hardware tiers, and node reputation",
            "A sustainable fee model and transparent accounting",
            "A verified Elysium deployment and security review",
          ].map((text) => (
            <div key={text}>
              <Check size={15} />
              <span>{text}</span>
            </div>
          ))}
        </div>
        <h3>About the reference’s holder rewards</h3>
        <p>
          Robinhood-specific USDG and tokenized NVDA mechanics are not carried
          over as Elysium promises. They require separate asset availability,
          contracts, and product decisions.
        </p>
        <Link className="button light" href="/docs">
          Read the architecture notes
        </Link>
      </div>
    </div>
  );
}
function General({ slug }: { slug: string }) {
  if (slug === "build" || slug === "agents")
    return (
      <div className="page-grid">
        <div className="content-card">
          <Bot size={30} />
          <h3>Compute as a tool</h3>
          <p>
            Expose image and text jobs to an agent through a constrained tool
            interface. Keep model selection, spending limits, and payment
            permissions explicit.
          </p>
          <Link href="/playground" className="button dark">
            Try a request
          </Link>
        </div>
        <div className="content-card">
          <ShieldCheck size={30} />
          <h3>Settle useful work</h3>
          <p>
            The proposed integration verifies job results before settlement.
            Elysium payment authorization and x402 support still require a
            compatible backend.
          </p>
          <Link href="/docs#payments" className="button light">
            Explore x402 architecture
          </Link>
        </div>
      </div>
    );
  if (slug === "roadmap" || slug === "changelog")
    return (
      <div className="content-card">
        <h2>
          {slug === "changelog"
            ? "Elysium edition · initial preview"
            : "From interface to network"}
        </h2>
        {[
          "Complete: Next.js frontend, Elysium branding, interactive planner, and simulated job lifecycle",
          "Next: deploy the scheduler and GPU worker infrastructure",
          "Next: configure Elysium RPC, token addresses, and settlement contracts",
          "Next: implement x402 payments, job receipts, and reward claims",
          "Before launch: security review, observability, load testing, and verified node releases",
        ].map((s) => (
          <div key={s} className="status-row">
            <span>{s}</span>
          </div>
        ))}
      </div>
    );
  if (slug === "explorer") return <Status />;
  return <Docs />;
}
export default function Subpage({ slug }: { slug: string }) {
  const page = pages[slug];
  return (
    <>
      <Header />
      <main className="container" id="top">
        <div className="page-hero">
          <Label>{page.label}</Label>
          <h1>{page.title}</h1>
          <p>{page.description}</p>
        </div>
        <div className="page-content">
          <Notice />
          {slug === "idle-planner" ? (
            <Planner />
          ) : slug === "run-a-node" ? (
            <NodeSetup />
          ) : slug === "playground" ? (
            <Playground />
          ) : slug === "status" ? (
            <Status />
          ) : slug === "docs" ? (
            <Docs />
          ) : slug === "how-it-works" ? (
            <>
              <HowItWorks />
              <Lifecycle />
            </>
          ) : slug === "tokenomics" || slug === "rewards" ? (
            <TokenContent rewards={slug === "rewards"} />
          ) : slug === "claim" ? (
            <WalletPanel />
          ) : (
            <General slug={slug} />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
