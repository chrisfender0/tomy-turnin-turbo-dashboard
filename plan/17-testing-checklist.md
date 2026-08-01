# Session 17 — Testing Checklist & Release Prep

## Goal

A manual pass that catches what unit tests wouldn't, plus the README.

## Depends on

Everything.

## Device / viewport matrix

Test on each: small phone (iPhone SE class), large phone, tablet, desktop browser.

- Portrait and landscape, and rotating mid-run.
- Safe areas: notch/dynamic island and home indicator never overlap the HUD or arrow buttons.
- No page scroll, rubber-band, pull-to-refresh, double-tap zoom, or text selection at any point.
- On-screen keyboard on the setup screen doesn't break layout or hide the Play button.

## Gameplay

- Full run start → crash → result → play again → menu, with no state leaking between runs.
- Each obstacle type, individually: appears, moves correctly, collides correctly, despawns.
- 5-minute survival run (collisions off) — no memory growth, no pool growth, no frame decay.
- Fairness audit: log any frame where all three lanes are impassable within one reaction window.
  Target is zero occurrences.
- High-speed reaction check: at `speedFactor = 0.9`, every spawn is still dodgeable by a player
  reacting at ~0.8s.

## Data

- First run empty states everywhere.
- Player dropdown appears only after a player exists; new name over a selected one saves correctly.
- Leaderboard sorts, caps at 20, survives reload, and records mode.
- Reset Data clears everything including the roster and mute setting.
- Corrupted `localStorage` (hand-edit a key to garbage) degrades gracefully instead of white-screening.

## Performance

- 60fps sustained on a mid-range phone at maximum speed with maximum obstacles.
- No allocation during a run (record a profile, confirm a flat heap sawtooth from GC only).
- Bundle size sane; three.js is the bulk of it.

## Release

- `README.md`: what it is, live URL, stack, run/build instructions, how to play, project structure,
  deployment notes. Mirror `memory-card-matching`'s README structure.
- Confirm `plan/` docs match what was actually built, and that `DECISIONS.md` captures every
  divergence (per `CLAUDE.md`). **This is a release blocker, not a nicety.**

## Done when

- The matrix above passes, the README is accurate, and the deployed build is verified on a phone.
