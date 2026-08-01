# Decision Log

Append-only. Newest at the bottom. Never edit or delete an entry — supersede it with a new one.
**This file outranks every doc in `plan/`.** If a plan doc and a decision here disagree, the
decision wins, and the plan doc should be corrected at the end of the session that noticed.

Format for new entries:

```
## D-0NN — <short title>
- **Date:** YYYY-MM-DD
- **Session:** <plan file>
- **Status:** accepted | superseded by D-0NN | open
- **Was:** <what the plan said>
- **Now:** <what we actually did>
- **Why:** <the reason, in the user's own words where possible>
- **Ripples:** <other plan docs / files this invalidates>
```

---

## D-001 — Camera is a chase view down a receding road
- **Date:** 2026-08-01
- **Session:** plan/02-road-and-camera.md
- **Status:** accepted
- **Was:** Undecided between top-down, faux-3D flat scroll, and a chase camera.
- **Now:** Perspective camera positioned slightly above and behind the player car, looking down the
  road toward a vanishing point ~45% up the screen.
- **Why:** The reference photos of the original Tomy dashboard and the Playmates Fun-To-Drive show
  exactly this: a road narrowing to a point, dashed markers streaming toward the viewer, cars as
  flat colored shapes that grow as they approach. It's also the strongest sense-of-speed per pixel
  on a portrait phone.
- **Ripples:** 02, 03, 04, 07, 08.

## D-002 — One hit ends the run
- **Date:** 2026-08-01
- **Session:** plan/08-collision-and-game-over.md
- **Status:** accepted (confirmed by user 2026-08-01)
- **Was:** Undecided between one-hit crash, 3 lives, and a fuel gauge.
- **Now:** Any collision immediately ends the run. Score is a function of distance and speed
  survived.
- **Why:** Matches the original ("crash off to either side and the game is over") and keeps the
  first playable build small. Lives and the original's fuel-gauge failure mode are both easy to
  layer on later if runs feel too punishing.
- **Ripples:** 08, 09, 11.

## D-003 — Art direction is retro-1983 dashboard
- **Date:** 2026-08-01
- **Session:** plan/03-asset-generation.md
- **Status:** accepted
- **Was:** Undecided between retro-faithful, clean modern arcade, and neon synthwave.
- **Now:** Faithful homage to the era's dashboard toys: near-black road, bright dashed lane markers,
  chunky flat saturated vehicle blocks (red / green / yellow / amber) with a soft glow, optional
  chunky plastic bezel framing the play area with analog-style gauges as the HUD.
- **Why:** User supplied reference photos of the Tomy dashboard and the Playmates Fun-To-Drive
  screen; the look is unambiguous in them.
- **Ripples:** 03, 11, 15.

## D-004 — Menus stay on the memory-card-matching dark theme
- **Date:** 2026-08-01
- **Session:** plan/12-ui-design-system.md
- **Status:** accepted
- **Was:** Implicit.
- **Now:** The retro-dashboard art direction (D-003) applies to the *game scene* only. Landing,
  Setup, and Result screens use the `memory-card-matching` dark theme verbatim — same class names,
  same tokens (`#0e0e14`, `#1a1a24`, `#33384a`, `#4f8ef7`, `#43d17a`, `#d64545`).
- **Why:** User explicitly asked to reuse the already-implemented memory-card-matching UI. Keeping
  the split clean (chrome = modern dark, scene = retro) avoids a muddled hybrid.
- **Ripples:** 10, 11, 12.

## D-005 — Controls: arrows primary, swipe and keyboard as alternates
- **Date:** 2026-08-01
- **Session:** plan/05-input-controls.md
- **Status:** accepted (confirmed by user 2026-08-01)
- **Was:** "left and right arrow to move the car between the 3 available lanes."
- **Now:** Two large on-screen arrow buttons are the primary and canonical control. A horizontal
  swipe anywhere on the road and desktop arrow keys map to the same lane-change call, behind one
  input module.
- **Why:** Arrows are what was asked for; swipe and keys are ~15 lines each on top of the same API
  and make the game testable on a laptop. Flagged open because the user only asked for arrows.
- **Ripples:** 05.

