# Hyperframes Composition Brief: OrderWise

## Objective
Create a short, polished 22-second launch-style brag video for **OrderWise** demonstrating its real scarcity resolution flow, human-governed AI recommendations, and zero-mutation Simulation Lab.

## Output
- Composition directory: `brag-output-2026-12-03-174200/composition/`
- Rendered video: `brag-output-2026-12-03-174200/brag.mp4`
- Format: `landscape` — `1920x1080` @ 30fps
- Duration: `22` seconds

## Source Material
- Project root: `c:\Users\jadha\OneDrive\Desktop\OrderWise`
- Primary files read: `frontend/index.html`, `frontend/src/index.css`, `frontend/tailwind.config.js`, `frontend/src/pages/Home.jsx`, `frontend/src/locales/en.json`, `frontend/src/components/3d/IsometricWarehouseVisual.jsx`, `frontend/src/components/ui/AnimatedRedWaves.jsx`, `frontend/src/pages/admin/AllocationCenter.jsx`, `frontend/src/pages/admin/SimulationLab.jsx`, `frontend/src/pages/admin/AIRecommendations.jsx`, `README.md`
- Product name: `OrderWise`
- Tagline / strongest claim: `"Allocate Smarter. Fulfill What Matters."` / `"AI recommends. Business rules validate. Authorized humans approve. OrderWise allocates and explains."`
- Key UI or visual moment to recreate:
  1. `IsometricWarehouseVisual` 30° axonometric 3D warehouse SVG with red priority order boxes and moving route indicator
  2. `Home.jsx` Live Allocation Queue card (`Pressure Gauge Pro · GAUGE-P300 · 40 on hand`) resolving Charlie (`30/30 Fulfilled`), Alice (`0/25 Deferred (min 15)`), Bob (`0/20 Deferred (no partial)`)
  3. `AIRecommendations.jsx` priority card with simulated cursor click on `Approve Priority`
  4. `SimulationLab.jsx` in-memory `+50` Inventory Receipt Surge flipping Deferred orders to Fulfilled with `Zero live mutation`
- Copy that must appear verbatim:
  - `Allocate Smarter. Fulfill What Matters.`
  - `AI recommends. Business rules validate. Authorized humans approve.`
  - `Deterministic resolution`
  - `Zero over-allocation`
  - `In-Memory Sandbox — Zero live mutation`
  - `Pressure Gauge Pro (GAUGE-P300)`

## Creative Direction
- Tone preset: `polished`
- Creative direction: High-precision industrial control room — dark obsidian void, crimson wave telemetry, crisp data choreography.
- Interpretation: Fast-in, long-hold readability; clean cuts synced to strong beats; zero cartoon bounce or flashy clutter; high WCAG contrast on all typography.
- Angle: `"40 units in stock. 75 units ordered. Who gets fulfilled?"` Show the actual deterministic resolution engine, human approval gate, and what-if simulation sandbox solving real supply scarcity.
- Hook: `"40 units in stock."` / `"75 units ordered."` / `"Who gets fulfilled?"` beside the 30° isometric warehouse SVG.
- Outro / punchline: `"Allocate Smarter. Fulfill What Matters."` over breathing crimson halo + `logo-icon.png`.
- Avoid:
  - Generic SaaS language ("streamline your workflow")
  - Invented financial metrics or ungrounded claims
  - Waveform bars / equalizer graphics
  - Unreadable micro-text

## Visual Identity
- Background: `#0A0A0A` (`--bg`), subtle 56px grid (`rgba(255,255,255,0.03)`)
- Surface cards: `#161616` (`--s`), secondary surface `#1C1C1C` (`--s2`), borders `#2A2A2A` (`--bd`)
- Text: `#F2F2F2` primary, `#A1A1AA` secondary (verify ≥4.5:1 contrast everywhere; bump muted labels to `#B4B4BD` where needed for WCAG AA)
- Accent: `#C62828` (button crimson), `#E53935` (bright crimson highlight), `#E11D32` (SVG wave stroke)
- Status colors: `#4ADE80` (Fulfilled green), `#F5B544` (Partial amber), `#FF7A7A` (Deferred coral red)
- Display font: `Manrope` (Google Fonts, fallback `Inter, sans-serif`)
- Body font: `Inter`
- Mono font: `IBM Plex Mono` / `JetBrains Mono`
- Visual references from the project: `assets/logo-icon.png`, `AnimatedRedWaves` top-right & bottom-left SVG paths, `IsometricWarehouseVisual` 30° SVG polygons.

## Look
- `LOOK`: Deep `#0A0A0A` obsidian engineering canvas framed by `1px solid #2A2A2A` `#161616` cards, glowing `#E11D32` mesh waves, subtle radial `#C62828` ambient haze, crisp `Manrope` display headings, and tabular `IBM Plex Mono` inventory telemetry.

