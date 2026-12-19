# Brag Plan: OrderWise

## What is this app?
OrderWise is an AI-assisted priority-based inventory allocation and supply intelligence platform that resolves competing customer orders across scarce inventory with deterministic business rules, human-approved AI recommendations, and zero-mutation what-if simulations.

## The angle
**"40 units in stock. 75 units ordered. Who gets fulfilled?"**
When warehouse inventory runs scarce, spreadsheets and guesswork break tier-1 customer commitments. OrderWise turns the scarcity dilemma into a deterministic workflow: AI reads order context and recommends priorities, authorized humans approve them, deterministic rules allocate down to the unit with full plain-English explanations, and Simulation Lab tests restock scenarios in memory without touching live stock.

## Hook (first 3.82 seconds)
- **Headline:** `"40 units in stock."` → `"75 units ordered."` → `"Who gets fulfilled?"`
- **Visual:** Deep obsidian `#0A0A0A` canvas with OrderWise's signature flowing red mesh waves and the real 30° axonometric 3D Warehouse SVG (`IsometricWarehouseVisual`), highlighting red `Critical order` and `High priority` crates plus an animated dispatch dot moving along the priority route.

## Key moments (the middle)
- **Scene 2 — Live Allocation Queue (3.82s – 8.74s):** The real `Pressure Gauge Pro (GAUGE-P300)` live allocation queue resolves 3 competing customer orders (`Priority > Promised Date > Order Timestamp`) with animated progress bars:
  - `Charlie · Order #103` → `Fulfilled 30/30` (100% green bar `#4ADE80`)
  - `Alice · Order #101` → `Deferred 0/25 (min 15)` (coral red `#FF7A7A`)
  - `Bob · Order #102` → `Deferred 0/20 (no partial)` (coral red `#FF7A7A`)
  - Footer telemetry: `Deterministic resolution • Zero over-allocation`
- **Scene 3 — Governed AI Co-Pilot (8.74s – 13.11s):** At the music drop (`8.74s`), the AI Priority Assistant card reveals Groq `llama3-70b-8192` extracting urgency evidence, suggesting priority, and waiting at the human governance gate. A simulated cursor clicks `Approve Priority`, flipping the badge to `APPROVED BY HUMAN` and stamping the audit trail.
- **Scene 4 — Simulation Lab & KPIs (13.11s – 17.47s):** In-memory Sandbox (`Zero live mutation`) applies `+50 units` Inventory Receipt Surge to `GAUGE-P300` (`40 → 90 On Hand`), flipping Alice (`25/25 Fulfilled`) and Bob (`20/20 Fulfilled`) to `100%` fulfillment alongside real catalog KPIs (`94.2% Overall Fill Rate`, `15 Active Catalog Items`, `1 Critical Alert`).

## Outro / punchline (17.47s – 22.00s)
- Glowing crimson OrderWise mark with volumetric red halo.
- Headline: **"Allocate Smarter. Fulfill What Matters."**
- Core principle: `"AI recommends. Business rules validate. Authorized humans approve. OrderWise allocates and explains."`
- Callout pills: `Deterministic Rules` • `Human-Governed AI` • `Zero-Mutation Simulations`

## User flow worth showing
**Entry** (`GAUGE-P300` competing orders with 40 on hand vs 75 ordered) → **Key Action** (Deterministic priority resolution + human-approved AI priority + `+50` Simulation Lab sandbox run) → **Result** (Explainable order-by-order allocation outcomes with zero over-allocation and zero live DB mutation).

## Tone
- Preset: `polished`
- Creative direction: High-precision industrial control room — dark void minimalism, crisp crimson telemetry, confident motion.
- Interpretation: Clean transitions locked to strong musical beats, fast snappy entrances (0.3–0.45s) followed by generous settled holds so every SKU, quantity, and status bar is effortless to read.

## Format: landscape — 1920x1080
## Duration: 22.0s

## Visual identity (from the project)
- Background: `#0A0A0A` (`--bg`), Card surface: `#161616` (`--s`), Elevated surface: `#1C1C1C` (`--s2`), Borders: `#2A2A2A` (`--bd`)
- Accent: `#C62828` (brand crimson) / `#E53935` / `#E11D32` (wave highlight)
- Text: `#F2F2F2` (`--t`), `#A1A1AA` (`--t2`)
- Status colors: Fulfilled `#4ADE80`, Partial `#F5B544`, Deferred `#FF7A7A`
- Display font: `Manrope`
- Body font: `Inter`
- Mono font: `IBM Plex Mono` / `JetBrains Mono`
- Strongest visual element: `IsometricWarehouseVisual` 30° axonometric SVG + `AnimatedRedWaves` mesh curves + `Live allocation queue` card from `Home.jsx`.

