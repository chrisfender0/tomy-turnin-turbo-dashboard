# Session 11 — In-Game HUD & Result Screen

## Goal

What the player reads while driving, and what they see when they crash.

## Depends on

Sessions 9 (scoring), 10 (screens + storage), 12 (design system).

## HUD

Ported `.hud` bar, `pointer-events: none` except the menu button.

- **Score** — counts up, tabular numerals so it doesn't jitter.
- **Speed** — derived from `SpeedController.speed`, displayed as a plausible MPH/KM/H figure rather
  than raw world units. It's a dashboard game; the number should feel like a speedometer.
- **Distance** — optional secondary readout.
- **Menu button** — pauses the run and returns to landing (confirm if a run is in progress).
- **Near-miss streak popup** — reuse the popup + keyframe animation ported from
  `memory-card-matching`.
- **Wrong-way lane warning** — the brief directional flash required by session 7.4.

Keep the HUD to three values maximum. At speed, on a phone, nobody reads a fourth.

## Result screen

Shown after the crash sequence resolves, using the ported `.screen` layout.

- Title — "Crashed!" with the cause from `crashedInto` ("Hit by a wrong-way driver"), which makes
  each ending feel specific.
- Big **score**, with a count-up animation.
- Secondary stats: distance, time survived, top speed, near misses.
- "New best!" callout when the score tops the leaderboard — port the celebratory styling and
  confetti canvas from `memory-card-matching`'s Result screen.
- **Play Again** (same player, same mode, straight into a run) and **Menu** (back to landing).
- Saves the entry via `addScore()` before rendering, so the leaderboard is current on return.

## Files touched

`src/ui/hud.js`, `src/ui/screens/Result.js` (both new), `index.html`, `src/style.css`,
`src/main.js`.

## Done when

- The HUD is legible at speed on a phone and never overlaps the arrow controls or the safe areas.
- Every run ends on the Result screen with correct stats, and the score is saved exactly once.
- Play Again starts a clean run — no leaked obstacles, score, or speed state from the previous one.
