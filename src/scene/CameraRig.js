import * as THREE from 'three';
import {
  CAMERA_HEIGHT,
  CAMERA_BACK,
  CAMERA_FOV,
  CAMERA_FOV_MAX,
  CAMERA_DIP,
  CAMERA_PITCH_DEG,
} from '../config.js';

const PITCH_RAD = THREE.MathUtils.degToRad(CAMERA_PITCH_DEG);
// Forward direction is fixed by CAMERA_PITCH_DEG, not by a lookAt target — pitch alone controls
// how much of the screen is road vs. sky, independent of camera height/back placement.
const FORWARD = new THREE.Vector3(0, -Math.sin(PITCH_RAD), -Math.cos(PITCH_RAD));
const LOOK_TARGET = new THREE.Vector3();

// Perspective chase camera down the receding road (D-001). setSpeedFactor(t) is the single knob
// later sessions use to sell acceleration: FOV widens and the rig dips slightly as t -> 1, the
// cheapest sense-of-speed trick there is.
export class CameraRig {
  constructor(aspect) {
    this.camera = new THREE.PerspectiveCamera(CAMERA_FOV, aspect, 0.1, 300);
    this.speedFactor = 0;
    this._apply();
  }

  setSpeedFactor(t) {
    this.speedFactor = THREE.MathUtils.clamp(t, 0, 1);
    this._apply();
  }

  setAspect(aspect) {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  _apply() {
    const t = this.speedFactor;
    this.camera.fov = THREE.MathUtils.lerp(CAMERA_FOV, CAMERA_FOV_MAX, t);
    this.camera.position.set(0, CAMERA_HEIGHT - CAMERA_DIP * t, CAMERA_BACK);
    LOOK_TARGET.copy(this.camera.position).addScaledVector(FORWARD, 50);
    this.camera.lookAt(LOOK_TARGET);
    this.camera.updateProjectionMatrix();
  }
}
