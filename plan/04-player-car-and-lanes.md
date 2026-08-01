# Session 4 — Player Car & Lane Positions

## Goal

The player's car on the road, sitting in one of three lanes, able to move between them with a
tween that feels good.

## Depends on

Sessions 2 (coordinates, road) and 3 (`carArt`).

## Tasks

- `src/game/PlayerCar.js`: wraps the mesh from `carArt`, holds `laneIndex` (0/1/2), sits at `z = 0`.
- `moveLeft()` / `moveRight()`: clamp at the edges — no wrapping, and no queuing beyond one pending
  move. Attempting to move past the edge is a no-op (session 15 may add a small nudge/bump
  animation as feedback).
- Lane-change tween: interpolate `x` toward the target lane center over `LANE_CHANGE_MS`
  (~180ms is a good starting point) with an ease-out curve. Hand-rolled easing — no tween library.
- **Bank/roll**: rotate the car slightly around Z toward the direction of travel during the change,
  settling back to level. This is most of what makes the movement feel right; don't skip it.
- Mid-tween direction reversal must be handled cleanly (retarget, don't restart from the old lane).
- `update(dt)` advances the tween. Expose `isChangingLanes` and the current world `x` so collision
  (session 8) can decide whether a car straddling two lanes is hit by either.
- Add `LANE_CHANGE_MS`, `BANK_ANGLE`, `PLAYER_Z` to `src/config.js`.

## Design note

Decide and document here whether the player is vulnerable in **both** lanes while mid-change.
Recommendation: yes, use the car's actual `x` for collision rather than its lane index — it's more
honest and punishes reckless weaving, which is the interesting decision in this game.

## Files touched

`src/game/PlayerCar.js` (new), `src/config.js`, `src/main.js`.

## Done when

- The car renders in the center lane and can be moved with a temporary debug key/button.
- Lane changes are smooth, cannot overshoot, cannot be spammed into a broken state, and reversing
  mid-change looks correct.
- The bank animation reads clearly at speed.
