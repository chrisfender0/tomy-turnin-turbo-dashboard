# Session 7 — Obstacle System & Spawn Director

## Goal

The machinery every obstacle type plugs into: a base class, an object pool, and a spawn director
that decides what appears where and when — and, critically, guarantees the player always has a way
through.

## Depends on

Sessions 3 (art), 4 (player/lanes), 6 (speed).

## `Obstacle` base class — `src/game/obstacles/Obstacle.js`

```
laneIndex        // starting lane (crossers change it over time)
z                // world position along the road
speedFactor      // multiplier applied to SpeedController.speed
mesh             // from the asset modules
hitbox           // { halfWidth, halfDepth } in world units
active           // pooled objects are reused, never re-allocated
```

- `spawn(config)` — reset all state for reuse and place at `-SPAWN_DISTANCE`.
- `update(dt, worldSpeed)` — default motion is `z += worldSpeed * (1 - speedFactor) * dt`, i.e.
  closing velocity is the *difference* between world speed and the obstacle's own speed. A static
  block has `speedFactor = 0` and closes at full world speed; a slow vehicle at `0.6` closes at
  `0.4 × speed`; a wrong-way driver has a negative factor and closes faster than the road itself.
- `onNearMiss()` / `onHit()` hooks for scoring and effects.
- `despawn()` — return to pool when `z > DESPAWN_Z`.

## Object pool — `src/game/obstacles/ObstaclePool.js`

Pre-allocate N of each type at load. **Zero allocation during a run** — no `new`, no geometry
creation, no texture creation once the run starts. Meshes are hidden (`visible = false`) rather
than removed from the scene.

## Spawn director — `src/game/obstacles/SpawnDirector.js`

This is the actual game design, more than any individual obstacle.

- **Spawn cadence** shortens as `speedFactor` rises: interval interpolates from
  `SPAWN_INTERVAL_MAX` down to `SPAWN_INTERVAL_MIN`. Add jitter (±25%) so patterns don't feel
  metronomic.
- **Type weighting by difficulty phase.** Early run is mostly lane blocks and slow vehicles;
  crossers enter around `speedFactor > 0.25`; wrong-way drivers around `> 0.45`. Weights
  interpolate — nothing appears from nothing.
- **Fairness rules — non-negotiable, these are what make the game feel fair rather than cheap:**
  1. Never occupy all 3 lanes with an impassable set. At least one lane must be traversable at any
     given `z` band.
  2. Enforce a minimum `z` gap between consecutive spawn waves, scaled by current speed, so the
     player always has at least `MIN_REACTION_SECONDS` (~0.8s) of visible road to react. As speed
     rises, the *distance* gap must grow to hold reaction time constant. This is the single most
     important formula in the session — get it wrong and the game becomes unwinnable at high speed
     for reasons that feel arbitrary.
  3. Never spawn a blocker in a lane the player cannot reach in time given `LANE_CHANGE_MS`.
  4. Track a rolling lane-occupancy map so overlapping waves can't accidentally form a wall.
- **Wave composition**: the director spawns *waves* (1–2 obstacles across lanes), not independent
  singles. Keep a small table of hand-designed wave templates per phase and pick weighted-randomly —
  far better results than pure randomness, and much easier to tune.
- Deterministic seeding hook (`?seed=123`) so a bad wave can be reproduced while debugging.

## Config additions

`SPAWN_INTERVAL_MIN/MAX`, `MIN_REACTION_SECONDS`, `POOL_SIZE_PER_TYPE`, per-type weight tables.

## Files touched

`src/game/obstacles/Obstacle.js`, `ObstaclePool.js`, `SpawnDirector.js` (all new),
`src/config.js`, `src/main.js`.

## Done when

- A test run spawns a continuous, escalating stream of placeholder obstacles that all move,
  despawn, and get reused.
- Console/debug overlay shows a stable object count — the pool never grows mid-run.
- Playing for 3 minutes with collisions disabled never produces an impassable wall (verify by
  logging any frame where all 3 lanes are blocked within one reaction window).
