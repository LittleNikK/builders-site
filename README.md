# MST Startup Builder — Seven Oceans

A single-screen, full-viewport Next.js 16 (App Router, React 19, TypeScript strict, Tailwind CSS v4) + Three.js (`0.184.0`) experience guiding founders through 7 build phases ("oceans") across a persistent 3D Earth globe and per-ocean 3D sea scenes.

## Prerequisites

- **Node.js**: `24.15.0` (pinned in `.nvmrc`)
- **npm**: `11.x`

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server (`--webpack`) |
| `npm run build` | Build production bundle (`--webpack`) |
| `npm run start` | Serve production build |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run lint` | Run ESLint (`eslint-config-next` + strict TS rules) |
| `npm run test` | Run Vitest unit & component tests |
| `npm run test:e2e` | Run Playwright E2E & parity tests |
| `npm run format` | Format code with Prettier + `prettier-plugin-tailwindcss` |

## Project Structure

```text
src/
  app/                  # Next.js App Router (layout, page, error, globals.css)
  components/
    app/                # SevenOceansApp composition root ('use client')
    chrome/             # AppHeader, BracketButton, Veil, TransitionCaption
    hero/               # HeroView
    world/              # WorldView, PhaseCard, PhaseDock
    sea/                # SeaView, SeaIntro, MilestoneConsole, MilestoneRow, ProofForm, ScanBar, ConsoleFooter
    stage/              # OceanStage, Buoys, MarkerLayer
    overlays/           # UnlockModal, ActivityDrawer
    ui/                 # GrainOverlay, Icons
  features/journey/
    types.ts            # Domain & view-model types
    oceans.data.ts      # 7 oceans + 25 milestones (ported verbatim)
    selectors.ts        # Pure derived-state & view-model selectors
    reducer.ts          # Progress state reducer
    storage.ts          # Versioned localStorage persistence ('mst7.v1')
    service.ts          # VerificationService interface + simulated implementation
    presets.ts          # Demo-only preset builder
    demoIdentity.ts     # Demo identity, wallet display, and simulation toggle
    JourneyProvider.tsx # React context provider
    useJourneyController.ts # Async transition & verification orchestration
    useEngine.ts        # Dynamic Three.js engine lifecycle hook
  lib/
    engine/             # Typed Three.js engine (index.ts, shaders.ts, landmarks.ts, types.ts)
    hooks/              # useViewport, useEscapeKey, useArrowKeys
    devConfig.ts        # Demo-mode URL query parser
    format.ts           # Date/tx formatting & URL proof regex
    cssVars.ts          # Typed CSS custom property helper
    cn.ts               # Classname join helper
public/
  textures/earth/       # 4 Earth textures
  brand/                # mst-logo.png (unwired legacy asset)
tests/                  # Vitest unit & component tests
e2e/                    # Playwright behavioral & parity tests
```

## Environment Variables

- `NEXT_PUBLIC_DEMO_MODE`: Set to `"true"` to enable demo URL parameters:
  - `?preset=New%20explorer` | `Genesis%20%E2%80%94%20one%20to%20go` | `Mid-voyage` | `All%20charted` | `Saved%20progress`
  - `?speed=0.5..2` (transition speed multiplier)
  - `?autoApprove=1` (auto-approves `review` tasks after 3,500 ms)

By default in production (`NEXT_PUBLIC_DEMO_MODE` unset), presets and `autoApprove` are disabled, `speed` is `1`, and progress loads from `localStorage` (`mst7.v1`).

## Swapping the Verification Service for a Real Backend

All task verification flows depend on the `VerificationService` interface in `src/features/journey/service.ts`:

1. Implement `VerificationService` (`verifyOnChain`, `validateAndPrepareProof`, `generateTxHash`) backed by your RPC indexer / REST API.
2. Pass your implementation into `<JourneyProvider verificationService={myService}>` in `src/components/app/SevenOceansApp.tsx`.
3. Set `SHOW_SIMULATION_CONTROLS = false` in `src/features/journey/demoIdentity.ts` to hide the `"Simulate guide approval"` button once guide webhooks are live.

## Known Limitations

- **Simulated verification**: On-chain verification (`1700 ms` timer + random 64-hex hash) and guide approval are simulated client-side.
- **Hardcoded demo identity**: `Ada Okafor · Tidewater Labs` and `0x71c4…a93e` are static constants in `src/features/journey/demoIdentity.ts`.
- **Webpack build flag**: `dev` and `build` use `--webpack` due to a Windows `@tailwindcss/turbopack` child-process issue in Next.js 16.4.6.
