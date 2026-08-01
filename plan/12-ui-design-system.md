# Session 12 — UI Design System (ported from memory-card-matching)

## Goal

Bring over the already-built UI language from the `memory-card-matching` repo so every screen in
this game looks like it belongs to the same family. **Do this before building the screens**
(sessions 10 and 11), not after.

## Depends on

Session 1.

## Why

The user has already implemented and refined this UI once. Rebuilding it invites drift.
Port it verbatim, then add only what this game genuinely needs.

## What to port, as-is

From `memory-card-matching/src/style.css`:

- **Color tokens** — background `#0e0e14`, surface `#1a1a24`, deep surface `#14141c`,
  border `#33384a`, primary `#4f8ef7`, success `#43d17a`, danger `#d64545`, text `#eee`,
  muted `#888`/`#999`, dim `#666`.
- **Type** — `-apple-system, BlinkMacSystemFont, system-ui, sans-serif`. `.logo` 26px/700,
  `h2` 18px/600.
- **`.screen` / `.screen-content`** — fixed inset overlay, `100dvh`, `max-width: 420px` centered
  column, `gap: 20px`, safe-area-aware padding, `[hidden] { display: none }`.
- **Buttons** — `.btn`, `.btn-primary`, `.btn-primary:disabled`, `.btn-secondary`, `.btn-danger`,
  `.btn-link`. 12px radius, 16px padding, 17px/600 text, `touch-action: manipulation`.
- **Leaderboard** — `.leaderboard`, `.leaderboard-list`, `.leaderboard-row` grid,
  `.lb-rank`, `.lb-name`, `.lb-score`, `.lb-date`, `.empty-state`.
- **Fields** — `.field`, `.field input` (1px `#33384a` border, 10px radius, 16px font so iOS
  doesn't zoom on focus), `.field input:focus` outline.
- **Toggle** — `.toggle-field`, `.toggle`, `.toggle-track`, `.toggle-thumb` and the
  `input:checked` rules. This is the Special Powers toggle; take it exactly as-is.
- **Modal** — `.modal-overlay`, `.modal`, `.modal-actions` (used by Reset Data confirmation).
- **HUD** — `.hud`, `.hud-stat`, `.hud-label`, `.hud-menu-btn`, and the
  `pointer-events: none` on the bar with `pointer-events: auto` on the button.

Also port the **screen manager** (`src/ui/screenManager.js` — `registerScreen(name, api)` /
`showScreen(name)`, each screen exposing `{ show(), hide() }`) and the `Emitter` util. Both are
tiny and already proven.

## What to add for this game

- `.lane-arrows`, `.lane-arrow` — the bottom-corner control buttons (session 5). Semi-transparent
  over the road, safe-area inset, min 64px hit area, visible pressed state.
- `.hud-speed` — speedometer readout, styled as an existing `.hud-stat`.
- A `.lb-mode` badge reusing `.lb-level`'s pill styling, to show Regular vs Powers on a leaderboard
  row.

## What NOT to do

- Don't restyle the ported components to match the retro road art (D-004). Menus stay modern dark;
  the retro treatment lives in the 3D scene only.
- Don't add a CSS framework, preprocessor, or CSS-in-JS. One `style.css`, same as the other repo.

## Files touched

`src/style.css`, `src/ui/screenManager.js`, `src/utils/Emitter.js`, `index.html` (screen skeletons).

## Done when

- Placing a landing screen skeleton side-by-side with `memory-card-matching`'s is visually
  indistinguishable in spacing, color, and type.
- All ported class names are unchanged, so fixes can be copied between the two repos in either
  direction.
