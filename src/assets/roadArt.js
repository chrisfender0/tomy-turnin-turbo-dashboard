// Asphalt + lane-marker surface texture and the horizon gradient backdrop. Extracted from Road.js
// (built inline there in session 02) so road art lives alongside every other asset family, per
// this session's file layout — see D-009.
import * as THREE from 'three';
import { LANE_WIDTH, ROAD_WIDTH, LANE_LINE_WIDTH } from '../config.js';
import { PALETTE } from './palette.js';

const SURFACE_WIDTH = 256;
const SURFACE_HEIGHT = 512;
const SKY_WIDTH = 4;
const SKY_HEIGHT = 128;

let surfaceTexture = null;
let skyTexture = null;

export function getRoadSurfaceTexture() {
  if (surfaceTexture) return surfaceTexture;

  const canvas = document.createElement('canvas');
  canvas.width = SURFACE_WIDTH;
  canvas.height = SURFACE_HEIGHT;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = PALETTE.road.asphalt;
  ctx.fillRect(0, 0, SURFACE_WIDTH, SURFACE_HEIGHT);
  paintAsphaltGrain(ctx, SURFACE_WIDTH, SURFACE_HEIGHT);

  const worldXToPx = (x) => ((x + ROAD_WIDTH / 2) / ROAD_WIDTH) * SURFACE_WIDTH;
  const lineWidthPx = Math.max(1, (LANE_LINE_WIDTH / ROAD_WIDTH) * SURFACE_WIDTH);
  const dashHeightPx = SURFACE_HEIGHT * 0.5;

  ctx.fillStyle = PALETTE.road.laneMarker;

  // Dashed lines between lanes 0/1 and 1/2.
  for (const x of [-LANE_WIDTH / 2, LANE_WIDTH / 2]) {
    const px = worldXToPx(x);
    ctx.fillRect(px - lineWidthPx / 2, 0, lineWidthPx, dashHeightPx);
  }

  // Solid shoulder lines at the outer edge of lanes 0 and 2.
  for (const x of [-LANE_WIDTH * 1.5, LANE_WIDTH * 1.5]) {
    const px = worldXToPx(x);
    ctx.fillRect(px - lineWidthPx / 2, 0, lineWidthPx, SURFACE_HEIGHT);
  }

  surfaceTexture = new THREE.CanvasTexture(canvas);
  surfaceTexture.wrapS = THREE.ClampToEdgeWrapping;
  surfaceTexture.wrapT = THREE.RepeatWrapping;
  surfaceTexture.colorSpace = THREE.SRGBColorSpace;
  surfaceTexture.anisotropy = 4;
  return surfaceTexture;
}

export function getSkyGradientTexture() {
  if (skyTexture) return skyTexture;

  const canvas = document.createElement('canvas');
  canvas.width = SKY_WIDTH;
  canvas.height = SKY_HEIGHT;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, PALETTE.road.skyTop);
  gradient.addColorStop(1, PALETTE.road.skyHorizon);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  skyTexture = new THREE.CanvasTexture(canvas);
  skyTexture.colorSpace = THREE.SRGBColorSpace;
  return skyTexture;
}

// Sparse per-pixel speckle so the asphalt isn't a single dead-flat fill. Baked once into the
// texture, so it costs nothing at runtime.
function paintAsphaltGrain(ctx, width, height) {
  const speckleCount = Math.round(width * height * 0.02);
  for (let i = 0; i < speckleCount; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const shade = Math.random() * 14 - 4; // mostly darker flecks, occasional lighter fleck
    ctx.fillStyle = shade >= 0 ? `rgba(255,255,255,${shade / 60})` : `rgba(0,0,0,${-shade / 60})`;
    ctx.fillRect(x, y, 1, 1);
  }
}

export function disposeRoadArt() {
  surfaceTexture?.dispose();
  skyTexture?.dispose();
  surfaceTexture = null;
  skyTexture = null;
}
