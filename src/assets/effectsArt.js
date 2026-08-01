// Speed streak, crash flash, and near-miss spark — small additive-blended sprites. Sessions 08/09
// decide when/where to spawn these; this module only builds the reusable textures + sprite
// factories.
import * as THREE from 'three';
import { PALETTE } from './palette.js';

const SIZE = 128;

function makeCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  return { canvas, ctx: canvas.getContext('2d') };
}

function toTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function drawStreak(ctx) {
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  // Long and thin: bright core fading to transparent along its length, tapering in thickness too.
  const gradient = ctx.createLinearGradient(0, cy, SIZE, cy);
  gradient.addColorStop(0, 'rgba(255,255,255,0)');
  gradient.addColorStop(0.5, PALETTE.effects.streak);
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(cx, cy, SIZE / 2, SIZE * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCrashFlash(ctx) {
  const cx = SIZE / 2;
  const cy = SIZE / 2;

  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, SIZE / 2);
  glow.addColorStop(0, '#ffffff');
  glow.addColorStop(0.35, PALETTE.effects.crashFlash);
  glow.addColorStop(1, 'rgba(255,90,60,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, SIZE / 2, 0, Math.PI * 2);
  ctx.fill();

  // Jagged impact spikes radiating out from center for a "burst" read, not just a soft blob.
  const spikes = 8;
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = SIZE * 0.02;
  for (let i = 0; i < spikes; i++) {
    const angle = (i / spikes) * Math.PI * 2;
    const innerR = SIZE * 0.18;
    const outerR = SIZE * (0.42 + (i % 2 === 0 ? 0.08 : 0));
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
    ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
    ctx.stroke();
  }
}

function drawNearMissSpark(ctx) {
  const cx = SIZE / 2;
  const cy = SIZE / 2;

  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, SIZE * 0.35);
  glow.addColorStop(0, '#ffffff');
  glow.addColorStop(0.5, PALETTE.effects.nearMiss);
  glow.addColorStop(1, 'rgba(245,226,107,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, SIZE * 0.35, 0, Math.PI * 2);
  ctx.fill();

  // Four-point sparkle cross through the center.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = SIZE * 0.035;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - SIZE * 0.42, cy);
  ctx.lineTo(cx + SIZE * 0.42, cy);
  ctx.moveTo(cx, cy - SIZE * 0.42);
  ctx.lineTo(cx, cy + SIZE * 0.42);
  ctx.stroke();
}

const DRAWERS = {
  speedStreak: drawStreak,
  crashFlash: drawCrashFlash,
  nearMissSpark: drawNearMissSpark,
};

export const EFFECT_TYPES = Object.keys(DRAWERS);

const materialCache = new Map();

function materialFor(type) {
  if (!materialCache.has(type)) {
    const { canvas, ctx } = makeCanvas();
    DRAWERS[type](ctx);
    const material = new THREE.SpriteMaterial({
      map: toTexture(canvas),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    materialCache.set(type, material);
  }
  return materialCache.get(type);
}

export function getEffectTexture(type) {
  return materialFor(type).map;
}

export function createEffectSprite(type) {
  return new THREE.Sprite(materialFor(type));
}

export function disposeEffectsArt() {
  materialCache.forEach((material) => {
    material.map.dispose();
    material.dispose();
  });
  materialCache.clear();
}