## Share copy (draft)
40 units in stock. 75 ordered. Built OrderWise to resolve competing customer orders using deterministic business rules, human-approved AI priorities, and zero-mutation what-if simulations.

## Audio direction
- Role: Steady modern electronic bed (`polished` posture) with clean motion-matched UI and soft impact cues.
- Music: `happy-beats-business-moves-vol-12-by-ende-dot-app.mp3` (109.96 BPM)
- Music treatment: Volume `0.34`, `0.25s` fade-in at start, `1.2s` gentle fade-out at `20.8s–22.0s`.
- Music cue guidance: Precomputed cue preset `happy-beats-business-moves-vol-12-by-ende-dot-app.music-cues.json` read (109.96 BPM).
  - Strong cue locks: `3.82s` (Scene 2 Queue entry), `8.74s` (Scene 3 AI Co-Pilot drop), `13.11s` (Scene 4 Simulation Sandbox), `17.47s` (Scene 5 Finale reveal).
  - Beat-grid windows: `0.56s` / `1.09s` / `1.64s` (Hook lines), `4.39s` / `4.91s` / `5.34s` (3 Queue rows), `14.20s` / `14.73s` / `15.29s` (Simulation diff flips & KPI cards).
- Audio-reactive treatment: Subtle; use precomputed per-frame RMS/bass energy from the music cue JSON to gently modulate the crimson volumetric halo opacity/scale and top-right red mesh brightness. No waveform or equalizer bars.
- SFX posture: Moderate, tasteful, low/medium HF risk only (`impactSoft_medium_001`, `impactSoft_medium_004`, `card-slide-1`, `drop_001`, `drop_002`, `click_003`, `bong_001`, `impactBell_heavy_000`).
- Audio-coupled moments:
  - Hook text hits (`0.56s`, `1.64s`) → `drop_001` / `impactSoft_medium_001`
  - Allocation queue progress bars settling (`4.39s`–`5.40s`) → `card-slide-1` & `drop_002`
  - Simulated cursor clicking `Approve Priority` (`11.40s`) → `click_003` + `bong_001`
  - Simulation `+50` surge flipping Deferred → Fulfilled (`14.73s`) → `drop_001`
  - Finale logo & tagline landing (`17.47s`) → `impactBell_heavy_000`
- Restraint rule: Keep SFX at `0.50–0.70` volume, no high-frequency harsh clicks on rapid repeats, and preserve readability above beat snapping.

## Storyboard

### Scene 1 — The Scarcity Hook & 3D Warehouse — 3.82s (0.00s – 3.82s)
Deep obsidian canvas with flowing `AnimatedRedWaves` ribbons and subtle grid. Left column reveals OrderWise badge and grounded hook: `"40 units in stock."`, `"75 units ordered."`, `"Who gets fulfilled?"`. Right column reveals the 30° isometric `IsometricWarehouseVisual` SVG card with pulsing status dot, red `Critical order` & `High priority` crates, and an animated dispatch dot gliding along the red supply route.
Sequential/interaction: Hook lines stagger on `0.56s`, `1.09s`, `1.64s` beats while the warehouse slab + boxes build layer by layer (`l0` → `l1` → `l2`).
Audio intent: Crisp build-up groove under focused industrial curiosity.
Audio-coupled idea: `drop_001` on hook arrival, `impactSoft_medium_001` as warehouse locks in.
Music: `happy-beats-business-moves-vol-12-by-ende-dot-app.mp3` (`0.34` volume).
Transition mood: clean cut + subtle slide → Scene 2

