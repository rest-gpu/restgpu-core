# REST GPU

REST GPU is a GPU supply platform for people and AI agents, built for the Elysium ecosystem. It connects spare GPU capacity with AI workloads and rewards verified compute with $REST.

**GPU supply network. Run a node. Serve AI jobs. Get paid for verified work.**

This repository contains the REST GPU web application: its public website, node onboarding, compute interfaces, documentation, and local media assets.

- Website: https://restgpu.xyz
- X: https://x.com/restgpux
- Token: $REST
- Token status: live; contract: `0x724256CD933C47231DfdC302B7eE0962b774227c`. The CA copy button uses `lib/token-metadata.ts`. Compute, payment and reward integrations remain separate.

## Platform experience

- GPU owners: node setup, Windows/Linux instructions, availability planning, rewards, and node status.
- Builders: API examples, compute credits, playground, batch interfaces, and model discovery.
- AI agents: agent toolkit, spend controls, and x402 payment-flow examples.
- Network: market, GPU rentals, explorer, verification, status, tokenomics, roadmap, and documentation.

The interface includes responsive navigation, accessible tabs and accordions, persistent availability schedules, animated GPU illustrations, and a job-lifecycle animation. REST branding and a shared light-blue Elysium palette are applied across the application.

## Development

The application uses Next.js 16, React 19, and TypeScript. Use Node.js 22 LTS and npm.

```sh
npm ci
npm run dev
```

The development server listens at `http://127.0.0.1:3000`.

```sh
npm run typecheck
npm test
npm run build
npm run check:export
```

The production build statically exports the 20 application routes to `out/`. Run `check:export` after building; it checks local resources, links, anchors, branding, palette values, and asset hashes.

## Configuration

Copy `.env.example` to `.env.local` to configure the intended network integration:

```dotenv
NEXT_PUBLIC_CHAIN_ID=
NEXT_PUBLIC_RPC_URL=
NEXT_PUBLIC_SCHEDULER_URL=
NEXT_PUBLIC_PAYMENT_TOKEN=
```

`lib/network.ts` defines the network configuration surface. `lib/token-metadata.ts` contains the REST name, ticker, website, social links, token image, and project-configured contract address.

`NEXT_PUBLIC_*` values are exposed to the browser. Never put private keys, signing secrets, or private API credentials in them.

These settings alone do not enable backend operations. Live services, contract calls, payment authorization, and settlement must be implemented and tested separately. Confirm the chain ID, payment-token contract, token decimals, and facilitator support before enabling x402 payments; the REST token address is not automatically the payment asset.

## Current implementation

Browser-local interactions are implemented, including navigation, planners, setup switches, API example tabs, code copying, image viewing, and animation controls. Wallet connection can request the user's public address after an explicit click; the current application does not sign messages or submit transactions.

Network statistics, example jobs, prices, and some product content currently use stored demonstration data. They are not evidence of live REST compute execution or deployed Elysium contracts. Job submission, scheduling, claims, rewards, payment settlement, API-key management, and rentals still require their production integrations.

USDC is the intended payment token; its settlement integration remains pending. Proposed economics, NVDA references, and launch history in stored documentation still require product review. The job animation uses illustrative USD prices and does not select a settlement token.

## Media and downloads

- `public/brand/rest-token.png`: REST token image and site icon.
- `public/brand/elysium-mark.svg`: Elysium network mark.
- `public/videos/restgpu-how-to-work.mp4`: supplied REST installation walkthrough.
- `public/downloads/rest-node-windows.zip`: Windows client download, with `rest-node/` as its extracted root directory.

The Windows archive was repackaged with the REST folder name; its client file contents were preserved. Packaging does not establish production compatibility with REST services. The Linux setup view currently identifies its installer as unavailable.

## Project structure

- `app/`: Next.js routes, metadata, base styles, and interaction styles.
- `components/faithful-site.tsx`: server-rendered page assembly.
- `components/reference-interactions.tsx`: browser interactions and React portals.
- `components/reference-art.tsx`: animated GPU and job-film integration.
- `lib/token-metadata.ts`: centralized REST identity.
- `lib/branding.ts`: application content and branding transformations.
- `lib/elysium-palette.mjs`: shared color mapping for styles, inline artwork, and animation assets.
- `lib/node-setup.mjs`: synchronized Windows/Linux setup views.
- `lib/reference-ui.mjs`: interactive DOM controllers.
- `lib/reference/`: stored page sections, route definitions, and asset inventory.
- `lib/reference-art/`: illustration and animation modules, with asset provenance and licensing notes.
- `public/`: locally served media and downloads.
- `tests/`: planner, navigation-content, setup-switch, API-tab, and page-coverage tests.
- `scripts/`: export audits and optional content-import utilities.

Historical import utilities are maintenance tools, not part of the build. Review their output before running them over customized REST content.

## Deployment

`.openai/hosting.json` identifies the existing hosting project and declares `out/` as its static output directory. Deploy the build output with its matching source version and keep the current access policy unless intentionally changing it.

The application can also be hosted by a static hosting service that supports the exported route directories and local assets. A static deployment serves the frontend; it does not provide the compute scheduler or payment backend.

## Asset provenance

Asset sources, sizes, and SHA-256 hashes are recorded in `lib/reference/assets.json`. Illustration provenance and upstream licensing information are documented in `lib/reference-art/README.md`. Preserve applicable license and attribution notices when changing or redistributing these assets.
