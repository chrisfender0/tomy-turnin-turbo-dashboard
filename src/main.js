import * as THREE from 'three';
import { CameraRig } from './scene/CameraRig.js';
import { Road } from './scene/Road.js';
import { TEST_DRIVE_SPEED } from './config.js';
import { preloadAssets } from './assets/preload.js';

preloadAssets();

const canvas = document.getElementById('app');

const scene = new THREE.Scene();

const cameraRig = new CameraRig(window.innerWidth / window.innerHeight);
const road = new Road(scene);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const ambient = new THREE.AmbientLight(0xffffff, 0.8);
const directional = new THREE.DirectionalLight(0xffffff, 0.6);
directional.position.set(2, 3, 5);
scene.add(ambient, directional);

function resize() {
  cameraRig.setAspect(window.innerWidth / window.innerHeight);
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);

const timer = new THREE.Timer();

function animate() {
  requestAnimationFrame(animate);
  timer.update();
  const deltaTime = timer.getDelta();
  // TEST_DRIVE_SPEED is a stand-in so the road is visibly scrolling in this session's build —
  // session 06 (speed curve) replaces it with the real per-frame speed value.
  road.update(deltaTime, TEST_DRIVE_SPEED);
  renderer.render(scene, cameraRig.camera);
}

animate();