### Scene 2 — Deterministic Allocation Queue — 4.92s (3.82s – 8.74s)
Shows the real `Home.jsx` Live Allocation Queue & `AllocationCenter` rules for `Pressure Gauge Pro (GAUGE-P300)` (`40 on hand`). Top rule pill shows `Priority > Promised Date > Order Timestamp`. Three order rows enter sequentially and their bars animate deterministically:
- `Charlie · Order #103 (HIGH)` → `30/30` bar fills emerald `#4ADE80` → `Fulfilled 30/30`
- `Alice · Order #101 (HIGH)` → `0/25` bar pulses coral `#FF7A7A` → `Deferred 0/25 (min 15)`
- `Bob · Order #102 (MEDIUM)` → `0/20` bar pulses coral `#FF7A7A` → `Deferred 0/20 (no partial)`
Bottom strip locks: `Deterministic resolution • Zero over-allocation`.
Sequential/interaction: Staggered 3 rows with animated progress bar fills and live counter (`40 → 10` remaining stock).
Audio intent: Methodical mathematical precision leading into the main music drop.
Audio-coupled idea: `impactSoft_medium_004` at scene start (`3.82s`), `card-slide-1` on queue reveal, `drop_002` when Charlie's 30/30 fills.
Transition mood: crisp cut on strong beat (`8.74s`) → Scene 3

### Scene 3 — Governed AI Priority Co-Pilot — 4.37s (8.74s – 13.11s)
Hits right on the music's main drop (`8.74s`). Left headline: `"AI Recommends. Rules Validate. Humans Approve."`. Right shows an OrderWise `AIRecommendations` review card for `GAUGE-P300` order notes: extracts context note quote (`"Plant turbine pressure line maintenance scheduled Friday — priority delivery requested."` — clearly framed as illustrative order notes), Groq `llama3-70b-8192` badge suggests `HIGH / CRITICAL` priority, with `[ Human Approval Gate ]`. An animated cursor moves smoothly onto the red `Approve Priority` button, clicks it (`11.20s`), and the status flips to `✓ Approved & Audited`.
Sequential/interaction: Simulated cursor glide + click press + button scale bounce + audit seal stamp.
Audio intent: Confident rhythmic drop paired with satisfying governance click.
Audio-coupled idea: `impactSoft_medium_001` at `8.74s` drop, `click_003` at cursor click (`11.20s`), `bong_001` on audit approval badge.
Transition mood: clean slide → Scene 4

### Scene 4 — Zero-Mutation Simulation Lab — 4.36s (13.11s – 17.47s)
Header badge: `Simulation Lab • In-Memory Sandbox (Zero live mutation)`. Shows scenario selector: `Inventory Receipt Surge: +50 units on GAUGE-P300` (`40 → 90 On Hand`). Side-by-side Before/After diff card animates `Alice (Order #101): Deferred → Fulfilled 25/25` and `Bob (Order #102): Deferred → Fulfilled 20/20` turning emerald `#4ADE80`, while bottom KPI strip highlights `94.2% Overall Fill Rate`, `15 Active Catalog Items`, and `1 Critical Alert Resolved`.
Sequential/interaction: `+50` stock pill clicks/toggles on, diff rows flip status badges one by one, KPI metrics count up cleanly.
Audio intent: Uplifting momentum as bottlenecks clear.
Audio-coupled idea: `drop_001` on `+50` sandbox activation (`14.20s`), `card-slide-1` on diff flip.
Transition mood: clean cinematic push → Scene 5

### Scene 5 — Grand Finale — 4.53s (17.47s – 22.00s)
Scene clears into centered OrderWise logo mark (`logo-icon.png`) over breathing crimson volumetric halo and animated waves. Display headline slams in cleanly: **"Allocate Smarter."** **"Fulfill What Matters."** (`17.47s` strong cue), followed by `"A unified platform for procurement, inventory, and order fulfillment"` and three crisp capability pills (`Deterministic Rules`, `Human-Governed AI`, `Real-Time Simulations`). Settles cleanly for a 3-second readable hold while music gently fades out.
Sequential/interaction: Logo + hero headline land on `17.47s` strong beat, 3 pills stagger on `18.56s` beat, full frame holds through `22.00s`.
Audio intent: Authoritative, clean brand resolution with soft fade out.
Audio-coupled idea: `impactBell_heavy_000` at `17.47s`, music fades out `20.8s → 22.0s`.
Transition mood: soft fade out

**Music mood for this video:** polished
**Audio summary:** Steady industrial electronic groove (`109.96 BPM`) builds through the scarcity hook, drops cleanly at `8.74s` into the AI governance & simulation payoff, and resolves under a resonant finale bell before fading out cleanly.
