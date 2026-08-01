# Session 5 — Input Controls

## Goal

One input module that turns arrow taps, swipes, and key presses into exactly two calls:
`moveLeft()` and `moveRight()`.

## Depends on

Session 4.

## Controls (D-005)

- **On-screen left/right arrows — primary.** Two large buttons pinned to the bottom corners of the
  screen, inside the safe-area insets, sized for a thumb (min 64×64 CSS px of hit area, visually
  can be smaller). They are the canonical control and must work one-handed in portrait.
- **Horizontal swipe** anywhere on the road area — a swipe past `SWIPE_THRESHOLD_PX` fires one lane
  change in that direction. One swipe = one lane, never two.
- **Desktop arrow keys / A and D** — same calls. Exists mainly so the game is testable on a laptop.

## Tasks

- `src/game/InputController.js`: attaches listeners, exposes `enable()` / `disable()`, emits
  `left` / `right` through `Emitter`. It must not know what a car is — `main.js` wires the events to
  `PlayerCar`.
- Use pointer events (`pointerdown`/`pointermove`/`pointerup`) so mouse and touch share a path.
- `preventDefault()` on touch to kill double-tap zoom and scroll; buttons get
  `touch-action: manipulation`.
- Input is disabled during the crash sequence and whenever a screen overlay is visible.
- Arrow button markup lives in `index.html` with the other overlays; style it in `src/style.css`
  consistently with the ported design system (session 12). Semi-transparent so it doesn't fight the
  road art.
- Add `SWIPE_THRESHOLD_PX` to `src/config.js`.

## Accessibility / feel notes

- Buttons need a visible pressed state and should repeat-fire only on a fresh press (no hold-repeat).
- Both arrow buttons and the swipe surface must remain responsive while a lane change is animating —
  the input is queued at most one deep, not dropped.

## Files touched

`src/game/InputController.js` (new), `index.html`, `src/style.css`, `src/config.js`, `src/main.js`.

## Done when

- All three input methods change lanes on a real phone and a desktop browser.
- No zoom, scroll, text selection, or context menu is triggerable during a run.
- Rapid alternating input never desyncs the car from its lane index.
