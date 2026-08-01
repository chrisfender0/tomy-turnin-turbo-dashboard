// Pedestrian, animal, and cyclist crossing-hazard silhouettes. These are small and fast-moving on
// screen, so unlike the cars/obstacles they're flat canvas silhouettes on a THREE.Sprite (always
// faces the camera) rather than full geometry — shape alone must read at a glance, per the plan's
// "keep simple and distinct in shape" note.
import * as THREE from 'three';
import { PALETTE } from './palette.js';

const SIZE = 128;

function makeCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  return { canvas, ctx: canvas.getContext('2d') };
}

function toSpriteMaterial(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return new THREE.SpriteMaterial({ map: texture, transparent: true });
}

function drawPedestrian(ctx) {
  const cx = SIZE / 2;
  ctx.fillStyle = PALETTE.critters.pedestrian;

  // Head.
  ctx.beginPath();
  ctx.arc(cx, SIZE * 0.2, SIZE * 0.09, 0, Math.PI * 2);
  ctx.fill();

  // Torso.
  ctx.beginPath();
  ctx.roundRect(cx - SIZE * 0.11, SIZE * 0.3, SIZE * 0.22, SIZE * 0.32, SIZE * 0.05);
  ctx.fill();

  // Legs, mid-stride so the silhouette doesn't read as a static pole.
  ctx.beginPath();
  ctx.roundRect(cx - SIZE * 0.1, SIZE * 0.58, SIZE * 0.09, SIZE * 0.34, SIZE * 0.03);
  ctx.fill();
  ctx.save();
  ctx.translate(cx + SIZE * 0.02, SIZE * 0.6);
  ctx.rotate(SIZE * 0.003);
  ctx.beginPath();
  ctx.roundRect(0, 0, SIZE * 0.09, SIZE * 0.32, SIZE * 0.03);
  ctx.fill();
  ctx.restore();

  // Arms.
  ctx.beginPath();
  ctx.roundRect(cx - SIZE * 0.22, SIZE * 0.32, SIZE * 0.08, SIZE * 0.22, SIZE * 0.03);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(cx + SIZE * 0.14, SIZE * 0.32, SIZE * 0.08, SIZE * 0.22, SIZE * 0.03);
  ctx.fill();
}

function drawAnimal(ctx, { earStyle }) {
  const cx = SIZE / 2;
  const cy = SIZE * 0.62;
  ctx.fillStyle = PALETTE.critters.animal;

  // Body.
  ctx.beginPath();
  ctx.ellipse(cx, cy, SIZE * 0.28, SIZE * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head.
  const headX = cx + SIZE * 0.3;
  ctx.beginPath();
  ctx.arc(headX, cy - SIZE * 0.06, SIZE * 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Ears — pointed for cat, floppy for dog.
  if (earStyle === 'pointed') {
    ctx.beginPath();
    ctx.moveTo(headX - SIZE * 0.08, cy - SIZE * 0.14);
    ctx.lineTo(headX - SIZE * 0.02, cy - SIZE * 0.28);
    ctx.lineTo(headX + SIZE * 0.03, cy - SIZE * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(headX + SIZE * 0.06, cy - SIZE * 0.14);
    ctx.lineTo(headX + SIZE * 0.12, cy - SIZE * 0.26);
    ctx.lineTo(headX + SIZE * 0.15, cy - SIZE * 0.1);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(headX + SIZE * 0.08, cy - SIZE * 0.02, SIZE * 0.05, SIZE * 0.1, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Legs.
  for (const x of [cx - SIZE * 0.18, cx - SIZE * 0.02, cx + SIZE * 0.14, cx + SIZE * 0.24]) {
    ctx.beginPath();
    ctx.roundRect(x, cy + SIZE * 0.06, SIZE * 0.045, SIZE * 0.16, SIZE * 0.02);
    ctx.fill();
  }

  // Tail.
  ctx.beginPath();
  ctx.moveTo(cx - SIZE * 0.28, cy);
  ctx.quadraticCurveTo(cx - SIZE * 0.42, cy - SIZE * 0.18, cx - SIZE * 0.32, cy - SIZE * 0.28);
  ctx.lineWidth = SIZE * 0.035;
  ctx.strokeStyle = PALETTE.critters.animal;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawCyclist(ctx) {
  const cy = SIZE * 0.68;
  const wheelR = SIZE * 0.14;
  ctx.strokeStyle = PALETTE.critters.cyclist;
  ctx.fillStyle = PALETTE.critters.cyclist;
  ctx.lineWidth = SIZE * 0.03;

  // Wheels.
  for (const x of [SIZE * 0.32, SIZE * 0.68]) {
    ctx.beginPath();
    ctx.arc(x, cy, wheelR, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Frame.
  ctx.beginPath();
  ctx.moveTo(SIZE * 0.32, cy);
  ctx.lineTo(SIZE * 0.5, SIZE * 0.42);
  ctx.lineTo(SIZE * 0.68, cy);
  ctx.lineTo(SIZE * 0.58, SIZE * 0.42);
  ctx.lineTo(SIZE * 0.42, SIZE * 0.5);
  ctx.stroke();

  // Rider: head + crouched torso over the frame.
  ctx.beginPath();
  ctx.arc(SIZE * 0.52, SIZE * 0.26, SIZE * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.lineWidth = SIZE * 0.05;
  ctx.moveTo(SIZE * 0.52, SIZE * 0.32);
  ctx.lineTo(SIZE * 0.42, SIZE * 0.5);
  ctx.stroke();
}

const DRAWERS = {
  pedestrian: drawPedestrian,
  cat: (ctx) => drawAnimal(ctx, { earStyle: 'pointed' }),
  dog: (ctx) => drawAnimal(ctx, { earStyle: 'floppy' }),
  cyclist: drawCyclist,
};

export const CRITTER_TYPES = Object.keys(DRAWERS);

const materialCache = new Map();

function materialFor(type) {
  if (!materialCache.has(type)) {
    const { canvas, ctx } = makeCanvas();
    DRAWERS[type](ctx);
    materialCache.set(type, toSpriteMaterial(canvas));
  }
  return materialCache.get(type);
}

export function createCritterSprite(type) {
  return new THREE.Sprite(materialFor(type));
}

export function disposeCritterArt() {
  materialCache.forEach((material) => {
    material.map.dispose();
    material.dispose();
  });
  materialCache.clear();
}
