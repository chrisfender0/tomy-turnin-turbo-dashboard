# Session 1 — Project Scaffold

## Goal

A running three.js scene in a mobile-sized viewport with a build tool in place. No game yet.

## Depends on

Nothing.

## Tasks

- `npm create vite@latest . -- --template vanilla`, then strip the template's demo files.
- `npm install three` — the only runtime dependency. `vite` is the only devDependency.
- `index.html`: mobile viewport meta
  (`width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover`),
  full-height `<body>` / `<canvas id="app">`, no scroll or bounce
  (`overflow: hidden`, `touch-action: none`, `overscroll-behavior: none`).
- `src/main.js`: `THREE.Scene`, `THREE.PerspectiveCamera`, `THREE.WebGLRenderer({ antialias: true })`,
  `setPixelRatio(Math.min(devicePixelRatio, 2))`, sized to `innerWidth/innerHeight`.
  Perspective, not orthographic — the road needs a real vanishing point (D-001).
- `src/config.js`: the single home for every tunable number in the game. Seed it with
  `LANE_COUNT: 3` and a placeholder `BASE_SPEED`. Every later session adds to this file.
- `src/utils/Emitter.js`: ~20-line pub/sub (`on`, `off`, `emit`). Port it from `memory-card-matching`.
- Resize handler on `resize` and `orientationchange`: update camera aspect + `updateProjectionMatrix()`
  and renderer size.
- Render loop via `requestAnimationFrame` using `THREE.Timer` for delta time, drawing a placeholder
  box so the pipeline is visibly working.
- `.gitignore`: `node_modules`, `dist`, `.DS_Store`.
- `.claude/launch.json` with `dev` (port 5173, autoPort) and `preview` (port 4173, strictPort)
  configurations — copy the shape from `memory-card-matching`.

## Files touched

`package.json`, `index.html`, `src/main.js`, `src/style.css`, `src/config.js`,
`src/utils/Emitter.js`, `vite.config.js`, `.gitignore`, `.claude/launch.json`.

## Done when

- `npm run dev` renders a three.js scene that resizes correctly on rotation with no page scroll or
  rubber-band on mobile Safari and Chrome.
- `npm run build` produces `dist/` with no errors and `npm run preview` serves it.

## Implementation notes

- Built as planned: `three@0.180.0`, `vite@7.3.6`. Verified in-browser at a 375×812 mobile viewport
  (rotating blue placeholder box, dark `#0e0e14` background, no scrollbars) and confirmed the
  resize handler recenters the scene correctly on a landscape resize (812×375) with zero console
  errors.
- Local Node is `22.11.0`; Vite 7's engine field wants `20.19+` or `22.12+`, so `npm install` and
  every `npm run *` print an `EBADENGINE`/version warning. Harmless (build and dev server both work
  fine) but if a future session hits a real Vite compatibility issue, upgrade Node first before
  digging elsewhere.
- The session's shell `cwd` is `plan/`, not the project root, so this repo carries **two**
  `launch.json` files: the canonical one at `.claude/launch.json` (matches the plan spec, used when
  running npm scripts from the project root) and a thin shim at `plan/.claude/launch.json` that
  does the same thing via `npm run dev --prefix ..` so the in-session browser-preview tool can find
  a dev-server config from its actual cwd. Keep both in sync if the scripts or ports ever change.
- `vite.config.js` is an empty `defineConfig({})` for now — `base` gets set to
  `/tomy-turnin-turbo-dashboard/` in session 16 (deploy).
- No git repo has been initialized yet (`package-lock.json` exists but nothing is committed) — do
  that whenever the user is ready, since `.gitignore` and the deploy workflow (session 16) both
  assume one.

## Implementation notes

Built as specified. Details a later session might trip over:

- Versions installed: `three@^0.180.0`, `vite@^7.0.0`. `package.json` name is
  `tomy-turnin-turbo-dashboard`, which is also the assumed GitHub repo name — session 16's Vite
  `base` path must match it exactly.
- `vite.config.js` is deliberately an empty `defineConfig({})` for now. The GitHub Pages `base`
  path is set in session 16, not here; setting it early breaks local dev paths for no benefit.
- The render loop uses `THREE.Timer` (not a raw `Date.now()` delta) — it handles tab-visibility
  pauses correctly, so later sessions should keep using it rather than rolling their own clock.
- `Emitter.on()` returns an unsubscribe closure as well as supporting `off(event, handler)`.
  Prefer the returned closure for teardown; it's harder to get wrong.
- The placeholder is a rotating box in the primary accent color (`0x4f8ef7`). Session 2 removes it.
- `src/style.css` currently holds only the reset + no-scroll/no-bounce rules. The full design system
  arrives in session 12 (ported from `memory-card-matching`) — don't grow this file ad hoc before then.
- `node_modules` is installed for the host platform. Building inside a Linux container against a
  Windows-installed `node_modules` fails on rollup's native binary; reinstall per platform rather
  than committing either.