## Storyboard
1. **Scene 1: The Scarcity Hook & 3D Warehouse** — `3.82s` (`0.00s – 3.82s`) — Hook headline (`40 units in stock / 75 units ordered / Who gets fulfilled?`) + live animated 30° axonometric warehouse SVG (`IsometricWarehouseVisual`).
2. **Scene 2: Deterministic Allocation Queue** — `4.92s` (`3.82s – 8.74s`) — `Pressure Gauge Pro (GAUGE-P300)` rule hierarchy (`Priority > Promised Date > Order Timestamp`) + animated progress bars resolving Charlie (`30/30 Fulfilled`), Alice (`0/25 Deferred (min 15)`), Bob (`0/20 Deferred (no partial)`) + remaining stock counter (`40 → 10`).
3. **Scene 3: Governed AI Priority Co-Pilot** — `4.37s` (`8.74s – 13.11s`) — Groq Llama-3 recommendation card (`AI recommends. Business rules validate. Humans approve.`) with simulated cursor gliding to click `Approve Priority`, stamping `APPROVED • AUDIT LOGGED`.
4. **Scene 4: Zero-Mutation Simulation Lab** — `4.36s` (`13.11s – 17.47s`) — In-memory `+50` Inventory Receipt Surge (`40 → 90 On Hand`) flipping Alice & Bob to `Fulfilled` (`100%` demand covered) + OrderWise real KPI strip (`94.2% Overall Fill Rate`, `15 Active Catalog Items`, `1 Critical Alert`).
5. **Scene 5: Finale** — `4.53s` (`17.47s – 22.00s`) — Centered OrderWise mark (`assets/logo-icon.png`) + **"Allocate Smarter. Fulfill What Matters."** + 3 capability pills (`Deterministic Rules`, `Human-Governed AI`, `Zero-Mutation Simulations`).

## Audio
- Audio role: Steady modern electronic support (`polished`) with motion-matched UI cues.
- Audio arc: Groove enters smoothly (`0.25s` fade-in) during scarcity setup, hits full rhythmic presence on `8.74s` drop, supports interactive click & diff moments, and fades smoothly (`1.2s`) beneath the final logo bell.
- Music: `assets/music/happy-beats-business-moves-vol-12-by-ende-dot-app.mp3`
- Music treatment: `data-start="0"`, `data-duration="22"`, `data-volume="0.34"`, `data-fade-in="0.25"`, `data-fade-out="1.2"`.
- Music cue guidance: `assets/music/cues/happy-beats-business-moves-vol-12-by-ende-dot-app.music-cues.json` (`109.96 BPM`).
  - Strong cues locked: `3.82s`, `8.74s`, `13.11s`, `17.47s`.
  - Beat grid used for staggered card/line arrivals (`0.56s`, `1.09s`, `1.64s`, `4.39s`, `4.91s`, `5.34s`, `14.20s`, `14.73s`, `18.56s`).
- Audio-reactive treatment: Subtle — drive ambient crimson halo opacity & scale (`1.0 → 1.08`) deterministically from precomputed beat/RMS envelope in the cue JSON inside the GSAP timeline (no waveform bars).
- Audio-coupled moments:
  - Hook reveal (`0.56s`) → `assets/sfx/interface/drop_001.ogg` (`track-index="11"`, `volume="0.58"`)
  - Scene 2 transition (`3.82s`) → `assets/sfx/impact/impactSoft_medium_004.ogg` (`track-index="12"`, `volume="0.58"`)
  - Queue bars slide/settle (`4.39s`) → `assets/sfx/casino/card-slide-1.ogg` (`track-index="13"`, `volume="0.55"`)
  - Charlie fulfilled lock (`4.91s`) → `assets/sfx/interface/drop_002.ogg` (`track-index="14"`, `volume="0.58"`)
  - Scene 3 drop (`8.74s`) → `assets/sfx/impact/impactSoft_medium_001.ogg` (`track-index="15"`, `volume="0.65"`)
  - Simulated cursor click (`11.20s`) → `assets/sfx/interface/click_003.ogg` (`track-index="16"`, `volume="0.65"`)
  - Human approval stamp (`11.35s`) → `assets/sfx/interface/bong_001.ogg` (`track-index="17"`, `volume="0.62"`)
  - Scene 4 sandbox reveal (`13.11s`) → `assets/sfx/impact/impactSoft_medium_004.ogg` (`track-index="18"`, `volume="0.60"`)
  - `+50` diff flip (`14.73s`) → `assets/sfx/interface/drop_001.ogg` (`track-index="19"`, `volume="0.60"`)
  - Scene 5 finale slam (`17.47s`) → `assets/sfx/impact/impactBell_heavy_000.ogg` (`track-index="20"`, `volume="0.65"`)

## Hyperframes Instructions
- Build `brag-output-2026-12-03-174200/composition/index.html` using exact Hyperframes v0.10.10 contract (`data-composition-id="main"`, `data-start="0"`, `data-duration="22"`, `data-width="1920"`, `data-height="1080"`, `class="clip"` on timed scenes/audio, `gsap.timeline({ paused: true })` registered on `window.__timelines["main"]`).
- Ensure every animated element is deterministic (`tl.fromTo`, `tl.to`, zero `Date.now()` or `Math.random()`).
- Verify all text passes WCAG AA contrast (`#F2F2F2` and `#B4B4BD` on `#0A0A0A` / `#161616`).
- Run `npx --yes hyperframes check` inside `composition/`, inspect snapshots at key timestamps, and render to `../brag.mp4`.
