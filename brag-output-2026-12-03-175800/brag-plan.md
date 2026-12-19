# Brag Plan: OrderWise (White / Light Theme + Voiceover)

## What is this app?
OrderWise is an AI-assisted priority-based inventory allocation and supply intelligence platform that resolves competing customer orders across scarce inventory using deterministic business rules, human-approved AI priorities, and zero-mutation what-if simulations.

## The angle
**"75 units ordered. Only 40 in stock."**
In crisp bright daylight industrial clarity (OrderWise's authentic Light Mode `#F7F7F8` / `#FFFFFF` / `#C62828`), narrate and animate the real scarcity dilemma: how deterministic sorting replaces spreadsheet guesswork, how AI flags urgent context without bypassing human approval, and how restocks are tested in memory before touching production inventory.

## Hook (first 4.10 seconds)
- **Voiceover (`0.35s – 3.60s`):** *"Seventy-five units ordered. Only forty in stock."*
- **Visual:** Clean bright `#F7F7F8` engineering canvas with subtle `rgba(0,0,0,0.04)` grid, soft `#E50914` ambient wash, crimson mesh ribbons, and OrderWise's Light-Theme **30° Isometric 3D Warehouse SVG** (`#EDEDF0` / `#D4D4D8` slab + red priority crates).
- **Text:** `"75 units ordered."` `"Only 40 in stock."` `"Who gets fulfilled?"`

## Key moments (the middle)
1. **Deterministic Allocation Queue (`4.10s – 11.45s`):**
   - Voiceover: *"OrderWise replaces spreadsheet guesswork with deterministic math — sorting orders by priority, promise date, and arrival."*
   - Live Allocation Queue (`Pressure Gauge Pro · GAUGE-P300`) resolves `Charlie · #103 (Fulfilled 30/30)`, `Alice · #101 (Deferred 0/25, min 15)`, `Bob · #102 (Deferred 0/20, no partial)` while stock counter counts `40 → 10`.
2. **Governed AI Co-Pilot (`11.45s – 15.35s`):**
   - Voiceover: *"AI flags urgent context, humans hold the final approval,"*
   - Groq Llama-3 assistant card extracts urgency note and waits at the governance gate until an animated cursor clicks **Approve Priority**, stamping `✓ ADMIN APPROVAL STAMPED`.
3. **Zero-Mutation Simulation Lab (`15.35s – 18.60s`):**
   - Voiceover: *"and every restock is tested in memory first."*
   - In-memory Sandbox (`+50 units` Inventory Receipt Surge on `GAUGE-P300`: `40 → 90 units`) flips Alice & Bob from `Deferred` to `Fulfilled (75/75)` beside real catalog KPIs (`94.2% Fill Rate`, `15 items`, `1 critical alert`).

## Outro / punchline (`18.60s – 24.00s`)
- **Voiceover (`18.68s – 22.28s`):** *"OrderWise. Allocate smarter. Fulfill what matters."*
- Centered OrderWise mark on pure white elevated card over subtle crimson atmospheric glow, landing on **"Allocate Smarter. Fulfill What Matters."** and three capability pills.

## User flow worth showing
**Entry** (75 requested vs 40 on-hand competition on `GAUGE-P300`) → **Key Action** (Deterministic sorting + human-approved AI priority + in-memory `+50` restock simulation) → **Result** (Full explainability and `75/75` simulated fulfillment with zero live mutation).

## Voiceover script
```text
Seventy-five units ordered. Only forty in stock. OrderWise replaces spreadsheet guesswork with deterministic math, sorting orders by priority, promise date, and arrival. AI flags urgent context, humans hold the final approval, and every restock is tested in memory first. OrderWise. Allocate smarter. Fulfill what matters.
```
- **Provider:** Kokoro-82M via `npx hyperframes tts --voice af_heart`
- **Generated WAV duration:** `21.93s` (`data-start="0.35"`, ends at `22.28s`)

## Tone
- Preset: `polished`
- Creative direction: Crisp daylight industrial SaaS — bright `#F7F7F8` porcelain canvas, high-contrast `#0A0A0A` ink, pure `#FFFFFF` cards, sharp `#C62828` crimson accents, warm voice-led cadence.
- Interpretation: Scene boundaries flex directly to `voiceover.wav` sentence pauses so visuals land with spoken phrases rather than rushing ahead.

## Format: landscape — 1920x1080
## Duration: 24.0s

## Visual identity (from OrderWise `:root[data-theme="light"]`)
- Background: `#F7F7F8` (`--bg`)
- Card Surface: `#FFFFFF` (`--s`), Elevated `#F1F1F3` (`--s2`), Border `#E4E4E7` (`--bd`)
- Primary Text: `#0A0A0A` (`--t`), Secondary Text: `#52525B` (`--t2`)
- Accent: `#C62828` (crimson), `#E53935` (bright crimson)
- Status colors: Fulfilled `#15803D`, Partial `#B45309`, Deferred `#DC2626`
- Display font: `Manrope`, Body font: `Inter`, Mono font: `IBM Plex Mono`

## Share copy (draft)
75 units ordered. Only 40 in stock. OrderWise solves competing order allocation with deterministic business rules, human-approved AI priorities, and zero-mutation simulations.

## Audio direction
- Role: Voice-led narrative (`af_heart` @ volume `1.0`) supported by a ducked clean electronic bed (`vol-12` at `0.13` during speech, swelling briefly to `0.22` after speech ends before `1.1s` fade-out) and tasteful low-HF UI SFX.
- Music: `happy-beats-business-moves-vol-12-by-ende-dot-app.mp3` (109.96 BPM)
- Music treatment: Ducked to `0.13` across `0.00s – 22.28s` for crystal-clear voiceover intelligibility, gentle rise after voice finishes, `1.1s` fade-out to `24.00s`.
- Music cue guidance: Precomputed cue preset `happy-beats-business-moves-vol-12-by-ende-dot-app.music-cues.json`; scene 5 logo hits on `18.56s` strong cue (`0.99`), queue resolution aligns cleanly across `4.39s / 4.91s / 8.74s` strong beats, and voice pauses govern scene cuts.
- Audio-reactive treatment: Subtle — gentle halo opacity pulse tied deterministically to strong musical beats without distracting from white-theme legibility.
- SFX posture: Sparse, clean, low/medium HF risk at `0.38–0.48` volume (`drop_001`, `drop_002`, `card-slide-1`, `click_003`, `bong_001`, `impactSoft_medium_001`, `impactBell_heavy_000`) so they stay well under the voiceover.
- Restraint rule: Voiceover clarity is #1; music stays ducked (`0.13`) and SFX stay subtle (`<=0.48`) while speech is active.
