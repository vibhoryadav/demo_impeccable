---
name: Atlas Reach
description: Living monospace phosphor global navigation instrument where ASCII glyph density renders the Earth.
colors:
  chartreuse-cta: "#85ad4a"
  phosphor-bright: "#9cc464"
  phosphor-peak: "#d8f0a8"
  phosphor-arc: "#a4ea63"
  phosphor-coast: "#a4d662"
  obsidian-void: "#080908"
  panel-surface: "#0a0c09"
  cta-obsidian-ink: "#080a08"
  sage-ink: "#95a985"
  moss-readout: "#6f8a4e"
  moss-key: "#7c9a59"
  hairline-rule: "#2b3b1a"
  control-rule: "#3f4d2f"
typography:
  display:
    fontFamily: "\"Ubuntu Mono\", ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0em"
  headline:
    fontFamily: "\"Ubuntu Mono\", ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0.06em"
  title:
    fontFamily: "\"Ubuntu Mono\", ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "clamp(0.8125rem, 1.48vw, 1.28125rem)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "0.015em"
  body:
    fontFamily: "\"Ubuntu Mono\", ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.38
    letterSpacing: "0em"
  label:
    fontFamily: "\"Ubuntu Mono\", ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.18
    letterSpacing: "0.08em"
rounded:
  none: "0px"
  xs: "3px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "14px"
  lg: "20px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.chartreuse-cta}"
    textColor: "{colors.cta-obsidian-ink}"
    rounded: "{rounded.xs}"
    padding: "0 12px"
  button-primary-hover:
    backgroundColor: "#97c356"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.sage-ink}"
    rounded: "{rounded.none}"
    padding: "6px 10px"
  button-secondary-active:
    backgroundColor: "{colors.chartreuse-cta}"
    textColor: "{colors.cta-obsidian-ink}"
  input-omnibox:
    backgroundColor: "#090b08"
    textColor: "{colors.sage-ink}"
    rounded: "{rounded.none}"
    padding: "0 14px"
  waypoint-cell:
    backgroundColor: "#090b09"
    textColor: "{colors.sage-ink}"
    rounded: "{rounded.none}"
  waypoint-cell-active:
    backgroundColor: "rgba(133, 173, 74, 0.14)"
    textColor: "{colors.phosphor-peak}"
  chip-waypoint:
    backgroundColor: "{colors.obsidian-void}"
    textColor: "{colors.sage-ink}"
    rounded: "{rounded.none}"
    padding: "8px 12px"
  panel-instrument:
    backgroundColor: "{colors.panel-surface}"
    textColor: "{colors.sage-ink}"
    rounded: "{rounded.none}"
    padding: "20px"
  ledger-row:
    backgroundColor: "transparent"
    textColor: "{colors.sage-ink}"
    rounded: "{rounded.none}"
    padding: "10px 10px"
---

# Design System: Atlas Reach

## Overview

**Creative North Star: "The Phosphor Geodesic Instrument"**

Atlas Reach is a monochromatic phosphor cartographic terminal built with custom CSS properties (`src/styles/main.css`), bundled local `Ubuntu Mono` webfont faces, and a real-time HTML5 Canvas ASCII earth renderer (`src/map/AsciiEarthCanvas.tsx`). Instead of wrapping third-party slippy tiles inside consumer white cards or glossy sci-fi HUD chrome, typography density itself renders continents, relief, borders, and oceans across a dark obsidian frame divided by crisp 1px orthogonal hairlines.

Every surface in the shipped interface prioritizes direct spatial utility over marketing ornamentation: the omnibox command bar, projection toggle, primary jump action, waypoint rail, and geodesic telemetry strip surround the uninterrupted world canvas from the first frame, transitioning cleanly into a below-the-fold dossier, renderer instrument deck, route log, and filterable gazetteer ledger. No Tailwind CSS, MapLibre GL JS, or external icon font packs are loaded; all vector geometry, brackets, stipples, and dot-matrix marks are native CSS and 2D Canvas.

**Key Characteristics:**
- Monochromatic obsidian canvas paired with a single chartreuse-phosphor luminance ramp across DOM controls and 2D Canvas terrain glyphs.
- Orthogonal 1px hairline grid partitioning separating header controls, live ASCII map stage, right waypoint rail, and bottom telemetry ticker.
- Unmixed `Ubuntu Mono` typography with global `tabular-nums` alignment across coordinates, bearings, distances, and ledger columns.
- Flat-by-default DOM containers accented only by a subtle 3px radial stipple fill on primary/selected controls and a single phosphor glow on the live great-circle arc.

