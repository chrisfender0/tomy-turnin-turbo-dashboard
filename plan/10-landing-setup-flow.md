# Session 10 — Landing, Leaderboard & Setup Flow

## Goal

Everything before the car moves: the landing screen with the leaderboard and a Play button, and the
setup screen with name entry (including a dropdown of existing players), and the Special Powers
toggle.

## Depends on

Sessions 8 (a run can end), 12 (design system ported).

## Screen 1 — Landing (first thing shown on load)

- Title/logo.
- **Leaderboard**: top scores, rank / name / score / date, plus a small mode badge (Regular vs
  Special Powers). Friendly empty state — "No scores yet — be the first!" — on first run.
- **Play** button → setup screen.
- **Reset Data** link button → confirmation modal → clears every `ttd.` key and re-renders the
  empty state. Port the modal wholesale from `memory-card-matching`.

## Screen 2 — Setup

Header: **"Please enter your name"**.

- **Name input** — text field, trimmed, max 20 chars, non-empty required. Play stays disabled
  until valid.
- **Existing-player dropdown** — *only rendered if at least one player has been saved before.*
  Selecting a name fills the input; the user can still type a new name instead. Two ways into the
  same field, one source of truth (the input's value is what gets used).
  - Implementation: a native `<select>` is the right call — it gets the OS picker on mobile for
    free, is accessible, and needs no custom scroll/dismiss logic. Style it to match `.field input`.
  - The list is the distinct player names from `ttd.players`, most-recently-played first, capped at
    ~10 with the current/last-used name preselected.
  - Include a "— New player —" option that clears the input and focuses it.
- **Special Powers toggle** — the exact ported `.toggle` component. Off by default. It selects the
  game mode; the actual power behavior is a no-op placeholder until session 13.
- **Play** button — disabled until the name is valid. On tap: persist the name to `ttd.players` and
  `ttd.lastName`, then start the run with `{ name, powersEnabled }`.

## Storage — `src/storage/leaderboard.js`

All keys prefixed `ttd.` and listed in an exported `STORAGE_KEYS` array so Reset Data stays a full
reset.

- `ttd.leaderboard` — array of
  `{ name, score, distance, durationSeconds, topSpeed, nearMisses, date, powersEnabled, powerId }`,
  sorted by score desc, capped at 20.
- `ttd.players` — array of `{ name, lastPlayed }`, most recent first, capped at 10. This backs the
  dropdown.
- `ttd.lastName` — last used name, prefills the input.

Guard every read with try/catch and a default, and merge an `ENTRY_DEFAULTS` object over loaded
entries so fields added later don't break old saves — copy this pattern from
`memory-card-matching/src/storage/leaderboard.js`, it already handles exactly this.

API: `getLeaderboard()`, `addScore(entry)`, `getPlayers()`, `addPlayer(name)`, `getLastName()`,
`setLastName(name)`, `resetAllData()`.

## Implementation notes

- Screens are HTML/CSS overlays toggled through the ported `screenManager`. No router.
- Shared per-run state lives in a small `GameSession` object (`{ playerName, powersEnabled,
  selectedPowerId }`) — one place for later sessions to read from.
- Test with the on-screen keyboard open: the setup screen must stay scrollable and the Play button
  reachable.

## Files touched

`src/storage/leaderboard.js`, `src/ui/screens/Landing.js`, `src/ui/screens/Setup.js`,
`src/game/GameSession.js` (all new), `index.html`, `src/style.css`, `src/main.js`.

## Done when

- Cold load shows the landing screen with a correct empty state, and a populated board after runs.
- The dropdown is absent on first run and appears once a player exists, and picking a name fills
  the input.
- A new name typed over a selected one is what actually gets saved.
- Reset Data clears everything and the dropdown disappears again.
- Refreshing preserves the leaderboard, the player roster, and the last-used name.
