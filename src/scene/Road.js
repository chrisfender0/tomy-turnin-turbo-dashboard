import * as THREE from 'three';
import {
  LANE_WIDTH,
  ROAD_WIDTH,
  ROAD_LENGTH,
  LANE_LINE_WIDTH,
  FOG_NEAR,
  FOG_FAR,
  DASH_CYCLE,
} from '../config.js';

const ASPHALT_COLOR = '#0a0a0f';
const MARKER_COLOR = '#f0ead2';
const SKY_TOP_COLOR = '#050508';
const SKY_HORIZON_COLOR = '#15151f';

// Road plane runs from just past the camera to well beyond FOG_FAR, so the fogged-out far edge
// never ends in a visible hard line.
const ROAD_Z = -(ROAD_LENGTH / 2 - 10);

export class Road {
  constructor(scene) {
    this.scene = scene;
    // Seam for session 15's poles/signs: addSideElement() drops objects into this group.
    this.sideElements = new THREE.Group();
    scene.add(this.sideElements);

    scene.fog = new THREE.Fog(SKY_HORIZON_COLOR, FOG_NEAR, FOG_FAR);
    scene.background = new THREE.Color(SKY_HORIZON_COLOR);

    this._createSky();
    this._createSurface();
  }

  addSideElement(object3D) {
    this.sideElements.add(object3D);
  }

  // Scrolls the lane-marker texture toward the viewer. `speed` is world units/second.
  update(deltaTime, speed) {
    this.laneTexture.offset.y += (speed * deltaTime) / DASH_CYCLE;
  }

  _createSurface() {
    this.laneTexture = createLaneTexture();
    this.laneTexture.repeat.set(1, ROAD_LENGTH / DASH_CYCLE);

    const geometry = new THREE.PlaneGeometry(ROAD_WIDTH, ROAD_LENGTH);
    const material = new THREE.MeshBasicMaterial({ map: this.laneTexture, fog: true });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.z = ROAD_Z;
    this.scene.add(mesh);
    this.mesh = mesh;
  }

  _createSky() {
    const canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, SKY_TOP_COLOR);
    gradient.addColorStop(1, SKY_HORIZON_COLOR);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    // Generously sized and parked behind the road's far edge — cheap backdrop, never needs to move.
    const geometry = new THREE.PlaneGeometry(500, 180);
    const material = new THREE.MeshBasicMaterial({ map: texture, fog: false, depthWrite: false });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, 50, -(ROAD_LENGTH / 2 + 5));
    this.scene.add(mesh);
  }
}

function createLaneTexture() {
  const width = 256;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = ASPHALT_COLOR;
  ctx.fillRect(0, 0, width, height);
  paintAsphaltGrain(ctx, width, height);

  const worldXToPx = (x) => ((x + ROAD_WIDTH / 2) / ROAD_WIDTH) * width;
  const lineWidthPx = Math.max(1, (LANE_LINE_WIDTH / ROAD_WIDTH) * width);
  const dashHeightPx = height * 0.5;

  ctx.fillStyle = MARKER_COLOR;

  // Dashed lines between lanes 0/1 and 1/2.
  for (const x of [-LANE_WIDTH / 2, LANE_WIDTH / 2]) {
    const px = worldXToPx(x);
    ctx.fillRect(px - lineWidthPx / 2, 0, lineWidthPx, dashHeightPx);
  }

  // Solid shoulder lines at the outer edge of lanes 0 and 2.
  for (const x of [-LANE_WIDTH * 1.5, LANE_WIDTH * 1.5]) {
    const px = worldXToPx(x);
    ctx.fillRect(px - lineWidthPx / 2, 0, lineWidthPx, height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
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
