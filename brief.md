# Odoko

## Goal and audience

Introduce **Odoko** to everyday motorcycle commuters, weekend riders, and multi-bike owners in the Philippines. Odoko turns one odometer reading into real km/L fuel economy, distance- and date-based PMS (preventive maintenance) alerts, and total cost per kilometer—with **Visor**, an on-device AI riding buddy (Gemma 3 1B, ~585 MB) that runs completely offline on Android 12+ phones with 6 GB+ RAM.

Primary action: **Get Odoko for Android** (Play Store / release link placeholder until T0.5/Z0.3 launch). Secondary action: **Try Visor live** (interactive demo on the page showing how Visor answers ride-cost, fuel-log, and maintenance questions locally).

## Pages and content

Single marketing landing page with minimal, rider-plain copy ("less is more"—show the real UI and numbers instead of repeating paragraphs):

1. **Hero (`#top`)** — Mechanical `ODOKO` odometer brand mark (`Odo ko · My odometer`), sharp value proposition ("Know what every kilometer costs"), live `Honda CB500X` vs `Click 125i` bike switcher, road photography, and primary/secondary actions above the fold.
2. **Why Riders Lose Track** — Four pain points (`Receipts`, `PMS`, `Costs`, `Privacy`) contrasting faded paper slips and missed oil changes against one shared odometer.
3. **Inside the App (4 Live Views)** — Interactive Android phone preview switching smoothly across `Home`, `Fuel`, `Service (PMS)`, and `Stats & Spend` with live data tied to the selected bike.
4. **Visor Interactive Console (`#visor`)** — Meet Visor ("Visor does the work. You just confirm"): 5 mood states (`Happy`, `Neutral`, `Concerned`, `Thinking`, `Resting`), 4 sample rider questions, and an interactive distance slider computing live fuel liters and peso cost from the active bike's km/L.
5. **Offline Privacy & Architecture** — Emphasizes local storage on this phone, `.odoko` backup/restore, and Android 12+ / 6 GB+ RAM offline execution (Gemma 3 1B).
6. **Honest Pricing (`#pricing`)** — Free forever (1 active bike, unlimited manual logs, 5 daily Visor asks) vs **Visor Pro** (`₱199` one-time unlock, no subscription, unlimited bikes & daily Visor asks, CSV export).
7. **FAQ (`#faq`) & Closing CTA + Footer** — Practical answers (6 GB RAM / Android 12+, offline operation, 5-ask limit, local backup) leading into a signal-orange closing band and typographic footer.

## Visual direction

- **Brand system (Odoko `features/theme/tokens.ts`):**
  - Warm workshop paper canvas (`#ECEAE4`), crisp card surface (`#F6F5F1`), muted stone tone (`#E2DFD7`), carbon ink (`#1B1C1A`), soft ink (`#4A4B47`), muted label (`#62635D`), border hairline (`#CFCCC3`), signal orange (`#C2410C` / pressed `#9A3412`), Visor concerned blush (`#F6D9C9`).
  - **Typography:** `Barlow Condensed` (500/600/700, uppercase tight display headings + tabular small-caps labels) paired with `Barlow` (400/500/600 body copy).
- **Reference directions in `docs/inspiration/` (four runnable draft previews to compare):**
  - **Preview 01 — `previews/01-kinetic-telemetry/`:** High-motion scrollytelling inspired by `mandelo/sticky-hero`, `ordix/stacking-cards`, `ordix/brush-wipe-hero`, `sites/hazusu` C¹-continuous 3D phone stage, `finalfinal` center-out pricing unfold, `sorrel/velocity-reviews` marquee, and `mandelo/curtain-footer`.
  - **Preview 02 — `previews/02-visor-flight/`:** Visor-first minimal-copy showcase with high-contrast paper/carbon/signal-orange polarity shifts: `beevrac/cutout-hero` oversized marquee + centerpiece Visor, `otto-objects/story-intro-flight` centerline Visor splitting giant display type, `finalfinal/features-stacking-panels` 4 notched app views, `bonanza-studios/product-timeline` pinned Visor sandbox, `vaonis-atlas/performance-mosaic-reveal` Perlin-noise tile dissolve over Halsema Highway, `finalfinal` pricing & U-bracket FAQ, and a Signal Orange curtain footer.
  - **Preview 03 — `previews/03-visor-tunnel/`:** Visor-first depth & hardware showcase: `bonanza-studios/tunnel-hero` inward Z-axis LED-dot tunnel, `ordix/sticky-letter-columns` sticky `V I S O R` columns with fanning capability cards, `mandelo/horizontal-gallery` pinned horizontal tilted-card app showcase with radial scroll ring, `bonanza-studios/led-services` angled isometric Visor telemetry console, `mandelo/fanned-methodology` 3-card pricing/offline deck, U-bracket FAQ, and `bonanza-studios/closing-tunnel` portal + bottom glass dock nav.
  - **Preview 04 — `previews/04-visor-polarity/`:** Visor-first architectural polarity showcase: `beevrac/shop-discovery` real-time `clip-path` duotone cut-type hero (`VISOR / RIDES / OFFLINE`) over Commonwealth Ave, `sorrel/apothecary-craft` counter-zoom offline manifesto, `stillform/polarity-spreads` polarity-swapping diptychs with tangent twin-circle counters (`01–04`), dark Visor companion studio, `finalfinal/features-stacking-panels` offline proof, `finalfinal` pricing & U-bracket FAQ, and `sorrel/wordmark-footer` rising `ODOKO` wordmark.
- **One unified motion stack per preview:** Native vanilla JS + local `lenis.min.js` + `requestAnimationFrame` damping with complete `@media (prefers-reduced-motion: reduce)` fallbacks.

## Requirements

- Zero build step required to inspect draft previews (`index.html` + local `src/` + `assets/` served cleanly over any HTTP server).
- All assets bundled locally inside each preview (`commonwealth-1200.webp`, `fuel-gauge-1200.webp`, `halsema-1280.webp`, `visor-icon.svg`, `lenis.min.js`).
- Zero horizontal overflow (`scrollWidth <= innerWidth`) on desktop (`1440×900`) and mobile (`390×844`).
- Full keyboard accessibility (`skip-link`, `:focus-visible`, `aria-pressed`, `aria-selected`, native `<details>`).

## Review

- Draft previews live under `sites/odoko/previews/01-kinetic-telemetry/`, `sites/odoko/previews/02-visor-flight/`, `sites/odoko/previews/03-visor-tunnel/`, and `sites/odoko/previews/04-visor-polarity/` so all directions and their live scroll/click motion can be compared in a browser (or via `gallery/` at `http://localhost:4173/#/sites`) before picking one to polish at `sites/odoko/`.
- Run `npm --prefix ../../gallery run audit` on every draft preview and final build (`site-visual-audit` skill) and inspect all desktop (`1440×900`) and mobile (`390×844`) `0% | 50% | 100%` scroll strips plus `audit-telemetry.json`. Verify zero broken images, zero mid-scroll overlap/blank gaps, continuous motion deltas across pinned tracks, and working `prefers-reduced-motion: reduce` layout.
