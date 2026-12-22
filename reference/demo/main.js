// Drive around the board. WASD or arrow keys, Shift to boost, one thumb on a phone.
// P switches the machine between standby and running.

import * as THREE from 'three';
import { createPower } from './baked-material.js';
import { createMirror } from './mirror.js';
import { createLoaders, createStage, lite, still } from './stage.js';
import { createTraffic } from './traffic.js';
import { addWorld } from './world.js';

const HAZE = new THREE.Color().setRGB(0.004, 0.036, 0.049);

// Even haze that starts just past the car, the same curve the film render used.
THREE.ShaderChunk.fog_fragment = /* glsl */ `
  #ifdef USE_FOG
    float fogFactor = 1.0 - exp(-fogDensity * max(vFogDepth - 8.0, 0.0));
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
  #endif`;

const { canvas, renderer, scene, camera, composer } = createStage({ fov: 54, background: HAZE });
scene.fog = new THREE.FogExp2(HAZE, 0.005);

const load = createLoaders(renderer);
const mirror = createMirror(lite ? 16 : 1024);
const power = createPower();
if (lite) mirror.uniforms.uMirrorAmount.value = 0;

const [{ board, rotor }, car, groundImage, probeOn, probeIdle] = await Promise.all([
  addWorld({ parent: scene, load, power, mirror }),
  load.model('car'),
  load.image('ground.png'),
  load.probe('probe-on'),
  load.probe('probe-standby'),
]);

// Things the road should not mirror.
const hidden = [...board];

// ---------- light you can see in the air ----------

