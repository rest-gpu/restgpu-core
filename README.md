# IDLEX UI fork

Next.js 16 / React 19 / TypeScript fork of the public IDLEX interface at https://www.idlex.network/ . The implementation preserves the original design rather than adapting its product model to a new chain. Only literal Robinhood Chain branding is replaced with Elysium, as requested; further product and Elysium integration changes await guidance.

## Development

```sh
npm install
npm run dev
npm run build
npm run typecheck
npm test
```

`next build` statically exports the 20 captured public routes to `out/`. The build needs no access to the original website. The existing private Sites project is declared in `.openai/hosting.json`.

## Fidelity work

The pages use the reference's exact public HTML component structures, utility stylesheet, spacing, typography, breakpoints, light/dark sections, inline SVGs, tables, copy, rig-control cards, token diagrams, reward panels, roadmap, FAQs, and footer. Named sections are stored in `lib/reference/pages/` and rendered by Next.js server components.

The actual public logo, 17 font files, 14 network output images, original setup video and poster, three original download archives, skill file, and changelog feed are stored locally. `lib/reference/assets.json` records source URLs, local paths, sizes, and SHA-256 hashes. The original source dates, token prices, claims, addresses, and download contents are reference content, not verified Elysium deployment information. Download archives were copied, never executed or rewritten.

The procedural exploded GPU scene and the 14-second / 420-frame Remotion film were recovered from the original public illustration modules. Their original geometry, SVG artwork, shaders, fan motion, pointer behavior, composition, and chapter timing are preserved. Only the illustration dependencies are bundled; the source website's application runtime, router, API clients, wallet flows, and telemetry are not loaded. See `lib/reference-art/README.md` for provenance.

Interactive behavior is wired locally: desktop/mobile navigation, console tabs, idle-hour selection and presets, local schedule persistence, walkthrough transitions, film playback/chapter seeking, API example tabs, FAQ expansion, code copying, image viewing, operating-system selection, playground form modes, wallet address connection, form validation, and integration-pending states.

## Integration boundary

This is a UI fork. Reference network counters and images are a captured snapshot, not live Elysium telemetry. No polling or job submission is sent to the original IDLEX backend. Claims, payments, signatures, rewards, compute scheduling, API key management, batch execution, and rentals still require an Elysium backend and contracts. Wallet connection requests an address only after the visitor clicks; it never signs, switches networks, or transacts.

Original USDG, NVDA, tokenomics, installer commands, node software, and contractual copy are retained for design fidelity pending the user's updates. They must be reviewed before a production Elysium launch. Centralized future network configuration remains in `lib/network.ts`.

## Source map

- `components/faithful-site.tsx`: server-rendered page assembly from sanitized section snapshots.
- `components/reference-interactions.tsx`: browser-local control wiring and React portals.
- `components/reference-art.tsx`: original hero and film wrappers.
- `lib/reference-ui.mjs`: DOM controls, tested independently of a real browser.
- `lib/reference/`: page snapshots, route metadata, shared header/footer, and asset provenance.
- `lib/reference-art/`: isolated original illustration dependencies.
- `app/reference.css`: exact captured reference stylesheet with local font URLs.
- `app/fidelity.css`: interaction-only additions and visibility fixes.
- `public/reference-assets/`: original local media.
- `scripts/`: optional capture/extraction tools. They are not part of the build and should not be run automatically over future custom changes.

Captures were taken on November 29, 2026. Scripts strip original application scripts, embedded frames, event-handler attributes, and JavaScript URLs before source snapshots are used.

## Validation and limits

Production compilation and TypeScript checks pass. Automated tests cover schedule calculations and persisted-data validation, actual original planner counter updates, console nested-transition visibility, accessible FAQ expansion, page sanitation, route coverage, and inline artwork retention.

Chrome inspection confirmed desktop page rendering, the original GPU animation, console tab switching, and initial film rendering. Computer Use stopped before completing playback/mobile checks because its safety layer could not identify the current browser URL reliably. Full pixel-diff comparison and end-to-end coverage of every control are not claimed.

The previous preview is retained in Git history. Roll back by rebuilding and deploying the previous saved source version; no database migrations are involved.

## Coverage audit and repairs

A fresh comparison of all 20 original routes found and repaired missing document-shell pages (Roadmap, Docs, Whitepaper), hidden home roadmap phases, missing setup video/poster, missing compact GPU artwork and animated shader backdrops, collapsed walkthrough descriptions, missing mobile document contents navigation, a broken MCP anchor, and unsynchronized planner time ranges. The document-shell extractor now fails on empty page content rather than silently producing an empty route. Roadmap content is visible before JavaScript and only gains animation when supported.

`lib/reference/coverage.json` records the independent original heading inventory. Regression tests compare all route headings, require nonempty pages, verify document shells and navigation, and protect roadmap visibility and media mounts. `node scripts/audit-export.mjs` checks exported links, fragment targets, video/poster sources, and local asset hashes. Native browser visual checking during this audit was limited by window-geometry and foreground-process errors.
The same audit also restored missing reference node reputation badges, jobs/check counts, VRAM labels, sealed-epoch receipt/root details, builder scheduler cards, and the local six-hour UTC epoch clock. These remain reference snapshots; they do not represent a live Elysium deployment.
