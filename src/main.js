import * as THREE from 'three';

const canvas = document.getElementById('app');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0e0e14);

// Perspective, not orthographic — the road needs a real vanishing point (D-001).
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 2, 5);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const ambient = new THREE.AmbientLight(0xffffff, 0.8);
const directional = new THREE.DirectionalLight(0xffffff, 0.6);
directional.position.set(2, 3, 5);
scene.add(ambient, directional);

// Placeholder box so the render pipeline is visibly working — replaced by the road/car in session 2+.
const box = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: 0x4f8ef7 })
);
scene.add(box);

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);

const timer = new THREE.Timer();

function animate() {
  requestAnimationFrame(animate);
  timer.update();
  const deltaTime = timer.getDelta();
  box.rotation.x += deltaTime * 0.6;
  box.rotation.y += deltaTime * 0.8;
  renderer.render(scene, camera);
}

animate();
