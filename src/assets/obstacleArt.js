// Roadblock/barrier, boulder, crashed car, and traffic cone — the static/slow "lane block" family
// (session 07.1 wires these into actual obstacles; this module only builds the visuals).
import * as THREE from 'three';
import { PALETTE } from './palette.js';
import { buildCarGroup } from './carArt.js';

const BARRIER_W = 2.0;
const BARRIER_H = 0.9;
const BARRIER_D = 0.25;
const BARRIER_TEXTURE_SIZE = 128;

const CONE_RADIUS = 0.32;
const CONE_HEIGHT = 0.9;
const CONE_TEXTURE_SIZE = 64;

const BOULDER_RADIUS = 0.75;
const BOULDER_VARIANTS = 2;
// Fraction of the base radius each vertex is randomly pushed in/out, baked once at generation
// time — see plan/03-asset-generation.md "pre-generate everything at load".
const BOULDER_JITTER = 0.22;

let barrierGeometry = null;
let barrierTexture = null;
let barrierMesh = null;

let coneGeometry = null;
let coneTexture = null;
let coneMesh = null;

const boulderMeshes = new Map();
let crashedCarGroup = null;

function makeCanvas(size) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d') };
}

function toCanvasTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function buildBarrierTexture() {
  const { canvas, ctx } = makeCanvas(BARRIER_TEXTURE_SIZE);
  const size = BARRIER_TEXTURE_SIZE;

  ctx.fillStyle = PALETTE.obstacles.barrierStripeB;
  ctx.fillRect(0, 0, size, size);

  // Diagonal hazard stripes, drawn wide and repeated past the canvas edges so the 45° angle
  // tiles cleanly on all four faces of the barrier box.
  ctx.fillStyle = PALETTE.obstacles.barrierStripeA;
  const stripeWidth = size * 0.22;
  const step = stripeWidth * 2;
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(Math.PI / 4);
  ctx.translate(-size, -size);
  for (let x = -step; x < size * 3; x += step) {
    ctx.fillRect(x, -size, stripeWidth, size * 3);
  }
  ctx.restore();

  return toCanvasTexture(canvas);
}

export function getBarrierMesh() {
  if (barrierMesh) return barrierMesh;

  barrierGeometry = new THREE.BoxGeometry(BARRIER_W, BARRIER_H, BARRIER_D);
  barrierTexture = buildBarrierTexture();
  const material = new THREE.MeshStandardMaterial({ map: barrierTexture, roughness: 0.7 });
  barrierMesh = new THREE.Mesh(barrierGeometry, material);
  barrierMesh.position.y = BARRIER_H / 2;
  return barrierMesh;
}

export function createBarrier() {
  return getBarrierMesh().clone();
}

function buildConeTexture() {
  const { canvas, ctx } = makeCanvas(CONE_TEXTURE_SIZE);
  const size = CONE_TEXTURE_SIZE;

  ctx.fillStyle = PALETTE.obstacles.cone;
  ctx.fillRect(0, 0, size, size);

  // ConeGeometry's default UVs run v=0 at the base to v=1 at the apex, so a horizontal band here
  // becomes a reflective stripe partway up the cone.
  ctx.fillStyle = PALETTE.obstacles.coneStripe;
  ctx.fillRect(0, size * 0.4, size, size * 0.18);

  return toCanvasTexture(canvas);
}

export function getConeMesh() {
  if (coneMesh) return coneMesh;

  coneGeometry = new THREE.ConeGeometry(CONE_RADIUS, CONE_HEIGHT, 16);
  coneTexture = buildConeTexture();
  const material = new THREE.MeshStandardMaterial({ map: coneTexture, roughness: 0.6 });
  coneMesh = new THREE.Mesh(coneGeometry, material);
  coneMesh.position.y = CONE_HEIGHT / 2;
  return coneMesh;
}

export function createCone() {
  return getConeMesh().clone();
}

function buildBoulderGeometry() {
  const geometry = new THREE.IcosahedronGeometry(BOULDER_RADIUS, 1);
  const position = geometry.attributes.position;
  const vertex = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    vertex.fromBufferAttribute(position, i);
    const scale = 1 + (Math.random() * 2 - 1) * BOULDER_JITTER;
    vertex.multiplyScalar(scale);
    position.setXYZ(i, vertex.x, vertex.y, vertex.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// Two craggy variants so a run of boulders doesn't look copy-pasted; caller picks one by index.
export function getBoulderMesh(variant = 0) {
  const key = variant % BOULDER_VARIANTS;
  if (boulderMeshes.has(key)) return boulderMeshes.get(key);

  const geometry = buildBoulderGeometry();
  const material = new THREE.MeshStandardMaterial({
    color: PALETTE.obstacles.boulder,
    roughness: 0.95,
    flatShading: true,
  });
  const mesh = new THREE.Mesh(geometry, material);
  // Half the jittered radius sits below the pivot; lift so the boulder rests on the road.
  mesh.position.y = BOULDER_RADIUS * (1 - BOULDER_JITTER * 0.5);
  boulderMeshes.set(key, mesh);
  return mesh;
}

export function createBoulder(variant = 0) {
  return getBoulderMesh(variant).clone();
}

// A car body, dulled and canted sideways as if it spun out and stopped across the lane.
export function getCrashedCarGroup() {
  if (crashedCarGroup) return crashedCarGroup;
  crashedCarGroup = buildCarGroup(PALETTE.obstacles.crashedBody);
  crashedCarGroup.rotation.y = THREE.MathUtils.degToRad(35);
  crashedCarGroup.rotation.z = THREE.MathUtils.degToRad(-6);
  return crashedCarGroup;
}

export function createCrashedCar() {
  return getCrashedCarGroup().clone();
}

export function disposeObstacleArt() {
  barrierGeometry?.dispose();
  barrierTexture?.dispose();
  barrierMesh?.material.dispose();
  barrierGeometry = barrierTexture = barrierMesh = null;

  coneGeometry?.dispose();
  coneTexture?.dispose();
  coneMesh?.material.dispose();
  coneGeometry = coneTexture = coneMesh = null;

  boulderMeshes.forEach((mesh) => {
    mesh.geometry.dispose();
    mesh.material.dispose();
  });
  boulderMeshes.clear();

  crashedCarGroup?.traverse((obj) => obj.material?.dispose());
  crashedCarGroup = null;
}