## Colors

The palette is strictly monochromatic-olive: one chartreuse phosphor accent ramp suspended inside deep obsidian surfaces and muted moss structural inks. (The direction spec targets `#080A08` void and `#96C84C` phosphor base; the shipped `:root` tokens land on `#080908` and `#85ad4a` / `#9cc464`.)

### Primary
- **Chartreuse CTA (`#85ad4a`)**: Solid stippled surface fill for `[RANDOM JUMP]`, active instrument toggles, selected region filter tabs, and text selection background (`--cta-surface`). Paired exclusively with `#080a08` dark ink (`--cta-ink`).
- **Phosphor Bright (`#9cc464`)**: High-clarity accent for section titles, active search dropdown border, secondary origin pin crosshairs, coordinate readouts, and hover border highlights (`--ink-bright`).
- **Phosphor Peak (`#d8f0a8`)**: Highest luminance step reserved for active destination crosshair center and brackets, keyboard `:focus-visible` outlines, underlined active projection mode, hovered rows, and gazetteer entry names (`--ink-peak`).
- **Phosphor Arc (`#a4ea63`)**: Luminous stroke reserved solely for the active great-circle geodesic trajectory rendered on the map canvas.
- **Phosphor Coast (`#a4d662`)**: Highest-contrast ASCII terrain ink highlighting landmass coastlines on the canvas (`#7ea844` relief, `#5c7f30` borders, `#3f5722` interior land descend beneath it).

### Neutral
- **Obsidian Void (`#080908`)**: Primary viewport, canvas fill, and page background (`--bg-void`), establishing zero-glare instrument contrast.
- **Panel Surface (`#0a0c09`)**: Recessed 1-step surface lift for below-the-fold dossier, renderer instrument, waypoint log, and gazetteer containers (`--bg-panel`).
- **CTA Obsidian Ink (`#080a08`)**: High-contrast dark foreground text inverted onto `#85ad4a` primary/selected buttons (`--cta-ink`).
- **Sage Ink (`#95a985`)**: Primary resting foreground for body prose, omnibox input text, telemetry status bar, waypoint rail labels, and resting buttons (`--ink-primary`).
- **Moss Readout (`#6f8a4e`)**: Low-emphasis metadata text for projection prefix, bracket separators, cursor telemetry, and dropdown hints (`--ink-mid`).
- **Moss Key (`#7c9a59`)**: Structural field keys, keyboard legend hints, route leg deltas, territory names, and gazetteer ledger column headings.
- **Hairline Rule (`#2b3b1a`)**: Structural 1px grid partitions framing the hero viewport, header bar, map stage, waypoint rail, telemetry bar, panel boundaries, and subtle ocean graticules (`--rule-hairline`).
- **Control Rule (`#3f4d2f`)**: Interactive 1px borders framing the omnibox search field, secondary buttons, journey chips, and ledger column divider (`--rule-control`).

### Named Rules
**The Single-Phosphor Ramp Rule.** Never introduce warm amber, cyan, crimson, or pure white `#ffffff` into UI surfaces or telemetry; express every hierarchy step—from muted ocean dust to peak destination crosshairs—solely by stepping luminance within the `#080908` to `#d8f0a8` green-olive phosphor spectrum.

**The Stippled Signal CTA Rule.** Active mode toggles and the primary `[RANDOM JUMP]` CTA distinguish themselves via an `#85ad4a` chartreuse surface overlaid with a fine 3px radial dot stipple (`rgba(30, 44, 14, 0.22)` / `rgba(22, 34, 10, 0.24)`) and `#080a08` dark uppercase ink rather than rounded pill fills or drop shadows.

## Typography

**Display Font:** `"Ubuntu Mono"` (bundled local WOFF2 in `400` and `700` for `latin` and `latin-ext`, fallback `ui-monospace, SFMono-Regular, Menlo, monospace`)
**Body Font:** `"Ubuntu Mono"` (with `ui-monospace, SFMono-Regular, Menlo, monospace`)
**Label/Mono Font:** `"Ubuntu Mono"` (single family across every element; global `font-variant-numeric: tabular-nums`)

