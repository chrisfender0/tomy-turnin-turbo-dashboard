# Session 15 — Polish

## Goal

The pass that makes it feel like a 1983 dashboard toy rather than a tech demo. Everything here is
individually optional — cherry-pick by impact.

## Depends on

Everything playable (1–11).

## Speed feel — highest impact first

1. **Camera FOV widening** with `speedFactor` (subtle — 5–8° total). Nothing else is this cheap or
   this effective.
2. **Speed streaks** — particles/lines at the road edges, density and length scaled by speed.
3. **Screen shake** — a light constant tremor at high speed, a sharp jolt on impact.
4. **Side scenery** — poles, signs, and lights streaming past via `Road.addSideElement()` from
   session 2. Peripheral motion is most of the perceived speed.
5. **Motion blur on obstacles** — a stretched/ghosted trail on the fastest types only.

## Retro treatment

- Slight scanline or CRT-curvature overlay on the 3D canvas only (never the menus), behind a config
  flag. Keep it subtle — heavy CRT effects age badly and hurt legibility on small screens.
- Warm glow/bloom on lane markers and headlights.

## Dashboard bezel (D-007 — stretch, config-flagged)

A chunky plastic dash frame around the play area with analog speedometer and tach gauges as the HUD,
drawn procedurally per session 3's rules. Behind `SHOW_BEZEL` in `config.js`, **off by default** —
vertical space is the scarcest resource on a portrait phone and the road needs it. Build it, look at
it on a real phone, and decide with the flag rather than in the abstract.

## Transitions & feedback

- Countdown "3 · 2 · 1 · GO" before a run starts, with the engine revving.
- Screen fade between overlays and gameplay.
- Lane-edge bump animation when the player tries to move past the outer lane (session 4's no-op).
- Result screen count-up and confetti, ported from `memory-card-matching`.

## Performance guardrails

Every effect here costs frames. Profile on a real mid-range phone after each addition, and cut
anything that drops the game below 60fps — a smooth game at 60fps beats a pretty one at 45.

## Files touched

`src/scene/*`, `src/assets/effectsArt.js`, `src/style.css`, `src/config.js`.

## Done when

- The sense of speed at `speedFactor = 0.9` is dramatically greater than at `0.1`.
- 60fps holds on a mid-range phone with everything enabled that's staying enabled.
