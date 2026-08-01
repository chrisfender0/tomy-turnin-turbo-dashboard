# Session 8 — Collision & Game Over

## Goal

Hitting something ends the run, with a crash sequence that lands. After this session the game is
fully playable and losable.

## Depends on

Sessions 4, 6, 7 (+ any 07.x types that exist).

## Collision detection

- Simple AABB overlap in the XZ plane between the player's hitbox and each active obstacle's. No
  physics engine, no raycasting — the geometry is 3 lanes on a straight road.
- Only test obstacles within a narrow `z` band around the player (`|z| < CHECK_BAND`) — everything
  else is skipped before any math runs.
- Use the player's **actual interpolated `x`**, not its lane index, so the car is genuinely
  vulnerable in both lanes while mid-change (see session 4's design note).
- **Player hitbox is inset ~15% from the visual mesh.** Deliberately forgiving. Every arcade dodge
  game does this and players never notice except that the game feels fair.

## Near miss

- If an obstacle passes within `NEAR_MISS_DISTANCE` without a hit, emit `nearMiss` once per
  obstacle (guard with a flag — the check runs every frame).
- Feeds scoring (session 9), a spark effect, and a whoosh sound. Free tension, cheap to implement.

## Crash sequence (D-002: one hit ends the run)

1. Freeze `SpeedController` immediately.
2. Impact flash + screen shake (short, ~250ms — resist the urge to make it long).
3. Player car spins/tumbles slightly and the camera pulls back a touch.
4. Input disabled for the whole sequence.
5. After `CRASH_DURATION_MS` (~1.2s total), emit `crash` with the run summary payload.

The original's failure mode was crashing off the side of the road; this remake's is hitting an
object, but the *feel* to reproduce is that abrupt stop-everything moment.

## Run summary payload

Emitted on `crash`, consumed by scoring, the Result screen, and the leaderboard:

```
{ score, distance, durationSeconds, topSpeed, nearMisses, obstaclesPassed, crashedInto }
```

`crashedInto` is the obstacle type — the Result screen can say "Hit by a wrong-way driver", which
is worth far more than the code costs.

## Config additions

`CHECK_BAND`, `NEAR_MISS_DISTANCE`, `CRASH_DURATION_MS`, `PLAYER_HITBOX_INSET`.

## Note for later

D-002 is settled for now (one hit = game over), but the original also ended a run on running out of
fuel. If a lives system or fuel gauge is ever added, it goes here — keep the crash sequence and the
run-ending decision in separate functions so that change stays small.

## Files touched

`src/game/CollisionSystem.js` (new), `src/game/GameController.js` (new — owns the run lifecycle),
`src/game/PlayerCar.js`, `src/config.js`, `src/main.js`.

## Done when

- Every obstacle type reliably ends the run on contact, and reliably doesn't on a clean dodge.
- No false positives during lane changes at maximum speed.
- Near misses fire exactly once per obstacle.
- The crash sequence always resolves — no state where the game is frozen with no way forward.
