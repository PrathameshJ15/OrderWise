# Hyperframes Composition Brief: OrderWise (White Theme + Voiceover)

## Objective
Create a 24-second Light-Theme (`#F7F7F8` / `#FFFFFF` / `#C62828`) marketing video for **OrderWise** narrated by Kokoro (`af_heart`) showing the exact scarcity conflict, deterministic allocation engine, human-approved AI priority gate, and zero-mutation Simulation Lab.

## Output
- Composition directory: `brag-output-2026-12-03-175800/composition/`
- Rendered video: `brag-output-2026-12-03-175800/brag.mp4`
- Format: `landscape` — `1920x1080` @ 30fps
- Duration: `24` seconds

## Source Material
- Project root: `c:\Users\jadha\OneDrive\Desktop\OrderWise`
- Primary files read: `frontend/src/index.css` (`:root[data-theme="light"]`), `frontend/src/components/3d/IsometricWarehouseVisual.jsx` (`isLight` palette), `frontend/src/pages/Home.jsx`, `frontend/src/locales/en.json`, `frontend/public/logo-icon.png`
- Product name: `OrderWise`
- Tagline: `"Allocate Smarter. Fulfill What Matters."`
- Key UI elements to recreate in Light Mode:
  1. Light-theme `IsometricWarehouseVisual` SVG (`#EDEDF0`, `#D4D4D8`, `#C4C4C8`, `#E4E4E7`, crimson priority boxes)
  2. Light-theme Live Allocation Queue card (`Pressure Gauge Pro · GAUGE-P300 · 40 on hand`, green `#15803D` and red `#DC2626` status badges)
  3. Light-theme AI Priority Assistant card with cursor approving `CRITICAL (Tier 4)`
  4. Light-theme Simulation Lab `+50` Inventory Receipt Surge & KPIs (`94.2%`, `15 items`, `1 critical`)

## Creative Direction
- Tone preset: `polished`
- Creative direction: Crisp daylight industrial SaaS — bright porcelain surfaces, deep charcoal `#0A0A0A` headings, subtle shadows, crimson accents, voice-first timing.
- Look: `LOOK`: Daylight `#F7F7F8` precision canvas with subtle `rgba(0,0,0,0.04)` grid, soft radial `#E50914` ambient bloom, crisp white `#FFFFFF` cards bordered by `#E4E4E7`, high-contrast `#0A0A0A` `Manrope` typography, `#C62828` crimson highlights, and `#15803D` / `#DC2626` allocation status badges.

## Voiceover & Audio
- Voiceover: `assets/voiceover.wav` (`21.93s`, `data-start="0.35"`, `data-duration="21.93"`, `data-track-index="3"`, `data-volume="1"`)
- Music bed: `assets/music/happy-beats-business-moves-vol-12-by-ende-dot-app.mp3` (ducked at `0.13` during voiceover `0.00s–22.28s`, then gentle tail `0.22` fading out `22.8s–24.0s`)
- SFX: Low-volume (`0.38–0.48`) motion-matched accents (`drop_001`, `drop_002`, `card-slide-1`, `click_003`, `bong_001`, `impactSoft_medium_001`, `impactBell_heavy_000`)

## Scene Timing (Locked to Kokoro `voiceover.wav` + `vol-12` strong cues)
1. **Scene 1 (`0.00s – 4.10s`, dur `4.10s`)** — Scarcity Hook (`75 units ordered / Only 40 in stock / Who gets fulfilled?`) + Light-theme 3D Isometric Warehouse SVG.
2. **Scene 2 (`4.10s – 11.45s`, dur `7.35s`)** — Deterministic Allocation Queue (`Charlie 30/30`, `Alice 0/25`, `Bob 0/20`) + 3 Rule Steps.
3. **Scene 3 (`11.45s – 15.35s`, dur `3.90s`)** — Governed AI Priority Co-Pilot (`Groq Llama-3`) + Simulated cursor approving `CRITICAL`.
4. **Scene 4 (`15.35s – 18.60s`, dur `3.25s`)** — Zero-Mutation Simulation Lab (`+50 units`, `40 → 90`, `2 Improvements`) + KPI strip.
5. **Scene 5 (`18.60s – 24.00s`, dur `5.40s`)** — White-theme Finale centered on `18.56s` strong cue: OrderWise mark + **"Allocate Smarter. Fulfill What Matters."** + capability pills.
