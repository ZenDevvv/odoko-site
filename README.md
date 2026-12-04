# Odoko Marketing Site

Landing page workspace for **Odoko** — an offline-first Android fuel, service (PMS), and spending logbook for motorcycle riders, powered by **Visor** (on-device AI buddy). See [brief.md](brief.md) for product facts, brand tokens, and section requirements.

## Production Site & Multi-Preview Reference

The promoted main site lives at `sites/odoko/` (`index.html`, `src/`, `assets/`), evolved from **Visor Flight** + selected **Visor Z-Tunnel** chapters:
- **Sculptural Hero → Visor Flight (`#top` → `#flight`):** Full-bleed `MEET VISOR / OFFLINE AI / FOR RIDERS` cutout stage with reverse-direction load entrance and continuous Hazusu-style `C¹` Visor flight across `ASK ⟷ ANYTHING`, `ZERO ⟷ CLOUD`, and `ONE ⟷ TAP`.
- **Expanding Circle Reveal (`#capabilities`):** Visor's white visor plate expands into a full-viewport circle revealing `V I S O R` sticky letter columns and 4 capability cards, which hold in place while covered by `Try Visor Live` (`#visor`).
- **Cover-Up → Uncover → Parallax (`#visor` → `#pricing` → `#faq` → `#download`):** Dark Carbon (`#121311`) `Try Visor Live` covers `#capabilities` and scrolls up to uncover `Pay Once. Ride Forever.` (`₱0` / `₱199` / `0 SUBS`), followed by `Rider FAQ` with normal vertical parallax and the Signal Orange curtain footer (`#download`).

All four exploratory directions remain staged under `previews/` for reference:

1. **`previews/01-kinetic-telemetry/`** — Scrollytelling architecture: sticky receding hero with scrubbed `ODOKO` odometer roll & SVG brush wipe, pinned 4-card stacking problem deck, pinned 3D travelling phone showcase across 4 views, scroll-morphed dark Visor shell, split privacy monument, center-out 3D pricing unfold, velocity marquee, and curtain-reveal footer.
2. **`previews/02-visor-flight/`** — Visor-first sculptural flight: `beevrac`-inspired giant cutout hero with centerpiece Visor & live speech pill, `otto-objects` centerline Visor flight splitting oversized display type (`ASK ⟷ ANYTHING`, `ZERO ⟷ CLOUD`, `ONE ⟷ TAP`), `finalfinal` 4 notched stacking app-view panels, `bonanza-studios` pinned 4-stop Visor AI sandbox, `vaonis-atlas` Perlin-noise tile mosaic dissolve over Halsema Highway, center-out pricing + U-bracket FAQ, and a Signal Orange curtain footer.
3. **`previews/03-visor-tunnel/`** — Visor-first Z-tunnel & telemetry: `bonanza-studios` inward Z-axis LED-dot tunnel hero, `ordix` sticky `V I S O R` per-letter columns fanning 4 capability cards, `mandelo` pinned horizontal tilted-card app gallery with radial scroll-progress ring, angled isometric Visor telemetry console, `mandelo` fanned 3-card pricing/offline deck, U-bracket FAQ, closing portal, and floating bottom glass dock nav.
4. **`previews/04-visor-polarity/`** — Visor-first duotone cut-type & polarity spreads: `beevrac` real-time `clip-path` duotone cut-type hero (`VISOR / RIDES / OFFLINE`) over Commonwealth Ave, `sorrel` counter-zoom offline manifesto, `stillform` polarity-swapping diptych spreads with tangent twin-circle counters (`01–04`), dark Visor companion studio, `finalfinal` notched offline panels, rounded-top pricing + U-bracket FAQ, and `sorrel` rising `ODOKO` wordmark footer.

## Run Locally

Serve the main site (or any reference preview) over HTTP from this directory using Python or Node:

```sh
# Main site (sites/odoko/)
python3 -m http.server 4180 --directory .

# Preview 01: Kinetic Telemetry
python3 -m http.server 4181 --directory previews/01-kinetic-telemetry

# Preview 02: Visor Flight
python3 -m http.server 4182 --directory previews/02-visor-flight

# Preview 03: Visor Z-Tunnel
python3 -m http.server 4183 --directory previews/03-visor-tunnel

# Preview 04: Visor Polarity
python3 -m http.server 4184 --directory previews/04-visor-polarity
```

Then open `http://127.0.0.1:4180` in a browser (or browse everything together via `npm --prefix ../../gallery run dev` at `http://localhost:4173/#/sites`).

## Visual & Scroll Audit

Run the repo-native Playwright audit (from `website-creator/` root, or using `../../gallery` from `sites/odoko/`):

```sh
npm --prefix ../../gallery run audit -- . --out=.audit
npm --prefix ../../gallery run audit -- previews/01-kinetic-telemetry --out=previews/01-kinetic-telemetry/.audit
npm --prefix ../../gallery run audit -- previews/02-visor-flight --out=previews/02-visor-flight/.audit
npm --prefix ../../gallery run audit -- previews/03-visor-tunnel --out=previews/03-visor-tunnel/.audit
npm --prefix ../../gallery run audit -- previews/04-visor-polarity --out=previews/04-visor-polarity/.audit
```

## Assets & Attribution

All photos and vendor scripts are bundled locally inside each preview under `assets/`:

| Asset | Source & License |
| --- | --- |
| `assets/img/commonwealth-1200.webp` | Wikimedia Commons — Commonwealth Avenue Technohub NB by E911a ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)), toned ink-to-paper via CSS. |
| `assets/img/fuel-gauge-1200.webp` | Wikimedia Commons — Fuel gauge and speedometer of a Rex RS 500 scooter by Pittigrilli ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)), toned ink-to-paper via CSS. |
| `assets/img/halsema-1280.webp` | Wikimedia Commons — Ambuklao overlooking from Halsema Highway (Bokod, Benguet) by Patrickroque01 ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)), toned ink-to-paper via CSS. |
| `assets/img/visor-icon.svg` | Odoko app icon (`assets/icon-source/icon.svg` from the Odoko app repository). |
| `assets/vendor/lenis.min.js` | Lenis smooth scroll library (`lenis@1.3.28`, MIT License). |
| Typography (`Barlow Condensed`, `Barlow`) | Loaded via Google Fonts with system condensed/sans fallbacks; product tokens sourced from Odoko `features/theme/tokens.ts`. |
