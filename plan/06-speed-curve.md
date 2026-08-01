# Session 6 — Time → Speed Curve

## Goal

The single number the whole game reads from: current world speed, rising with elapsed run time so
the car "picks up speed" and everything rushes past faster.

## Depends on

Sessions 2, 4.

## Tasks

- `src/game/SpeedController.js`, owning:
  - `elapsed` — seconds since the run started.
  - `speed` — current world units/second.
  - `speedFactor` — normalized `0..1` progress from base to max speed, for UI and effects to read.
- **The curve.** Start with an asymptotic ramp rather than a linear one, so it accelerates
  noticeably early and then creeps, which lets the run continue indefinitely without becoming
  literally unplayable in 90 seconds:

  ```
  speed = MAX_SPEED - (MAX_SPEED - BASE_SPEED) * Math.exp(-elapsed / SPEED_TAU)
  ```

  `BASE_SPEED` = comfortable starting pace, `MAX_SPEED` ≈ 3–4× that, `SPEED_TAU` ≈ 45s.
  These are feel numbers — expect to retune them after the first playtest and log the change in
  `DECISIONS.md`.
- Everything that moves derives from `speed`: lane-marker scroll rate, obstacle approach velocity,
  camera FOV/height nudge, engine audio pitch, HUD speedometer.
- **Obstacle speeds are expressed relative to world speed**, never in absolute units — a "slow
  vehicle" is `0.6 × speed`, a wrong-way driver is `1.8 × speed`. This keeps every obstacle type
  scaling correctly for free as the run progresses.
- `pause()` / `resume()` / `reset()`. The curve must not advance while a screen overlay is up.
- Add `BASE_SPEED`, `MAX_SPEED`, `SPEED_TAU` to `src/config.js`.

## Tuning aid

Add a dev-only overlay (query param `?debug=1`) printing `elapsed`, `speed`, `speedFactor`, and
live obstacle count. You will want this in every session after this one.

## Files touched

`src/game/SpeedController.js` (new), `src/config.js`, `src/scene/Road.js`, `src/main.js`.

## Done when

- Watching the road for 2 minutes shows a clear, continuous, non-jarring acceleration.
- `speedFactor` reaches ~0.9 around the 90–120s mark with the starting constants.
- Pausing freezes the world completely; resuming does not jump.
