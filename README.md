# Atlas Reach

An interactive full-viewport ASCII phosphor world map web application built with **Vite 6**, **React 19**, **TypeScript**, and a custom **HTML5 Canvas** luminance renderer, created as a live demonstration of the [Impeccable](https://github.com/pbakaus/impeccable) frontend design workflow.

## Features

- **Reach Anywhere on Earth**: Instant omnibox lookup (`> goto ...`) supporting curated global places, live OpenStreetMap **Nominatim** geocoding when online, and raw coordinate parsing (`35.6762, 139.6503`, `27.9881° N, 86.9250° E`).
- **Dual Projections**: Switch seamlessly between a **Flat Equirectangular Chart** and an interactive **3D Orthographic Globe** with smooth `requestAnimationFrame` fly-to transitions (respecting `prefers-reduced-motion`).
- **Live ASCII Geodesic Canvas**: Coastlines, relief shading, and national borders sampled directly from bundled `world-atlas` (`countries-110m.json`) + `topojson-client` Natural Earth topology—working cleanly offline with zero API keys or rate-limit lockouts.
- **Great-Circle Telemetry**: Real WGS84-sphere Haversine distance, compass bearing, antipode calculation, jet flight-time estimate, multi-stop Journey Log, and `#lat,lng,zoom,projection` URL hash synchronization.
- **Click-to-Pin & Keyboard Controls**: Drag to pan, wheel to zoom, click any point on land or ocean to inspect coordinates (with reverse-geocoding fallback), press `/` to focus search, `G` to toggle Globe/Flat, `R` for Random Jump, and `+/-` to zoom.
- **Below-the-Fold Gazetteer Index**: Destination Dossier (`[COPY LAT/LNG]`, `[SHARE URL]`), renderer glyph ramp switcher (`[LUMINANCE]`, `[DENSITY]`, `[MINIMAL]`), waypoint history, and a filterable 44-destination global tabular ledger.

## Local Development & Verification

```bash
npm install
npm test        # Vitest unit tests (geodesy, coordinate parser, offline gazetteer)
npm run dev     # Start local Vite dev server
npm run build   # Type-check with tsc -b and build static dist/
npm run preview # Preview production dist/ on http://127.0.0.1:4173/
```

## GitHub Pages Deployment

The workflow at [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) automatically runs `npm ci`, `npm test`, and `npm run build` on every push to `main` and publishes `dist/` using `actions/upload-pages-artifact` and `actions/deploy-pages`.

To activate live hosting in the GitHub repository:

1. Open **Settings → Pages** in `vibhoryadav/demo_impeccable`.
2. Under **Build and deployment → Source**, select **GitHub Actions**.

## Design & Product Artifacts

- [`PRODUCT.md`](PRODUCT.md) — Product specification, capabilities, and stack contract
- [`DESIGN.md`](DESIGN.md) — Extracted visual design system tokens, typography ramp, layout rules, and guardrails
- [`.impeccable/surfaces/index-html.md`](.impeccable/surfaces/index-html.md) — Direction contract (`challenger-ascii` live ASCII phosphor world)
- [`.impeccable/design.json`](.impeccable/design.json) — Machine-readable design system sidecar
