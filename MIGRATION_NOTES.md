# Migration Notes — MST Startup Builder (Seven Oceans)

## Table of Contents

1. [File Inventory & Verdicts](#1-file-inventory--verdicts)
2. [Duplicate & Unused Files Verification](#2-duplicate--unused-files-verification)
3. [CSS Class Inventory (Live vs. Dead)](#3-css-class-inventory-live-vs-dead)
4. [Duplicated CSS Selectors & Cascade Resolution](#4-duplicated-css-selectors--cascade-resolution)
5. [Encoding & Character Issues](#5-encoding--character-issues)
6. [Ambiguities & Architectural Decisions](#6-ambiguities--architectural-decisions)
7. [Unverified Items](#7-unverified-items)

---

## 1. File Inventory & Verdicts

> **Workspace note:** The legacy prototype files currently reside directly in the workspace root (`d:\Prototype direction and specs\`) rather than inside a `legacy/` subdirectory. During Phase 1 scaffolding, we will keep/organize the legacy reference cleanly (or scaffold the Next.js app in the root while preserving `legacy/` for side-by-side parity testing — see Section 6).

| Legacy Path | Size / Lines | Verdict | Notes |
| --- | --- | --- | --- |
| `index.html` | 68,016 B / 1,177 lines | **SOURCE OF TRUTH — port fully** | Lines 1–465: `<x-dc>` template markup. Lines 467–1175: `Component extends DCLogic` + `ScanBar`. |
| `Seven Oceans.dc.html` | 68,016 B / 1,177 lines | **Ignore (duplicate)** | Byte-identical to `index.html` (verified via `fc.exe /b`). |
| `styles.css` | 48,378 B / 2,236 lines | **Port live cascaded rules** | Contains 84 live classes, 55 dead classes, and 27 duplicated selectors. |
| `ocean-world.js` | 45,506 B / 533 lines | **Port fully as typed module** | `three@0.184.0` engine (`createWorld(container, cfg)`) + GLSL shaders. |
| `assets/earth_day_4096.jpg` | 473,093 B | **Port → `public/textures/earth/`** | Earth day texture. |
| `assets/earth_night_4096.jpg` | 267,061 B | **Port → `public/textures/earth/`** | Earth night lights texture. |
| `assets/earth_specular_2048.jpg` | 223,421 B | **Port → `public/textures/earth/`** | Ocean/land mask texture. |
| `assets/earth_bump_roughness_clouds_4096.jpg` | 1,508,389 B | **Port → `public/textures/earth/`** | Bump, roughness, and clouds texture. |
| `assets/mst-logo.png` | 65,749 B | **Copy → `public/brand/mst-logo.png`** | Not referenced by any file; header uses inline SVG. Do not wire into UI. |
| `support.js` | 69,150 B | **DO NOT PORT** | `<x-dc>` template runtime (`sc-if`, `sc-for`, `{{ }}`). Replaced by React 19. |
| `server.js` | 3,359 B / 107 lines | **DO NOT PORT** | Static HTTP server for legacy preview. Replaced by Next.js. |
| `scroll-controller.js` | 10,601 B / 313 lines | **DO NOT PORT (unused)** | Standalone scroll utility; not imported or referenced anywhere in the app. |
| `uploads/brand-1795684943309-3onp.png` | 65,749 B | **DO NOT PORT** | Byte-identical duplicate of `assets/mst-logo.png` (verified via `fc.exe /b`). |
| `uploads/pasted-1795686585699-0.png` | 102,688 B | **DO NOT PORT** | Unreferenced image. |
| `shots/*.jpg` (23 files) | — | **DO NOT PORT** | Older design iterations (red/square theme); not representative of final UI. |
| `.thumbnail` | 24,704 B | **DO NOT PORT** | Design-tool thumbnail artifact. |

---

## 2. Duplicate & Unused Files Verification

- `fc.exe /b "index.html" "Seven Oceans.dc.html"` → `FC: no differences encountered` (byte-identical).
- `fc.exe /b "assets\mst-logo.png" "uploads\brand-1795684943309-3onp.png"` → `FC: no differences encountered` (byte-identical).
- `scroll-controller.js`: zero references in `index.html`, `styles.css`, `ocean-world.js`, or `server.js`.
- `assets/mst-logo.png`: zero references in `index.html`, `styles.css`, `ocean-world.js`, or `server.js`.

---

## 3. CSS Class Inventory (Live vs. Dead)

Derived programmatically by matching all `class="..."` tokens in `index.html` markup (lines 1–465) plus the 4 dynamic state classes (`is-selected`, `is-open`, `is-error`, `is-loaded`) against all class selectors defined in `styles.css`:

- **Total defined classes in `styles.css`:** 139
- **Live classes (84):**
  `badge-tile`, `body-lg`, `body-sm`, `btn-hero-rect`, `btn-hero-rect-muted`, `buoy-btn`, `buoy-node`, `caption`, `draw-check`, `drawer-backdrop`, `flex-between`, `flex-col`, `glass-drawer`, `glass-icon-btn`, `glass-modal`, `grain-overlay`, `headline-display`, `headline-lg`, `headline-sm`, `hero-actions`, `hero-brand`, `hero-brand-sub`, `hero-brand-text`, `hero-brand-title`, `hero-cta-bracket`, `hero-cta-bracket-inner`, `hero-header`, `hero-header-right`, `hero-headline`, `hero-nav`, `hero-nav-link`, `hero-stage`, `is-error`, `is-loaded`, `is-open`, `is-selected`, `label-md`, `label-sm`, `marker-btn`, `marker-dot`, `marker-label-wrap`, `marker-layer`, `marker-line`, `marker-node`, `modal-backdrop`, `scan-track`, `sea-console-foot`, `sea-console-head`, `sea-console-scroll`, `sea-foot-nav`, `sea-glass-btn`, `sea-glass-console`, `sea-glass-input`, `sea-location-dot`, `sea-location-pill`, `sea-lock-bar`, `sea-lock-btn`, `sea-milestone-body`, `sea-milestone-num`, `sea-milestone-row`, `sea-milestone-trigger`, `sea-receipt-inline`, `sea-status-box`, `sea-status-box-pending`, `sea-status-dot`, `sea-status-inline`, `skeleton-orb`, `stage-canvas-host`, `stage-fallback`, `stage-skeleton`, `text-pretty`, `world-dock-item`, `world-header`, `world-header-actions`, `world-phase-card`, `world-phase-coords`, `world-phase-cta`, `world-phase-desc`, `world-phase-dock`, `world-phase-head`, `world-phase-lock`, `world-phase-num`, `world-phase-sub`, `world-phase-title`.

- **Dead classes (55 — skipped in migration):**
  `account-wrap`, `avatar-pill`, `body-md`, `brand-lockup`, `brand-logo`, `brand-logo-wrap`, `brand-name`, `brand-sub`, `btn-hero-cta`, `btn-pill`, `btn-pill-icon`, `btn-pill-primary`, `btn-pill-secondary`, `btn-pill-sm`, `detail-card`, `detail-section`, `dropdown-head`, `dropdown-item`, `dropdown-item-danger`, `dropdown-menu`, `explorer-hint`, `header-actions`, `header-spacer`, `headline-md`, `label-lg`, `milestone-body`, `milestone-num`, `milestone-row`, `milestone-trigger`, `modal-content`, `nav-link`, `nav-link-active`, `nav-links`, `pep-card`, `pep-chip`, `pep-drawer`, `pep-header`, `pep-input`, `phase-dot`, `phase-list`, `phase-row`, `progress-seg`, `progress-seg-fill`, `progress-track-7`, `sea-route-bar`, `sea-route-item`, `sea-status-box-done`, `sea-status-pill`, `sidebar-card`, `sidebar-header`, `sidebar-progress`, `status-box`, `status-box-done`, `status-box-pending`, `text-muted`.

---

## 4. Duplicated CSS Selectors & Cascade Resolution

27 selectors appear more than once in `styles.css`. Final cascaded winners (last matching rule wins):

| Selector | Occurrences (Lines) | Key Cascaded Outcome |
| --- | --- | --- |
| `button` | 2 (82, 87) | `font: inherit; color: inherit; background: none; border: 0; cursor: pointer;` |
| `.grain-overlay` | 2 (970, 1090) | `opacity: 0.14` (overrides `0.22`) |
| `.hero-cta-bracket` | 2 (1025, 1182) | `position: relative; display: inline-flex; align-items: center;` |
| `.hero-cta-bracket-inner` | 2 (1052, 1211) | `position: relative; display: inline-flex;` |
| `.hero-cta-bracket::before` / `::after` | 5 (1031, 1041/1047, 1189, 1199/1205, 1930–1931) | **`display: none;`** (line 1934 hides the corner brackets in final UI) |
| `.hero-cta-bracket-inner::before` / `::after` | 5 (1057, 1067/1073, 1217, 1227/1233, 1932–1933) | **`display: none;`** (line 1934 hides the corner brackets in final UI) |
| `.btn-hero-rect` | 2 (1239, 1937) | **`border-radius: 9999px; padding: 0 26px; height: 40px; border: 1px solid rgba(255,255,255,0.85);`** (pill button, not rectangular) |
| `.hero-header` | 2 (1102, 1894) | Adds `animation: headerFadeIn 340ms var(--ease-out); transition: opacity 240ms ease;` |
| `.world-header` | 2 (1334, 1894) | Adds `animation: headerFadeIn 340ms var(--ease-out); transition: opacity 240ms ease;` |
| `.hero-stage` | 2 (1265, 1899) | Adds `animation: heroFadeUp 440ms var(--ease-out); transition: opacity 240ms ease, transform 240ms ease;` |
| `.hero-headline` | 2 (1280, 2139) | `font-family: 'Syne', var(--font-sans); font-weight: 700; font-size: clamp(30px, 3.8vw, 52px); letter-spacing: -0.02em; line-height: 1.08;` |
| `.world-phase-card` | 3 (1365, 1780, 1904) | Glass gradient + `backdrop-filter: blur(22px) saturate(165%)` + `border: 1px solid rgba(255,255,255,0.18)` + `box-shadow` + `animation: cardGlassIn 440ms var(--ease-out)` (+ `::before` `borderBeamSpin`) |
| `.world-phase-dock` | 3 (1476, 1791, 1908) | Glass gradient + `overflow: visible` (desktop; `overflow-x: auto` on `max-width: 759px`) + `animation: dockGlassIn 460ms var(--ease-out) 50ms backwards` (+ `::before` `borderBeamSpin`) |
| `.sea-glass-console` | 5 (1556, 1780, 1945, 2035, 2171) | Final background `linear-gradient(160deg, rgba(12,17,26,0.64) 0%, rgba(8,12,18,0.76) 100%)`, `backdrop-filter: blur(28px) saturate(145%)`, `border: 1px solid rgba(255,255,255,0.18)`, `box-shadow` from 2040 (+ `::before` `borderBeamSpin`) |
| `.sea-console-head` | 4 (1570, 1952, 2046, 2178) | `padding: 20px 22px 16px; gap: 8px; background: transparent; border-bottom: 1px solid rgba(255,255,255,0.10);` |
| `.sea-console-scroll` | 2 (1978, 2057) | `scrollbar-width: none;` |
| `.sea-console-scroll::-webkit-scrollbar` | 2 (1989, 2061) | `display: none;` |
| `.sea-milestone-row` | 2 (1581, 2065) | `border-bottom: 1px solid rgba(255,255,255,0.08);` (last-child `border-bottom: none`) |
| `.sea-milestone-row.is-open` | 2 (1586, 2073) | `background: rgba(255,255,255,0.04);` |
| `.sea-milestone-trigger` | 3 (1590, 1957, 2077) | `grid-template-columns: 24px 1fr auto; padding: 12px 22px; gap: 12px;` |
| `.sea-milestone-num` | 2 (1606, 2092) | `width: 24px; height: 24px; font-size: 10.5px; border-width: 1px;` |
| `.sea-milestone-body` | 3 (1620, 1962, 2099) | `padding: 2px 22px 16px 58px; gap: 10px;` (mobile `max-width: 759px`: `2px 16px 16px 56px` — note: 1760 is before 2099, so in `@media (max-width: 759px)` we must verify specificity/order! See Section 6) |
| `.sea-console-foot` | 4 (1700, 1998, 2132, 2212) | `padding: 0; background: transparent; border-top: 1px solid rgba(255,255,255,0.10);` |
| `.sea-foot-nav` | 2 (2147, 2218) | `padding: 14px 22px; border-radius: 0; background: rgba(255,255,255,0.03); border: none;` |
| `.sea-foot-nav:hover` | 2 (2161, 2232) | `background: rgba(255,255,255,0.08); border-color: transparent; transform: none;` |

---

## 5. Encoding & Character Issues

- `styles.css` starts with a UTF-8 BOM (`EF BB BF`). Stripped when porting to `globals.css`.
- `styles.css` line 2 contains mojibake (`Seven Oceans â€” Peppermint Studio Design System`). Fixed to `—` (and comments are not ported verbatim if dead).
- `index.html` is UTF-8 without BOM and uses clean Unicode characters (`·`, `—`, `…`, `→`, `←`, `°`, `'`): preserved verbatim.

---

## 6. Ambiguities & Architectural Decisions

1. **Legacy directory location:** Legacy files are currently in the workspace root (`d:\Prototype direction and specs\`). In Phase 1, we will move the legacy files into `legacy/` (so `cd legacy && node server.js` works as documented for parity testing) and scaffold the Next.js project at the workspace root.
2. **`.sea-milestone-body` mobile media query vs. later rule:** In `styles.css`, `@media (max-width: 759px) { .sea-milestone-body { padding: 2px 16px 16px 56px; } }` is at line 1759, *before* the later un-nested `.sea-milestone-body { padding: 2px 22px 16px 58px; }` at line 2099! Because both have the same specificity `(0, 1, 0)`, line 2099 actually wins even on mobile in the legacy CSS. We will verify `getComputedStyle` at 390×844 against legacy in Phase 4/6 and match legacy's exact computed value.
3. **Unused `renderVals()` properties:** `renderVals()` computes `voyage`, `navDots`, `navChipLabel`, `seaLockMsg`, `rc.ctaClass`, `rc.milestones`, `rc.listTitle`, `rc.pctLabel`, `rc.band`, `rc.kicker`, `rc.prev`, `rc.next` from earlier UI iterations, which are not rendered in the `index.html` template. We will omit unused UI view-model fields from components while keeping `markers` as an empty array for engine parity (`MarkerLayer`).
4. **Corner brackets in `BracketButton`:** Even though `.hero-cta-bracket` and `.hero-cta-bracket-inner` are in the DOM, lines 1930–1935 of `styles.css` set `display: none` on all four pseudo-elements, and line 1938 sets `border-radius: 9999px` on `.btn-hero-rect`. We will preserve the DOM structure and the final cascaded styling (`display: none` on the brackets, pill shape on `.btn-hero-rect`) for 100% visual and computed-style parity.

---

## 7. Legacy → New File Mapping

| Legacy File | New Location(s) | Status |
| --- | --- | --- |
| `index.html` (markup) | `src/components/**` | Ported to React 19 components |
| `index.html` (`Component.OCEANS`) | `src/features/journey/oceans.data.ts` | Generated verbatim + unit-tested |
| `index.html` (`Component` logic) | `src/features/journey/{selectors,reducer,storage,service,presets,useJourneyController}.ts` | Ported & separated by concern |
| `index.html` (`ScanBar`) | `src/components/sea/ScanBar.tsx` | Ported with Web Animations API |
| `styles.css` | `src/app/globals.css` + Tailwind utilities | Live 84 classes ported (55 dead classes dropped) |
| `ocean-world.js` | `src/lib/engine/{index,shaders,landmarks,types}.ts` + `src/features/journey/useEngine.ts` | Ported to strict TypeScript + dynamic import |
| `assets/earth_*.jpg` | `public/textures/earth/earth_*.jpg` | Copied |
| `assets/mst-logo.png` | `public/brand/mst-logo.png` | Copied (not wired, matches legacy) |
| `Seven Oceans.dc.html` | — | Ignored (byte-identical duplicate) |
| `support.js`, `server.js`, `scroll-controller.js`, `uploads/*`, `shots/*`, `.thumbnail` | — | Not ported (template runtime, dev server, unused) |

---

## 8. Unverified Items

- **Hardware GPU WebGL rendering**: All Playwright E2E and visual checks ran in headless Chromium using software GL (`--use-angle=swiftshader --enable-unsafe-swiftshader`). Real hardware GPU performance and visual output should be spot-checked manually in a desktop browser.
- **Mobile (`390×844`) pixel-diff variance**: UI pixel-diff (with `<canvas>` masked) measured `0.33%–0.44%` on desktop (`1440×900`) and `1.48%–3.96%` on mobile (`390×844`) due to subpixel font rendering and `stage-fallback` gradient differences when WebGL is disabled.


