// One shared geometry set, N color variants (session 03 plan). Body/cabin/wheel geometries are
// built once and reused across every car instance; only the material color differs per variant.
// `Object3D.clone()` copies mesh geometry/material by *reference*, not by value, so createCar()
// clones are effectively free — this is what "cache aggressively" means for 3D assets, as opposed
// to the canvas-texture caching used elsewhere in src/assets/.
import * as THREE from 'three';
import { PALETTE } from './palette.js';

const BODY_W = 1.6;
const BODY_H = 0.55;
const BODY_L = 3.0;
const CABIN_W = 1.2;
const CABIN_H = 0.45;
const CABIN_L = 1.4;
const WHEEL_RADIUS = 0.32;
const WHEEL_WIDTH = 0.28;

let bodyGeometry = null;
let cabinGeometry = null;
let wheelGeometry = null;
let taillightGeometry = null;

function geometries() {
  if (!bodyGeometry) {
    bodyGeometry = new THREE.BoxGeometry(BODY_W, BODY_H, BODY_L);
    cabinGeometry = new THREE.BoxGeometry(CABIN_W, CABIN_H, CABIN_L);
    wheelGeometry = new THREE.CylinderGeometry(WHEEL_RADIUS, WHEEL_RADIUS, WHEEL_WIDTH, 12);
    wheelGeometry.rotateZ(Math.PI / 2); // axle along X, so the cylinder "rolls" around X
    taillightGeometry = new THREE.BoxGeometry(0.18, 0.12, 0.06);
  }
  return { bodyGeometry, cabinGeometry, wheelGeometry, taillightGeometry };
}

// Low-level builder shared by normal traffic variants and obstacleArt's crashed-car reuse.
export function buildCarGroup(colorHex, { taillights = false } = {}) {
  const { bodyGeometry, cabinGeometry, wheelGeometry, taillightGeometry } = geometries();
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.15, // soft glow rim per D-003, not a photoreal paint job
    roughness: 0.45,
    metalness: 0.1,
  });
  const body = new THREE.Mesh(bodyGeometry, bodyMat);
  body.position.y = WHEEL_RADIUS + BODY_H / 2;
  group.add(body);

  const cabinMat = new THREE.MeshStandardMaterial({
    color: PALETTE.glass,
    emissive: PALETTE.glass,
    emissiveIntensity: 0.1,
    roughness: 0.3,
  });
  const cabin = new THREE.Mesh(cabinGeometry, cabinMat);
  cabin.position.y = body.position.y + BODY_H / 2 + CABIN_H / 2 - 0.05;
  cabin.position.z = -0.2;
  group.add(cabin);

  const wheelMat = new THREE.MeshStandardMaterial({ color: '#0c0c10', roughness: 0.9 });
  const wheelInset = WHEEL_RADIUS * 1.2;
  const wheelPositions = [
    [-BODY_W / 2, WHEEL_RADIUS, BODY_L / 2 - wheelInset],
    [BODY_W / 2, WHEEL_RADIUS, BODY_L / 2 - wheelInset],
    [-BODY_W / 2, WHEEL_RADIUS, -BODY_L / 2 + wheelInset],
    [BODY_W / 2, WHEEL_RADIUS, -BODY_L / 2 + wheelInset],
  ];
  for (const [x, y, z] of wheelPositions) {
    const wheel = new THREE.Mesh(wheelGeometry, wheelMat);
    wheel.position.set(x, y, z);
    group.add(wheel);
  }

  if (taillights) {
    const lightMat = new THREE.MeshStandardMaterial({
      color: PALETTE.taillight,
      emissive: PALETTE.taillight,
      emissiveIntensity: 0.9,
    });
    for (const x of [-BODY_W / 2 + 0.15, BODY_W / 2 - 0.15]) {
      const light = new THREE.Mesh(taillightGeometry, lightMat);
      light.position.set(x, body.position.y, BODY_L / 2 + 0.02);
      group.add(light);
    }
  }

  return group;
}

const carCache = new Map();

// Player gets taillights baked in (it's always viewed from behind in the chase cam); traffic
// variants don't need them since they're seen from every angle as they pass.
function templateFor(variant) {
  const colorHex = PALETTE.cars[variant] ?? PALETTE.cars.red;
  return buildCarGroup(colorHex, { taillights: variant === 'player' });
}

export function getCarTemplate(variant) {
  if (!carCache.has(variant)) {
    carCache.set(variant, templateFor(variant));
  }
  return carCache.get(variant);
}

export function createCar(variant) {
  return getCarTemplate(variant).clone();
}

export const CAR_VARIANTS = Object.keys(PALETTE.cars);
export const TRAFFIC_CAR_VARIANTS = CAR_VARIANTS.filter((v) => v !== 'player');

export function disposeCarArt() {
  carCache.forEach((group) => {
    group.traverse((obj) => obj.material?.dispose());
  });
  carCache.clear();

  bodyGeometry?.dispose();
  cabinGeometry?.dispose();
  wheelGeometry?.dispose();
  taillightGeometry?.dispose();
  bodyGeometry = null;
  cabinGeometry = null;
  wheelGeometry = null;
  taillightGeometry = null;
}
