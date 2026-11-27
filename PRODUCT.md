# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Vite 6 + React 19 + TypeScript + HTML5 Canvas (live ASCII phosphor earth engine) + `world-atlas` / `topojson-client` (Natural Earth landmass & country borders) + free public OpenStreetMap/Nominatim geocoding fallback + GitHub Actions static deploy to GitHub Pages for `https://github.com/vibhoryadav/demo_impeccable.git`.

## Users

- **Primary users:** Explorers, travelers, geography enthusiasts, and developers testing this live showcase—opening a browser tab to jump immediately to any city, landmark, region, ocean, or raw coordinate on Earth and feel spatial scale and distance firsthand.

## Product Purpose

A full-viewport interactive world map website where anyone can reach anywhere on Earth effortlessly—combining instant place/coordinate search, smooth fly-to camera motion across globe/map projections, great-circle distance & bearing measurement between points, and quick jump destinations—hosted cleanly as a static web app at `https://github.com/vibhoryadav/demo_impeccable.git`.

## Positioning

- **Core mechanism:** Direct, zero-friction spatial teleportation: type any destination or coordinates (or pick/click anywhere on the map), watch a physical great-circle arc trace from your origin across the Earth, and arrive seamlessly with real local coordinates, antipode/distance telemetry, and shareable URL state.
- **Confirmed truth rule:** Real geographic coordinates, real geodesic distances/bearings, zero marketing fluff, zero signup/login walls, and zero paid API key requirements.

## Operating Context

- Desktop and mobile browsers on the open web; no backend server or user database.
- Hosted statically from `https://github.com/vibhoryadav/demo_impeccable.git` (GitHub Pages compatible static build in `dist/`).
- Works both online (live OSM/CARTO raster/vector layers + Nominatim worldwide geocoding + reverse lookup) and gracefully offline/rate-limited (bundled Natural Earth landmass & boundaries GeoJSON, ocean graticule, global cities/landmarks search index, and raw `lat, lng` coordinate parser).

## Capabilities and Constraints

- **Instant Reach:** Search places by name/country or raw `lat, lng` / DMS coordinates; press `/` or focus the omnibox to fly anywhere immediately.
- **Spatial Exploration:** Smooth animated `flyTo` transitions, 3D Globe / Flat Mercator toggle, zoom/bearing/pitch controls, random surprise destination ("Random Coordinate / Teleport"), and click-anywhere pin inspection.
- **Distance & Waypoints:** Measure great-circle distance (km / mi), initial compass bearing, midpoint, approximate flight duration, and direct antipode point between origin and destination (or chained multi-stop legs).
- **URL Hash Continuity:** Live coordinates/zoom/projection sync to `#lat,lng,z` URL state so any location link opens right back to the exact spot.
- **Constraint:** Must function cleanly with zero API keys or billing accounts; must never block the map behind onboarding gates or SaaS marketing copy.

## Evidence on Hand

- Repository remote: `https://github.com/vibhoryadav/demo_impeccable.git` (cloned cleanly at `/Users/vibhoryadav/demo_impeccable`).
- Explicit absences: no existing branding, logo assets, or custom map server; uses open-source geographic datasets and free public OSM/Nominatim services with graceful local fallback.

## Product Principles

1. **Map leads from pixel zero:** The Earth itself owns the first viewport; search and spatial instruments frame the surface cleanly without boxing the world inside marketing chrome.
2. **Reach anywhere, reliably:** Support both live global geocoding and zero-key coordinate/offline fallback so navigation never dead-ends.
3. **Motion teaches geography:** Great-circle arcs, bearings, and continuous zoom/tilt transitions turn a point lookup into genuine spatial understanding.
