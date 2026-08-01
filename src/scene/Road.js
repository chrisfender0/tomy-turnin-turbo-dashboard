import * as THREE from 'three';
import { ROAD_WIDTH, ROAD_LENGTH, FOG_NEAR, FOG_FAR, DASH_CYCLE } from '../config.js';
import { getRoadSurfaceTexture, getSkyGradientTexture } from '../assets/roadArt.js';
import { PALETTE } from '../assets/palette.js';

// Road plane runs from just past the camera to well beyond FOG_FAR, so the fogged-out far edge
// never ends in a visible hard line.
const ROAD_Z = -(ROAD_LENGTH / 2 - 10);

export class Road {
  constructor(scene) {
    this.scene = scene;
    // Seam for session 15's poles/signs: addSideElement() drops objects into this group.
    this.sideElements = new THREE.Group();
    scene.add(this.sideElements);

    scene.fog = new THREE.Fog(PALETTE.road.skyHorizon, FOG_NEAR, FOG_FAR);
    scene.background = new THREE.Color(PALETTE.road.skyHorizon);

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
    this.laneTexture = getRoadSurfaceTexture();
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
    const texture = getSkyGradientTexture();

    // Generously sized and parked behind the road's far edge — cheap backdrop, never needs to move.
    const geometry = new THREE.PlaneGeometry(500, 180);
    const material = new THREE.MeshBasicMaterial({ map: texture, fog: false, depthWrite: false });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, 50, -(ROAD_LENGTH / 2 + 5));
    this.scene.add(mesh);
  }
}
