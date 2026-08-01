# Session 2 — Road, Lanes & Camera

## Goal

The empty road: a surface receding to a vanishing point with lane markers streaming toward the
viewer, and a camera rig that sells speed. No cars yet — but this session alone should already
*feel* like driving.

## Depends on

Session 1.

## Reference

The Tomy / Playmates dashboard photos: road narrows to a point roughly 45% up the screen, near edge
nearly the full screen width, bright dashed markers brightest close to the player and fading toward
the horizon, near-black asphalt so everything else reads as backlit against it.

## Coordinate convention

Lock this down here — every later session depends on it.

- **+X** = right, **+Y** = up, **−Z** = away from the camera (into the distance).
- The player car sits at `z = 0`. Obstacles spawn at `z = -SPAWN_DISTANCE` and travel toward `+Z`.
- Anything that passes `z > DESPAWN_Z` (just behind the camera) is recycled.
- Lane centers are at `x = -LANE_WIDTH, 0, +LANE_WIDTH` — lane indexes `0, 1, 2`, left to right.

## Tasks

- **Camera rig** (`src/scene/CameraRig.js`): perspective camera at roughly
  `(0, CAMERA_HEIGHT, CAMERA_BACK)` looking at a point down the road. FOV around 60–70°.
  Expose `setSpeedFactor(t)` so later sessions can widen FOV and dip the camera slightly as speed
  climbs — the cheapest sense-of-speed trick there is.
- **Road surface** (`src/scene/Road.js`): a long plane (or a few segments) along −Z, near-black,
  wide enough that the near edge runs past the screen edges. Add a subtle darkening toward the
  horizon so the far end dissolves rather than ending in a hard line.
- **Lane markers**: two dashed lines separating the three lanes, plus solid shoulder lines at the
  outer edges. Implement as a scrolling texture offset (one `THREE.CanvasTexture`, `RepeatWrapping`,
  animate `texture.offset.y`) rather than as individual meshes — one draw call, trivially cheap,
  and speed-scaling is a single number.
- **Horizon / sky**: flat dark band above the vanishing point. Keep it cheap; a gradient canvas
  texture on a backdrop plane is enough.
- **Side scenery hooks**: leave a `Road.addSideElement()` seam for session 15's poles/signs so the
  periphery can carry speed cues later. Don't build them now.
- **Fog**: `THREE.Fog` matched to the horizon color, so obstacles fade in rather than popping.
  This doubles as the spawn-distance cover.
- Add `LANE_WIDTH`, `SPAWN_DISTANCE`, `DESPAWN_Z`, `CAMERA_HEIGHT`, `CAMERA_BACK`, `FOG_NEAR/FAR`
  to `src/config.js`.

## Files touched

`src/scene/CameraRig.js` (new), `src/scene/Road.js` (new), `src/config.js`, `src/main.js`.

## Done when

- The road fills a portrait phone viewport with a believable vanishing point.
- Lane markers scroll smoothly toward the viewer at a constant test speed, with no visible seam or
  strobing at the far end.
- Rotating the device or resizing keeps the road's near edge past both screen edges (no visible
  road boundary at the sides on any common aspect ratio).
- Holds 60fps on a mid-range phone with nothing else in the scene.
