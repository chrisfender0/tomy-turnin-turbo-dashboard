# Session 14 — Audio

## Goal

The engine drone that rises with speed, plus impact and near-miss cues. All synthesized — no audio
files (see `CLAUDE.md`).

## Depends on

Sessions 6, 8.

## Approach

Web Audio API only. `src/audio/sfx.js` exposing a small API (`start()`, `stop()`, `setSpeed(f)`,
`play(name)`, `setMuted(bool)`) — port the module shape from `memory-card-matching/src/audio/sfx.js`.

- **Engine** — a continuous oscillator (sawtooth + a detuned second voice through a lowpass)
  whose frequency and filter cutoff track `speedFactor`. This one sound does most of the work; the
  original toy's whole personality was its engine noise.
- **Near miss** — short filtered noise whoosh, panned to the side the obstacle passed on.
- **Wrong-way horn** — approaching tone with a pitch drop as it passes (a manual Doppler ramp is
  ~6 lines and sells the effect completely).
- **Crash** — noise burst + fast lowpass sweep, plus an abrupt engine cut.
- **UI tick** — very short click on button presses.

## Rules

- **Never create an `AudioContext` before a user gesture** — create or resume it on the first tap
  (mobile browsers require this and will silently fail otherwise).
- Mute toggle persisted to `ttd.muted` (add it to `STORAGE_KEYS`).
- Suspend the context when the tab is hidden (`visibilitychange`).
- Every sound is optional: if audio fails to initialize for any reason, the game must run silently
  with no errors. Audio is never on the critical path.

## Files touched

`src/audio/sfx.js` (new), `src/main.js`, `src/ui/hud.js` (mute control),
`src/storage/leaderboard.js` (`STORAGE_KEYS`).

## Done when

- The engine pitch rises audibly and smoothly across a full run.
- Audio starts correctly on iOS Safari after the first tap.
- Muting is instant, persists across reloads, and silences everything.
