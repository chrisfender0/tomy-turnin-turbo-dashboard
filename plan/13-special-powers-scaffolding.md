# Session 13 — Special Powers Scaffolding (no behavior)

## Goal

All the plumbing for Special Powers mode, with **zero gameplay change**. Toggling powers on runs an
identical game. Real powers are later, separate sessions.

## Depends on

Sessions 8, 10.

## Why scaffold first

The user's direction: "Special powers will be just a placeholder at first." This is exactly how
`memory-card-matching` sequenced it (session 10 scaffolding → 10.1 selector → 10.2 plumbing →
10.2.x one session per power), and that sequencing worked — each real power became a small,
independent, low-risk session. Copy the architecture.

## Architecture

- `src/game/powers/PowerBase.js` — base class defining every hook as a no-op:

  ```
  onRunStart(ctx)
  onLaneChange(ctx, direction)
  onNearMiss(ctx, obstacle)
  onObstaclePassed(ctx, obstacle)
  onCollision(ctx, obstacle)   // may veto the crash — this is the interesting one
  onTick(ctx, dt)
  onRunEnd(ctx, summary)
  ```

  `ctx` exposes a **deliberately narrow** surface: current speed, score, player lane, active
  obstacle list, and mutators (`adjustScore`, `setSpeedMultiplier`, `forceLane`, `vetoCollision`,
  `spawnEffect`). Powers never touch three.js objects or the DOM directly. Getting this boundary
  right now is the whole value of the session.

- `src/game/powers/NoOpPower.js` — extends `PowerBase`, overrides nothing.
- `src/game/powers/registry.js` — id → `{ id, name, description, icon, PowerClass }`. Every entry
  currently points at `NoOpPower`.
- **Hook call sites** in `GameController` / `CollisionSystem` / `SpeedController`, invoked
  unconditionally (the no-op power is always installed in Regular mode, so there is only one code
  path — no `if (powersEnabled)` branches scattered through the game loop).

## Shared state to start tracking now

Things future powers will almost certainly want, cheap to track, painful to retrofit:

- `nearMissStreak`, `laneChangeCount`, `timeInCurrentLane`
- `obstaclesPassedByType`
- `distanceSinceLastNearMiss`

## Session/UI plumbing

- `GameSession` carries `powersEnabled` and `selectedPowerId`.
- The setup toggle (session 10) already sets `powersEnabled`; here it also reveals an empty
  `#power-selector-slot` placeholder, mirroring `memory-card-matching`'s markup, ready for a future
  selector session.
- Leaderboard entries record `powersEnabled` and `powerId` so the two modes can be separated later
  without a data migration.

## Files touched

`src/game/powers/PowerBase.js`, `NoOpPower.js`, `registry.js` (all new),
`src/game/GameController.js`, `src/game/GameSession.js`, `index.html`, `src/main.js`.

## Done when

- Powers ON and powers OFF produce identical gameplay, verified side by side.
- Every hook fires at the right moment (verify with a temporary logging power).
- Leaderboard entries record the mode.
- No performance regression — hooks on a no-op power must be effectively free.

## Follow-up sessions (not now)

`13.1` power selector carousel · `13.2` icon generation + shared power plumbing ·
`13.2.x` one session per real power.
