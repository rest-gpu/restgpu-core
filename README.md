# IDLEX on Elysium

Next.js 16 / React 19 / TypeScript implementation of the IDLEX web experience, adapted for Elysium in the Hyperliquid ecosystem.

## Run

```sh
npm install
npm run dev
```

Production: `npm run build`. Next.js exports all routes to `out/`. Serve that directory using any static host with directory-index support. `npm run typecheck` checks TypeScript; `npm test` covers planner behavior and persisted data validation.

## Reference analysis

Reviewed https://www.idlex.network/ on November 29, 2026 using public rendered HTML and embedded CSS. The reference uses Geist and Instrument Serif, an off-white/white surface system, lime/blue/pink accents, a floating navigation bar, rounded layered console cards, and transitions between product demonstrations.

The information architecture moves through GPU ownership, an interactive network console, live network activity, installation steps, hardware controls, an idle planner, job lifecycle, builder APIs, agents, GPU compatibility, token rewards, and FAQs. Supporting routes cover setup, documentation, rewards, status, and the explorer.

Implemented: floating dropdown navigation and mobile menu; animated GPU illustration with rotating fans and floating status chips; four console tabs; saved 24-hour planner and presets; four-step terminal demonstration; replayable/pauseable five-stage job lifecycle; hardware-class filtering; FAQ disclosures; code/receipt copying; simulated model playground; optional injected-wallet address connection; and 16 supporting routes.

The implementation reproduces the reference's visual language and major interaction patterns. It is a new frontend implementation, not a source-code fork or a claim of pixel equivalence. Browser automation was unavailable during implementation, so desktop/mobile visual comparison and end-to-end interaction checks remain unverified. GPU artwork is recreated in CSS. Fonts are self-hosted copies of the reference's public Geist and Instrument Serif assets (SIL Open Font License).

## Elysium integration boundary

The user selected Elysium for Hyperliquid, not Elysium on Polkadot. Official application: https://elysium.kinetiq.xyz . Network settings live in `lib/network.ts` and `.env.example`. Chain ID, RPC URL, scheduler, and payment token are deliberately unset until confirmed for the actual deployment. Build-time public configuration requires rebuilding the static export.

All network counters, console activity, prices, and receipts are illustrative and labeled. No Robinhood service is called. The playground runs a local lifecycle simulation; it does not generate AI output. The setup page does not link to unverified installers. Wallet connection only requests an account address at the visitor's explicit action; it does not request signatures, switch networks, or submit transactions.

A production compute network still requires:

- A deployed scheduler, GPU workers, verification service, and telemetry.
- A confirmed Elysium chain configuration, payment asset, and x402 facilitator.
- Audited reward/settlement contracts, signed receipts, idempotency, anti-replay protection, and claims.
- Verified node distributions, release checksums, rate limits, monitoring, and operational deployment.
- Actual tokenomics, supply, allocations, vesting, and governance decisions.

Robinhood's USDG and tokenized NVDA holder-vault promises are intentionally not presented as supported Elysium features.

## Source map

- `app/`: metadata, global CSS, landing route, and exported supporting routes.
- `components/home.tsx`: landing-page sections and shared interactive components.
- `components/subpage.tsx`: setup, docs, status, playground, and token/reward views.
- `lib/pages.ts`: server-safe route metadata.
- `lib/planner.mjs`: pure schedule logic, validated before localStorage hydration.
- `lib/network.ts`: centralized Elysium configuration.
- `tests/planner.test.mjs`: availability, normalization, and immutability tests.

The private Sites deployment is declared in `.openai/hosting.json`. Rebuild and deploy a previous source version to roll back. No persistent backend migrations are involved.
