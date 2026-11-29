# Original reference artwork

These files contain only the original public IDLEX illustrations and the dependencies needed to render them, captured from https://www.idlex.network/ on 2026-11-29. They are isolated from the original Next.js application runtime, API clients, wallets, payment flows, router, and telemetry.

`hero.mjs` contains the procedural exploded GPU scene, original Three.js renderer, wide-line helpers, geometry, shaders, fan rotation, trace packets, pointer response, and intersection/visibility lifecycle. `film.mjs` contains the original Remotion Player and 14-second job composition, including its SVG scene artwork. Literal Robinhood Chain branding in the job film is changed to Elysium; the visuals and original USDG/NVDA narrative are preserved pending the user's subsequent product updates.

`adapter.mjs` connects these isolated module factories to the current project's React, React JSX runtime, and ReactDOM dependencies. It does not load the original site JavaScript runtime, perform eval, load code from the source website, or expose a generic dynamic module loader.

Original public sources:

- `/_next/static/immutable/chunks/1-xhbvy6yls9p.js`
- `/_next/static/immutable/chunks/0ja-bjvzwaeoy.js`
- `/_next/static/immutable/chunks/1aq9yztyewlkn.js`
- `/_next/static/immutable/chunks/1j12rgfg61yq6.js`
- `/_next/static/immutable/chunks/1--ixxk98lou3.js`
- Shared scene constants and vector geometry from `05giu2t959pao.js` and `348zeu2u6cm_4.js`.

The React interface lives in `components/reference-art.tsx`. The film has 420 frames at 30fps and chapter starts at frames 0, 72, 144, 228, and 294. Its original player license acknowledgement remains intact. Three.js and Remotion retain their respective upstream licensing terms.
The compact walkthrough GPU in `mini-gpu.mjs` and the animated light/dark backgrounds in `backdrop.mjs` were also recovered from the original `05giu2t959pao.js` illustration factories. The two original setup-video assets are recorded with SHA-256 hashes in `restored-media-assets.json` and the central asset ledger.

REST theme adaptation: illustration signal colors, fallback gradients, and green-tinted neutral surfaces use the shared Elysium light-blue palette in `lib/elysium-palette.mjs`. Geometry, animation timing, interactions, and third-party vendor colors are preserved.

Film refresh: the vector mark uses the REST three-capsule-and-dot arrangement. Scenes use disjoint time ranges with six-frame fade-through transitions; the paused opening and chapter jumps land inside a readable scene. Payment labels show USD reference prices, without selecting a settlement token.

The node setup page now uses the user-supplied `/videos/restr-install-video.mp4` (55.018 seconds). The original video was removed by the user. Its old poster is no longer attached to the player; metadata preloading enables a preview from the replacement footage.
