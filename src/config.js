// Single home for every tunable number in the game. Sessions add to this, they don't fork it.

export const LANE_COUNT = 3;

// Placeholder — session 06 (speed curve) replaces this with a real time→speed function.
export const BASE_SPEED = 10;

// --- Road & world coordinates (session 02) ---
// +X = right, +Y = up, -Z = away from the camera. Player car sits at z = 0. Obstacles spawn at
// z = -SPAWN_DISTANCE and travel toward +Z; anything past DESPAWN_Z (just behind the camera) is
// recycled. Lane centers sit at x = -LANE_WIDTH, 0, +LANE_WIDTH (indexes 0, 1, 2, left to right).
export const LANE_WIDTH = 2.4;
export const SPAWN_DISTANCE = 70;
export const DESPAWN_Z = 8;

// Visual road plane is wider than the drivable 3 lanes so the near edge always runs past the
// screen edges — see Road.js. Length must clear FOG_FAR by a wide margin.
export const ROAD_WIDTH = 16;
export const ROAD_LENGTH = 220;
// World-space thickness of the painted lane lines.
export const LANE_LINE_WIDTH = 0.16;

// --- Camera rig (session 02) ---
export const CAMERA_HEIGHT = 2.3;
export const CAMERA_BACK = 5;
export const CAMERA_FOV = 62;
// Downward tilt of the camera. This is the main knob for how much of a mobile screen (no
// dashboard bezel — see D-007) is road vs. sky; higher = vanishing point higher up the frame.
export const CAMERA_PITCH_DEG = 14;
// setSpeedFactor(t) target FOV/dip at t = 1 — wired for real once session 06 lands.
export const CAMERA_FOV_MAX = 72;
export const CAMERA_DIP = 0.3;

// --- Fog (session 02) ---
// Matched to the horizon color so obstacles fade in rather than popping; also covers the seam
// where obstacles spawn.
export const FOG_NEAR = 15;
export const FOG_FAR = 75;

// World-space length (in units) of one dash+gap cycle on the lane markers.
export const DASH_CYCLE = 6;

// Placeholder scroll speed so lane markers are visibly moving in this session's build. Session 06
// (speed curve) replaces this with the real per-frame speed value.
export const TEST_DRIVE_SPEED = 20;
