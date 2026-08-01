// Warms every generated-asset cache up front. Generating a texture/geometry mid-run causes a
// frame hitch, so this runs once before the render loop starts (see plan/03-asset-generation.md).
import { getRoadSurfaceTexture, getSkyGradientTexture } from './roadArt.js';
import { CAR_VARIANTS, getCarTemplate } from './carArt.js';
import { getBarrierMesh, getConeMesh, getBoulderMesh, getCrashedCarGroup } from './obstacleArt.js';
import { CRITTER_TYPES, createCritterSprite } from './critterArt.js';
import { EFFECT_TYPES, getEffectTexture } from './effectsArt.js';

export function preloadAssets() {
  getRoadSurfaceTexture();
  getSkyGradientTexture();

  CAR_VARIANTS.forEach((variant) => getCarTemplate(variant));

  getBarrierMesh();
  getConeMesh();
  getBoulderMesh(0);
  getBoulderMesh(1);
  getCrashedCarGroup();

  CRITTER_TYPES.forEach((type) => createCritterSprite(type));
  EFFECT_TYPES.forEach((type) => getEffectTexture(type));
}
