# Session 9 — Scoring

## Goal

A score that rewards the thing the game is about: surviving at speed.

## Depends on

Sessions 6, 8.

## Formula

The original rewarded distance travelled and gave more points for higher speed. Keep that spirit:

- **Distance points** — accrue continuously: `score += distance travelled × speedMultiplier × dt`,
  where `speedMultiplier` scales from 1× at `BASE_SPEED` to `MAX_SCORE_MULTIPLIER` (~3×) at
  `MAX_SPEED`. Surviving fast is worth vastly more than surviving slow, which is the whole point.
- **Near-miss bonus** — flat `NEAR_MISS_POINTS` per near miss, multiplied by the current speed
  multiplier. Encourages threading gaps instead of camping the empty lane.
- **Near-miss streak** — consecutive near misses with no gap longer than `STREAK_WINDOW_SECONDS`
  stack a small escalating bonus, shown as a popup. Port the popup pattern and its CSS animation
  from `memory-card-matching` (the "perfect match" streak popup) rather than writing a new one.
- Score is displayed rounded, but tracked as a float internally.

## Anti-camping note

A player who sits in one lane and gets lucky should not out-score an aggressive one. If playtesting
shows camping is optimal, the near-miss weighting is too low — retune and log it in `DECISIONS.md`.

## Config additions

`MAX_SCORE_MULTIPLIER`, `NEAR_MISS_POINTS`, `STREAK_WINDOW_SECONDS`, `STREAK_BONUS_STEP`.

## Files touched

`src/game/ScoreController.js` (new), `src/game/GameController.js`, `src/config.js`.

## Done when

- Score climbs visibly faster late in a run than early, at the same apparent effort.
- Near-miss popups fire, stack, and reset correctly.
- The run summary payload carries the final score plus `nearMisses` and `topSpeed`.