**Character:** Rigidly utilitarian, terminal-native, and rhythmically aligned. Every coordinate pair, distance counter, button bracket, and geographic brief shares fixed character advance so telemetry updates never jitter horizontally.

### Hierarchy
- **Display** (`700`, `2.25rem` representative / dynamic canvas sizing, `line-height: 1`, `0em` letter-spacing): Used exclusively by `BrandTitleMark` to render the `ATLAS REACH` dot-matrix wordmark onto a high-DPI canvas at 3px dot steps with a hidden `.sr-only` heading.
- **Headline** (`700`, `1rem` / `16px`, `line-height: 1.25`, `0.06em` letter-spacing, uppercase): Below-the-fold panel headers prefixed with `:::` (`ACTIVE DESTINATION DOSSIER`, `RENDERER & KEYBOARD INSTRUMENTS`, `WAYPOINT TELEMETRY LOG`, `GLOBAL GAZETTEER INDEX`).
- **Title** (`400`, `clamp(0.8125rem, 1.48vw, 1.28125rem)`, `line-height: 1.1`, `0.015em` letter-spacing): Hero instrument bar readouts—omnibox `> goto` prompt and input (`clamp(14px, 1.45vw, 20px)`), projection switch, waypoint rail labels, and bottom telemetry ticker; `[RANDOM JUMP]` CTA raises weight to `700` (`clamp(12px, 1.32vw, 18px)`).
- **Body** (`400`, `0.9375rem` / `15px` dossier values, `14px` dropdown rows, `13px` gazetteer brief at `line-height: 1.38`): Readable data values, destination territory names, and concise single-sentence geographic notes.
- **Label** (`400`–`700`, `0.75rem` / `12px`–`13px`, `line-height: 1.18`, `0.04em`–`0.08em` letter-spacing, uppercase): Dossier field keys, shortcut legends, map coordinate callouts (`13px` bold), action buttons, and region filter tabs.

### Named Rules
**The Tabular Monospace Everywhere Rule.** Enforce `font-family: var(--font-mono)` and `font-variant-numeric: tabular-nums` on `html, body` with `inherit` on all buttons and inputs so live coordinates, bearings, and zoom levels align vertically column-for-column.

**The ASCII-Cell Canvas Wordmark Rule.** Render the `ATLAS REACH` primary title mark as a quantized phosphor dot-matrix raster (`BrandTitleMark.tsx`) rather than plain DOM text or a static image file, keeping the typographic texture cohesive with the ASCII earth canvas while preserving semantic `<h1>` and `.sr-only` accessibility.

## Layout

The top fold is structured as a viewport-anchored CSS Grid frame (`.hero-frame`, `height: clamp(620px, 55.814vw, 100vh)`, `border: 1px solid #2b3b1a`) tuned to a 16:9 instrument aspect ratio (`91.13% 8.87%` columns; `8.85% 85.94% 5.21%` rows) mapping `"header header"`, `"map rail"`, and `"footer footer"`. On desktop viewports taller than `55.814vw` (such as `1440x900`), the gazetteer top edge begins immediately below the `804px` hero frame.

Below the fold, `.gazetteer-section` (`padding: 40px 24px 56px`, `gap: 32px`) steps down to a 2-column equal grid (`.gazetteer-grid-top`, `20px` gap) pairing the destination dossier and renderer/keyboard deck, followed by the full-width route log strip and the 4-column tabular gazetteer ledger (`minmax(150px, 1.15fr) minmax(130px, 0.9fr) minmax(155px, 0.9fr) 2fr`, `12px` column gap).

At `@media (max-width: 900px)`, the layout collapses to a single-column vertical flow (`height: auto`): the header becomes a 3-row grid (`brand` + `[RANDOM JUMP]` on row 1, full-width omnibox on row 2, projection toggle on row 3), the map stage clamps to `clamp(260px, 66vw, 390px)`, the right waypoint rail pivots into a 4-column horizontal row (`min-height: 44px`), the gazetteer top grid stacks to `1fr`, and ledger entries wrap into compact 2-column rows (`padding: 24px 12px 40px`).

## Elevation & Depth