## D-006 — Special Powers ship as a no-op scaffold first
- **Date:** 2026-08-01
- **Session:** plan/13-special-powers-scaffolding.md
- **Status:** accepted
- **Was:** N/A.
- **Now:** The Special Powers toggle, registry, `PowerBase`/`NoOpPower`, and hook call sites all
  land with zero behavior change. Real powers are separate later sessions.
- **Why:** User said "Special powers will be just a placeholder at first." Mirrors how
  memory-card-matching sequenced sessions 10 → 10.1 → 10.2 → 10.2.x, which worked well there.
- **Ripples:** 10, 13.

## D-007 — Dashboard bezel is deferred, not dropped
- **Date:** 2026-08-01
- **Session:** plan/15-polish.md
- **Status:** accepted
- **Was:** D-003 listed an "optional chunky plastic bezel with analog gauges" as part of the art direction.
- **Now:** The first playable build has no bezel — the road fills the viewport and the HUD is the
  memory-card-matching HUD. The bezel + analog speedometer/tach is a session 15 stretch item, built
  behind a config flag so it can be toggled off if it eats too much vertical space on a phone.
- **Why:** User chose "retro scene, modern menus" over "full dashboard bezel". Vertical space on a
  portrait phone is the scarcest resource in this game and the road needs it.
- **Ripples:** 03, 11, 15.

## D-008 — Vanishing point sits much higher up the screen than the reference photos
- **Date:** 2026-08-01
- **Session:** plan/02-road-and-camera.md
- **Status:** accepted
- **Was:** The reference toy photos — and the session 2 plan doc — put the road's vanishing point
  "roughly 45% up the screen." The first implementation matched that literally (a near-level
  camera, ~1° of downward tilt), which put the horizon almost exactly at mid-screen.
- **Now:** Camera pitch is now an explicit config value (`CAMERA_PITCH_DEG = 14`) driving the
  look-direction directly, instead of a fixed far-away lookAt point. At 14° the vanishing point
  lands around 60–65% up the screen (~35–40% down from the top), so the road fills most of the
  vertical frame instead of the top half being flat sky.
- **Why:** User, after seeing it running: "it doesn't take much screen space on mobile, so the
  field of view of the game is only in the lower 1/3rd of the entire screen." The 45% figure in the
  reference photos comes from the original toy's small screen sitting inside a large plastic
  dashboard bezel that ate the rest of the vertical space; that bezel is deferred (D-007). Without
  it, matching the photo's proportion literally wastes half a phone screen on empty sky.
- **Ripples:** 02 (the "45% up the screen" line in its Reference/Coordinate-convention sections is
  now stale — read as "the road should fill most of the screen," not a literal percentage). 15 — if
  the D-007 bezel ever ships and eats vertical space of its own, this pitch value should be
  revisited since the two effects would stack.

## D-009 — Road texture generation moved into `src/assets/roadArt.js`
- **Date:** 2026-08-01
- **Session:** plan/03-asset-generation.md
- **Status:** accepted
- **Was:** Session 02 built the asphalt/lane-marker canvas texture and the sky-gradient canvas
  texture directly inline inside `Road.js` (`createLaneTexture()` and `_createSky()`), with colors
  as local consts in that file.
- **Now:** That texture-generation code moved into `src/assets/roadArt.js`
  (`getRoadSurfaceTexture()`, `getSkyGradientTexture()`), matching the "one asset module per
  family, cached getters" pattern used for every other asset family this session. Colors moved out
  of both files into the new shared `src/assets/palette.js` (`PALETTE.road.*`). `Road.js` now just
  calls the getters and owns placement/scrolling, not pixel generation.
- **Why:** Session 03's plan explicitly lists `roadArt.js` — asphalt texture, dashed lane-marker
  strip, shoulder lines, horizon gradient — as a file this session touches, and calls for "one
  palette file the whole game recolors from." Leaving the road's texture code inline in `Road.js`
  would have forked the asset-module pattern the moment a second asset family existed. No visual or
  behavioral change — verified via pixel sampling of the rendered road (asphalt/sky colors
  unchanged) after the move.
- **Ripples:** 02 (its "Implementation notes" describe the texture code living in `Road.js`; that
  description is now stale — the texture generation lives in `roadArt.js`, `Road.js` only consumes
  it). 03.
