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

> **Superseded by [D-008](../DECISIONS.md#d-008--vanishing-point-sits-much-higher-up-the-screen-than-the-reference-photos):**
> the 45% figure is from the toy's small screen sitting inside a large physical bezel (deferred,
> D-007). On a bezel-less phone screen it wastes half the frame on sky — the shipped vanishing
> point sits around 60–65% up instead, controlled by `CAMERA_PITCH_DEG` in `src/config.js`.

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

## Implementation notes

Built mostly as planned, with one deliberate deviation after the user saw it running — see D-008.

- **Camera pitch, not a far lookAt point.** `CameraRig` doesn't `lookAt()` a fixed world coordinate;
  it derives a forward vector from a `CAMERA_PITCH_DEG` config value
  (`(0, -sin(pitch), -cos(pitch))`) and looks at `camera.position + forward * 50`. Pitch is the one
  knob that controls how much of the screen is road vs. sky, independent of `CAMERA_HEIGHT` /
  `CAMERA_BACK`. The first pass used a fixed distant lookAt target instead, which produced only
  ~1° of tilt and put the horizon at screen center — see D-008 for why that changed to `14°`,
  putting the vanishing point around 60–65% up the screen instead of the reference photos' 45%.
  Only FOV and camera height (the dip) still animate with `setSpeedFactor(t)`.
> **Note (session 03, [D-009](../DECISIONS.md#d-009--road-texture-generation-moved-into-srcassetsroadartjs)):**
> the texture-generation code described below (`createLaneTexture()`, the sky canvas, the color
> consts) has since moved out of `Road.js` into `src/assets/roadArt.js` + `src/assets/palette.js`,
> to match the one-module-per-asset-family pattern. `Road.js` now only calls the getters and owns
> placement/scrolling. The description below is otherwise still accurate.

- The road surface is **one mesh, one draw call**: a single `PlaneGeometry` with a
  `THREE.CanvasTexture` (256×512, up from an initial 64×128 — needed the extra resolution once
  `LANE_LINE_WIDTH` made the lines proportionally thin) baked with the near-black asphalt fill,
  sparse per-pixel grain (`paintAsphaltGrain`, ~2% of pixels, ±14/255 shade — cheap one-time bake,
  not a runtime cost) *and* the four lane lines (2 dashed interior dividers + 2 solid shoulder
  lines) painted directly into the pixels. Scrolling is `texture.offset.y += (speed * deltaTime) /
  DASH_CYCLE` in `Road.update()` — **note the `+=`**: the first pass used `-=`, which scrolled the
  dashes the wrong way and read as driving backwards. If the plane's rotation or UV setup ever
  changes, re-verify this sign against the actual visual direction, not just against the math —
  the UV-to-world-direction reasoning is easy to get backwards on a rotated plane.
- `ROAD_WIDTH` is `16` (was `40` in the first pass — cut down once `CAMERA_PITCH_DEG` made the
  visible frustum much narrower near the bottom of the screen, so the old width was mostly wasted
  asphalt costing texel density). Still comfortably wider than the drivable 3 lanes (`3 *
  LANE_WIDTH` = 7.2) so the near edge never shows on any tested aspect ratio (checked portrait
  375×812 and landscape 812×375).
- **The visible world-space width at a screen row shrinks toward the bottom of the screen, not the
  top** — this is normal ground-plane perspective, not a bug, but it surprised the first-pass
  verification. At the very bottom of the frame only the middle lane is in view (dividers at
  `x = ±LANE_WIDTH/2` are off to the sides); the two dashed dividers only enter frame around 75%
  down the screen, and the solid shoulder lines (`x = ±LANE_WIDTH*1.5`) only appear in a narrow
  band just above that, close to the horizon. Verified precisely by unprojecting NDC screen
  corners through the camera's actual matrices (see testing note below) rather than eyeballing —
  the naive "close to camera = wide view" assumption is wrong here.
- Horizon/sky is a small vertical-gradient `CanvasTexture` (4×128 px, stretched) on a big
  (500×180) backdrop plane parked at `z = -(ROAD_LENGTH / 2 + 5)`, just past the road's far edge.
  `scene.fog` and `scene.background` are both set to the same horizon color
  (`SKY_HORIZON_COLOR = '#15151f'`) so the fogged-out far end of the road dissolves into the sky
  instead of hitting a hard edge — this is what the plan's "subtle darkening toward the horizon"
  task turned into in practice (the road actually lightens slightly toward the fog color, not
  darkens, since the horizon is a touch lighter than the asphalt; the effect — a seamless dissolve
  rather than a hard cutoff — is the same).
- `Road.js` owns fog and background color (not `main.js`) since it's the one thing that knows the
  horizon color; `main.js` just instantiates `new Road(scene)` and `new CameraRig(aspect)` and
  drives the render loop.
- `Road.addSideElement(object3D)` adds to an internal `THREE.Group` already in the scene — unused
  until session 15.
- `TEST_DRIVE_SPEED` (config.js) is a standalone placeholder scroll speed with no other wiring;
  session 06 replaces every reference to it with the real per-frame speed value from the speed
  curve.
- **Testing gotcha for future sessions:** the in-session browser preview tab renders with
  `document.hidden === true` (it's backgrounded), which throttles `requestAnimationFrame` almost
  entirely and makes the `screenshot` tool fail ("Browser pane is not displayed") — a screenshot
  only ever came from the user pasting one into chat, not from calling the tool. Two techniques
  filled the gap and are worth reusing:
  1. **Pixel sampling:** temporarily set `preserveDrawingBuffer: true` on the renderer (or manually
     call `renderer.render()` right before reading), then read colors with
     `canvas.getContext('webgl').readPixels(...)`. Good for confirming brightness/contrast and
     scroll behavior at specific screen coordinates.
  2. **NDC unprojection:** to know which *world* position a given screen fraction actually shows
     (essential once the camera has real pitch), temporarily expose `camera` on `window.__debug`
     and do `new THREE.Vector3` math via `camera.position.clone()` instances (`.set(ndcX, ndcY,
     ±1).unproject(camera)`, then intersect the `y=0` plane) — this doesn't need `THREE` on
     `window` since existing Vector3 instances carry their own methods. This is what caught the
     "narrow strip at the bottom of the screen" behavior above; guessing from pixel brightness
     alone gave a misleading "the lines aren't rendering" impression at first.
  Revert every temporary debug flag/global before finishing — none of this belongs in shipped code.
- `plan/.claude/launch.json` didn't exist despite session 1's notes claiming it did — recreated it
  here as the `--prefix ..` shim so the browser-preview tool can find a dev server config from the
  `plan/` cwd. Keep it in sync with the root `.claude/launch.json` if scripts/ports change.