Atlas Reach is strictly **flat-by-default** across all DOM containers (`box-shadow: none` everywhere in `main.css`). Spatial separation relies exclusively on 1px structural borders (`#2b3b1a` grid partitions, `#3f4d2f` interactive outlines, and dotted `#465438`/`#586a46` waypoint dividers) plus a minimal surface luminance step from `#080908` void to `#0a0c09` panels.

Two deliberate optical exceptions belong natively to the canvas instrument layer:
- **Canvas Trajectory Bloom** (`ctx.shadowBlur: 10`, `ctx.shadowColor: rgba(150, 200, 76, 0.72)`): Applied exclusively when stroking the active great-circle arc on `AsciiEarthCanvas` so the path reads clearly over dense coastline glyphs.
- **Callout Void Halo** (`text-shadow: 0 0 7px #080908, 0 0 4px #080908, 1px 1px 2px #080908, -1px -1px 2px #080908`): Applied solely to transparent `.map-callout` coordinate labels hovering over the live ASCII canvas to preserve legibility without opaque pill backgrounds.

### Named Rules
**The Hairline Partition Rule.** Separate adjacent instrument zones and controls with crisp 1px `#2b3b1a` or `#3f4d2f` borders and subtle surface tone steps rather than `box-shadow` elevation or translucent blurred cards.

**The Trajectory-Only Bloom Rule.** Reserve luminous phosphor glow exclusively for the active Canvas great-circle vector arc and dark `#080908` contrast halos for floating map coordinates; never apply outer glow shadows to DOM buttons, headers, or panels.

## Shapes

The form language is uncompromisingly rectilinear: `0px` square corners govern the hero grid frame, omnibox field, autocomplete dropdown, waypoint rail cells, telemetry chips, instrument panels, toggle buttons, region filter tabs, and ledger rows. Only the primary `[RANDOM JUMP]` CTA introduces a tight `3px` micro-radius to subtly distinguish the global action trigger inside the rectangular header bar.

Recurring structural details reinforce the ASCII-terminal vernacular:
- Square-bracketed action copy (`[RANDOM JUMP]`, `[GLOBE | FLAT]`, `[COPY LAT/LNG]`, `[GAZETTEER ↓]`).
- `3px × 3px` radial dot-matrix stipple overlays on primary/active solid surfaces.
- `1px dotted` inner frames and horizontal rules dividing desktop waypoint rail cells (`TOKYO`, `REYKJAVIK`, `USHUAIA`, `TIMBUKTU`).
- Open-corner `6px`–`8px` bracketed crosshairs (`arm: 3px`) drawn directly around origin and destination coordinate pins on the canvas.

## Components

### Buttons
- **Shape:** Rectilinear (`0px` radius) for secondary actions, mode toggles, and region tabs; slight micro-bevel (`3px` radius) strictly on `.random-jump-btn`.
- **Primary (`.random-jump-btn`):** Stippled `#85ad4a` surface (`1px solid #88b548` border, `radial-gradient` 3px dot fill), `#080a08` bold uppercase ink (`clamp(12px, 1.32vw, 18px)`), `padding: 0 10px` on mobile (`10.75% × 60%` anchored box on desktop).
- **Hover / Focus:** Primary CTA brightens to `#97c356`; secondary buttons shift border to `#9cc464` and ink to `#d8f0a8`; all interactive buttons receive a high-contrast `2px solid #d8f0a8` outline (`outline-offset: 2px`) on `:focus-visible`.
- **Secondary / Toggle (`.mono-action-btn`, `.mono-toggle-btn`, `.region-tab-btn`):** Transparent background, `1px solid #3f4d2f` border, `6px 10px` padding, `13px` uppercase `#95a985` ink; `.is-on` / `.is-selected` switches to stippled `#85ad4a` fill with `#080a08` bold ink.

### Chips
- **Style (`.journey-stop-chip`):** `0px` square frame on `#080908` background with `1px solid #3f4d2f` border, `8px 12px` padding, `10px` inner gap pairing stop label (`13px` `#95a985`) with leg distance meta (`12px` `#7c9a59`).
- **State:** Hovered or `.is-latest` active waypoint shifts border to `#9cc464` and text to `#d8f0a8`.

