# Tomy Turnin' Turbo Dashboard — Mobile Remake

A mobile-first three.js remake of the 1983 Tomy Turnin' Turbo Dashboard tabletop driving game.
Dodge between three lanes as the road rushes toward you and the car keeps picking up speed.

> **Status: in progress.** Vite + three.js scaffold is up, the road is in (a receding three-lane
> road with scrolling dashed lane markers, fog, a horizon, and a chase camera), and every visual
> asset — cars, obstacles, critters, effects — is generated procedurally and cached, viewable at
> `/assets-gallery.html`. Nothing but the road is actually placed in the game scene yet. See
> [`plan/00-PLAN.md`](plan/00-PLAN.md) for the session-by-session build plan.

## Running it

```
npm install
npm run dev       # dev server at http://localhost:5173
npm run build     # production build to dist/
npm run preview   # serve the production build locally
```

## Stack

- Vanilla JS (ES modules), three.js as the only runtime dependency, Vite for dev/build.
- No UI framework — HTML/CSS overlays for menus and HUD over the WebGL canvas.
- All art and audio generated procedurally at runtime. No image, model, or sound files.
- No backend. Leaderboard, player roster, and settings live in `localStorage`.
- Auto-deployed to GitHub Pages via GitHub Actions on every push to `main`.

## Running it

```bash
npm install
npm run dev      # dev server with hot reload
npm run build    # static bundle to dist/
npm run preview  # serve the built bundle
```

## Where things are

```
CLAUDE.md        Read first. Constraints + the mandatory documentation protocol.
DECISIONS.md     Append-only decision log. Outranks every doc in plan/.
plan/00-PLAN.md  The map: stack, game spec, session list, suggested order.
plan/NN-*.md     One self-contained Claude Code session each.
src/             Game source. main.js boots three.js; config.js holds every tunable number.
src/assets/      Procedurally generated textures/geometry (road, cars, obstacles, critters,
                 effects) and the shared color palette. Dev preview: /assets-gallery.html.
```

## Working on this

Each `plan/NN-*.md` is sized to be one Claude Code session with a clear "done" condition. Sessions
run roughly in numeric order — see the suggested order in `00-PLAN.md`, which deliberately front-loads
the design-system port (12) and the deploy pipeline (16).

Before starting a session, read `CLAUDE.md`. When the implementation diverges from the plan — and it
will — log it in `DECISIONS.md` before writing the code.

## Related

The UI (dark theme, leaderboard, name entry, Special Powers toggle, screen manager) is ported from
the `memory-card-matching` repo rather than rebuilt. See `plan/12-ui-design-system.md`.