function beam(top, bottom, topRadius, bottomRadius, strength) {
  const axis = new THREE.Vector3().subVectors(top, bottom);
  const geometry = new THREE.CylinderGeometry(topRadius, bottomRadius, axis.length(), 64, 1, true);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uColour: { value: new THREE.Color('#FF9A4A').multiplyScalar(strength) } },
    vertexShader: `varying vec2 vUv; varying vec3 vNormalView; varying vec3 vEye;
      void main() { vUv = uv; vec4 eye = modelViewMatrix * vec4(position, 1.0); vEye = -eye.xyz; vNormalView = normalMatrix * normal; gl_Position = projectionMatrix * eye; }`,
    fragmentShader: `uniform vec3 uColour; varying vec2 vUv; varying vec3 vNormalView; varying vec3 vEye;
      void main() { float edge = pow(abs(dot(normalize(vNormalView), normalize(vEye))), 1.6); gl_FragColor = vec4(uColour * edge * vUv.y * vUv.y, 1.0); }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(top).add(bottom).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize());
  scene.add(mesh);
  hidden.push(mesh);
}

beam(new THREE.Vector3(69, 62, 0), new THREE.Vector3(40, 0, 0), 40, 66, 0.035);
beam(new THREE.Vector3(98, 118, 0), new THREE.Vector3(69, 74, 0), 10, 44, 0.09);

const traffic = createTraffic();
scene.add(traffic.mesh);

// ---------- the car ----------

const you = new THREE.Group();
you.add(car.scene);
scene.add(you);

const wheels = ['WheelFL', 'WheelFR', 'WheelRL', 'WheelRR'].map((name) => car.scene.getObjectByName(name));
for (const wheel of wheels) wheel.rotation.order = 'YXZ';

// A soft shadow under the car. The bake already holds every other shadow.
const shadowCanvas = Object.assign(document.createElement('canvas'), { width: 256, height: 128 });
const pen = shadowCanvas.getContext('2d');
pen.filter = 'blur(9px)';
pen.fillRect(34, 30, 188, 68);

const shadow = new THREE.Mesh(
  new THREE.PlaneGeometry(8.6, 4.9).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, opacity: 0.92, depthWrite: false }),
);
shadow.position.y = 0.03;
you.add(shadow);
hidden.push(shadow);

// ---------- power ----------

const LANDMARKS = [[-3, 0], [72, -33], [-80, 36], [-84, -37], [82, 32], [111, 0]];
const ALL_LIT = 420;
let running = !new URLSearchParams(location.search).has('standby');

LANDMARKS.forEach(([x, z], i) => power.uSpot.value[i].set(x, z));
power.uReach.value.fill(running ? ALL_LIT : 0);
scene.environment = running ? probeOn : probeIdle;

// ---------- driving: small and arcade-like, no physics engine ----------

const state = { x: -86, z: 0.4, heading: 0, speed: 0, steer: 0 };
const keys = new Set();
addEventListener('keydown', (event) => {
  keys.add(event.code);
  if (event.code === 'KeyP') {
    running = !running;
    scene.environment = running ? probeOn : probeIdle;
  }
});
addEventListener('keyup', (event) => keys.delete(event.code));

const thumb = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
canvas.addEventListener('pointerdown', (event) => Object.assign(thumb, { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0 }));
addEventListener('pointermove', (event) => {
  if (event.pointerId === thumb.id) Object.assign(thumb, { dx: event.clientX - thumb.x, dy: event.clientY - thumb.y });
});
for (const name of ['pointerup', 'pointercancel']) addEventListener(name, () => Object.assign(thumb, { id: null, dx: 0, dy: 0 }));

const pressed = (...codes) => codes.some((code) => keys.has(code));
const clamp = THREE.MathUtils.clamp;

function drive(step) {
  const push = clamp((pressed('KeyW', 'ArrowUp') ? 1 : 0) - (pressed('KeyS', 'ArrowDown') ? 1 : 0) - thumb.dy / 70, -1, 1);
  const turn = clamp((pressed('KeyA', 'ArrowLeft') ? 1 : 0) - (pressed('KeyD', 'ArrowRight') ? 1 : 0) - thumb.dx / 70, -1, 1);
  const top = pressed('ShiftLeft', 'ShiftRight') ? 42 : 28;

  state.speed += (push * top - state.speed) * (1 - Math.exp(-step * (push ? 1.7 : 1.1)));
  state.steer += (turn * 0.52 - state.steer) * (1 - Math.exp(-step * 9));
  state.heading += state.speed * Math.tan(state.steer) * step / 9.5;

  const nextX = state.x + Math.cos(state.heading) * state.speed * step;
  const nextZ = state.z - Math.sin(state.heading) * state.speed * step;

  if (free(nextX, nextZ)) Object.assign(state, { x: nextX, z: nextZ });
  else state.speed *= -0.25;
}

// One small picture says where the car may go: white is road or open board, black is a part.
const groundCanvas = Object.assign(document.createElement('canvas'), { width: groundImage.image.width, height: groundImage.image.height });
const groundPen = groundCanvas.getContext('2d', { willReadFrequently: true });
groundPen.drawImage(groundImage.image, 0, 0);
const ground = groundPen.getImageData(0, 0, groundCanvas.width, groundCanvas.height).data;

function free(x, z) {
  const along = Math.cos(state.heading) * 2.4;
  const across = -Math.sin(state.heading) * 2.4;

  return [1, 0, -1].every((k) => {
    const column = Math.floor((x + along * k + 120) * groundCanvas.width / 240);
    const line = Math.floor((z + across * k + 60) * groundCanvas.height / 120);
    return column >= 0 && line >= 0 && column < groundCanvas.width && line < groundCanvas.height && ground[(line * groundCanvas.width + column) * 4] > 127;
  });
}

const eye = new THREE.Vector3();
const target = new THREE.Vector3();
const chase = { eye: new THREE.Vector3(-96.6, 2.1, 3.9), target: new THREE.Vector3(-70, 5.6, -1.5) };

function follow(step) {
  const ahead = new THREE.Vector3(Math.cos(state.heading), 0, -Math.sin(state.heading));
  const side = new THREE.Vector3(-ahead.z, 0, ahead.x);
  const wide = 1 + Math.abs(state.speed) / 90;

  eye.set(state.x, 0, state.z).addScaledVector(ahead, -10.6 * wide).addScaledVector(side, 3.5 * (1 - Math.min(1, Math.abs(state.speed) / 24)));
  eye.y = 2.1 + Math.abs(state.speed) * 0.07;
  target.set(state.x, 0, state.z).addScaledVector(ahead, 16).addScaledVector(side, -1.9 * (1 - Math.min(1, Math.abs(state.speed) / 24)));
  target.y = 5.6 - Math.abs(state.speed) * 0.09;

  const ease = 1 - Math.exp(-step * 5);
  chase.eye.lerp(eye, ease);
  chase.target.lerp(target, ease);
  camera.position.copy(chase.eye);
  camera.lookAt(chase.target);
  camera.fov = 54 + 12 * Math.min(1, Math.abs(state.speed) / 42);
  camera.updateProjectionMatrix();
}

// ---------- frame loop ----------

let roll = 0;

function frame(step) {
  if (!still) drive(step);
  follow(still ? 10 : step);

  you.position.set(state.x, 0, state.z);
  you.rotation.y = state.heading;
  car.scene.rotation.x = -state.steer * Math.min(1, Math.abs(state.speed) / 24) * 0.09;

  roll += (state.speed * step) / 0.57;
  wheels.forEach((wheel, i) => wheel.rotation.set(roll, i < 2 ? state.steer : 0, 0));
  rotor.rotation.y -= step * 1.4;
  traffic.update(step);

  const reach = power.uReach.value;
  for (let i = 0; i < reach.length; i++) reach[i] = clamp(reach[i] + (running ? 1 : -1.6) * step * 110, 0, ALL_LIT);

  renderer.info.reset();
  if (!lite) mirror.update(renderer, scene, camera, hidden);
  composer.render(step);
}

window.demo = { renderer, state, frame, keys };

if (still) {
  frame(0.016);
} else {
  let last = performance.now();

  renderer.setAnimationLoop((now) => {
    frame(Math.min(0.05, (now - last) / 1000));
    last = now;
  });
}

document.body.dataset.ready = 'yes';