### Cards / Containers
- **Corner Style:** `0px` square corners on all panels and cells.
- **Background:** `#0a0c09` (`--bg-panel`) for `.dossier-panel`, `.instrument-panel`, `.journey-strip`, and `.gazetteer-directory`; `#090b09` for desktop `.waypoint-cell` compartments.
- **Shadow Strategy:** Flat (`box-shadow: none`).
- **Border:** `1px solid #2b3b1a` exterior panel borders with matching `12px`-padded `border-bottom` under `.panel-title`; `.directory-entry` ledger rows sit on transparent backgrounds separated by `1px solid rgba(43, 59, 26, 0.72)` rules (`10px 10px` padding), highlighting on hover/active with `rgba(133, 173, 74, 0.11)` fill and `#9cc464` bottom rule.
- **Internal Padding:** `20px` inside below-the-fold panels.

### Inputs / Fields
- **Style (`.search-form`):** Full-width flex bar (`height: 100%`, `padding: 0 14px`, `gap: 8px`), `#090b08` fill, `1px solid #3f4d2f` border, `0px` radius, prefixed with non-selectable `> goto` prompt and `#9cc464` caret color.
- **Focus:** `2px solid #d8f0a8` `:focus-visible` ring; typing or focus opens `.search-dropdown` (`#080a08` fill, `1px solid #9cc464` border, `max-height: 320px`) displaying uppercase place rows (`14px`) and coordinates (`12px` `#6f8a4e`) that highlight with `rgba(133, 173, 74, 0.16)` on hover.

### Navigation
- **Top Header Bar (`.header-bar`) & Bottom Telemetry Bar (`.telemetry-bar`):** Single-row desktop strips bounded by `#2b3b1a` hairlines. The inline `PROJECTION [GLOBE | FLAT]` control sits between `1px` vertical dividers with active mode underlined (`text-underline-offset: 4px`, `#d8f0a8`); bottom ticker streams `DIST | BRG | ANTIPODE` alongside live hover coordinates and `[GAZETTEER ↓]` jump link. At `<= 900px`, both bars wrap cleanly without horizontal clipping.

### Live ASCII Earth Canvas & Dot-Matrix Wordmark
- **AsciiEarthCanvas (`src/map/AsciiEarthCanvas.tsx`):** Samples bundled Natural Earth `world-atlas/countries-110m.json` geometry onto a `5px × 7px` character grid (`Ubuntu Mono` bold `7px`), switching dynamically across `luminance` (` .:-=+*#%@`), `density` (` .,:;ox#%@`), and `minimal` (` ·-+*#@`) glyph ramps in both Flat Equirectangular and 3D Orthographic Globe modes, overlaid with subtle graticule hairlines, glowing `#a4ea63` great-circle paths, and open-bracket pin markers.
- **BrandTitleMark (`src/components/BrandTitleMark.tsx`):** Quantizes `ATLAS REACH` onto a `3px` high-DPI pixel-dot matrix (`2.15px` squares in `#9cc260` / `#6d8a45`) synced via `ResizeObserver` and `document.fonts.ready`.

## Do's and Don'ts

### Do:
- **Do** enforce `"Ubuntu Mono"` with `font-variant-numeric: tabular-nums` and `0px` square geometry across all instrument panels, inputs, chips, and ledger rows, reserving `3px` rounding solely for `[RANDOM JUMP]`.
- **Do** step all interface contrast strictly inside the `#080908`–`#d8f0a8` phosphor green spectrum, pairing `#85ad4a` stippled active surfaces only with `#080a08` dark ink.
- **Do** convey containment through `1px` `#2b3b1a` and `#3f4d2f` orthogonal hairlines while keeping DOM panels flat (`box-shadow: none`) and reserving `10px` phosphor bloom exclusively for the Canvas great-circle arc.
- **Do** preserve keyboard accessibility (`2px solid #d8f0a8` `:focus-visible` rings, `/` omnibox focus, `G` projection flip, `R` random jump) and honor `@media (prefers-reduced-motion: reduce)` across both CSS transitions and JS `flyToLocation` interpolation.

### Don't:
- **Don't** introduce light cards, consumer slippy-map tiles, rounded pill badges, glassmorphic blur layers, or external icon libraries (`lucide-react` / icon fonts) anywhere in the interface.
- **Don't** place multi-pixel drop shadows on DOM buttons, headers, or cards, or break the monochromatic palette with off-hue warning colors or pure `#ffffff` text.
- **Don't** trap the map behind onboarding modals, hero marketing prose, or SaaS navigation headers—the live interactive Earth canvas must lead immediately in the first viewport.
