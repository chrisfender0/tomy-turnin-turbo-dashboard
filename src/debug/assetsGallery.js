import * as THREE from 'three';
import { PALETTE } from '../assets/palette.js';
import { getRoadSurfaceTexture, getSkyGradientTexture } from '../assets/roadArt.js';
import { CAR_VARIANTS, createCar } from '../assets/carArt.js';
import {
  createBarrier,
  createCone,
  createBoulder,
  createCrashedCar,
} from '../assets/obstacleArt.js';
import { CRITTER_TYPES, createCritterSprite } from '../assets/critterArt.js';
import { EFFECT_TYPES, getEffectTexture } from '../assets/effectsArt.js';

const TILE_W = 160;
const TILE_H = 130;

const turntables = [];

function addTile(container, label, contentEl) {
  const tile = document.createElement('div');
  tile.className = 'tile';
  tile.appendChild(contentEl);
  const labelEl = document.createElement('div');
  labelEl.className = 'label';
  labelEl.textContent = label;
  tile.appendChild(labelEl);
  container.appendChild(tile);
}

// A tiny standalone scene per 3D asset, slowly rotating so silhouette/readability can be judged
// from every angle without touching the actual game scene.
function addTurntable(container, label, subject, { distance = 4, height = 1.4, lookY = 0.4 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = TILE_W;
  canvas.height = TILE_H;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(1);
  renderer.setSize(TILE_W, TILE_H, false);

  const scene = new THREE.Scene();
  const ambient = new THREE.AmbientLight(0xffffff, 0.9);
  const directional = new THREE.DirectionalLight(0xffffff, 0.7);
  directional.position.set(2, 3, 4);
  scene.add(ambient, directional, subject);

  const camera = new THREE.PerspectiveCamera(40, TILE_W / TILE_H, 0.1, 50);
  camera.position.set(distance * 0.6, height, distance);
  camera.lookAt(0, lookY, 0);

  // Render one frame immediately — don't rely solely on the rAF loop below, which browsers
  // throttle to near-zero on a backgrounded tab (this page is a dev tool, often left in one).
  renderer.render(scene, camera);

  turntables.push({ subject, scene, camera, renderer });
  addTile(container, label, canvas);
}

function addImageTile(container, label, texture) {
  const img = document.createElement('img');
  img.src = texture.image.toDataURL();
  img.alt = label;
  addTile(container, label, img);
}

// setInterval, not requestAnimationFrame: rAF is throttled to near-zero on a backgrounded tab,
// which this dev-only page is often left as. A plain interval keeps spinning either way.
function runTurntables() {
  let last = performance.now();
  function tick() {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    for (const t of turntables) {
      t.subject.rotation.y += dt * 0.6;
      t.renderer.render(t.scene, t.camera);
    }
  }
  setInterval(tick, 50);
}

function flattenPalette(obj, prefix = '') {
  const out = [];
  for (const [key, value] of Object.entries(obj)) {
    const label = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      out.push({ label, hex: value });
    } else {
      out.push(...flattenPalette(value, label));
    }
  }
  return out;
}

function renderPalette() {
  const container = document.getElementById('palette');
  for (const { label, hex } of flattenPalette(PALETTE)) {
    const swatch = document.createElement('div');
    swatch.className = 'swatch';
    swatch.style.background = hex;
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.appendChild(swatch);
    const labelEl = document.createElement('div');
    labelEl.className = 'label';
    labelEl.textContent = `${label}\n${hex}`;
    tile.appendChild(labelEl);
    container.appendChild(tile);
  }
}

function renderRoad() {
  const container = document.getElementById('road');
  addImageTile(container, 'road surface', getRoadSurfaceTexture());
  addImageTile(container, 'sky gradient', getSkyGradientTexture());
}

function renderCars() {
  const container = document.getElementById('cars');
  CAR_VARIANTS.forEach((variant) => {
    addTurntable(container, variant, createCar(variant), { distance: 5, height: 1.6, lookY: 0.5 });
  });
}

function renderObstacles() {
  const container = document.getElementById('obstacles');
  addTurntable(container, 'barrier', createBarrier(), { distance: 3.5, height: 1, lookY: 0.45 });
  addTurntable(container, 'cone', createCone(), { distance: 2.5, height: 0.9, lookY: 0.45 });
  addTurntable(container, 'boulder #0', createBoulder(0), { distance: 3, height: 1, lookY: 0.6 });
  addTurntable(container, 'boulder #1', createBoulder(1), { distance: 3, height: 1, lookY: 0.6 });
  addTurntable(container, 'crashed car', createCrashedCar(), {
    distance: 5,
    height: 1.6,
    lookY: 0.5,
  });
}

function renderCritters() {
  const container = document.getElementById('critters');
  CRITTER_TYPES.forEach((type) => {
    const sprite = createCritterSprite(type);
    addTurntable(container, type, sprite, { distance: 2.2, height: 0, lookY: 0 });
  });
}

function renderEffects() {
  const container = document.getElementById('effects');
  EFFECT_TYPES.forEach((type) => {
    addImageTile(container, type, getEffectTexture(type));
  });
}

const t0 = performance.now();
renderPalette();
renderRoad();
renderCars();
renderObstacles();
renderCritters();
renderEffects();
const elapsed = performance.now() - t0;

document.getElementById('timing').textContent =
  `Generated every asset family in ${elapsed.toFixed(2)}ms (cached — a second gallery load or ` +
  `game start reuses these instances).`;

runTurntables();
