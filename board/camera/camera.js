// Takes still pictures of the finished board, for the site. It runs in the browser that take.js opens.
//
// Each picture is the average of many frames, every one from a slightly different point on the lens.
// That gives clean edges and the soft background of a real camera.

import { BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';

import { createPower } from '../../reference/demo/baked-material.js';
import { createMirror } from '../../reference/demo/mirror.js';
import { createLoaders } from '../../reference/demo/stage.js';
import { addWorld } from '../../reference/demo/world.js';

// The lights around these places can be on or off: processor, Sentinel, cells, memory, Mystic India, antenna.
const LANDMARKS = [[-3, 0], [72, -33], [-80, 36], [-84, -37], [82, 32], [111, 0]];

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

const canvas = document.querySelector('canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#070F12');

const load = createLoaders(renderer);
const mirror = createMirror(1024);
const power = createPower({ groundOnly: true });
LANDMARKS.forEach(([x, z], i) => power.uSpot.value[i].set(x, z));

const [{ board }, surroundingsLit, surroundingsStandby] = await Promise.all([
  addWorld({ parent: scene, load, power, mirror, withFan: false }),
  load.probe('probe-on'),
  load.probe('probe-standby'),
]);

const glowing = scene.getObjectByName('Glow');
const glowingFrom = glowing.position.clone();

/** A sheet that fills the whole picture, for working on frames that are already drawn. */
function fullSheet(uniforms, fragmentShader, options) {
  const vertexShader = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false, ...options });

  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  sheet.frustumCulled = false;

  return new THREE.Scene().add(sheet);
}

/** Evenly scattered numbers between 0 and 1. Random ones would leave clumps, and clumps look like grain. */
function scattered(index, base) {
  let [result, share] = [0, 1 / base];

  for (let rest = index; rest > 0; rest = Math.floor(rest / base)) {
    result += (rest % base) * share;
    share /= base;
  }

  return result;
}

window.takePicture = (view) => {
  const { width, height, frames = 256, lens, bloom = 0.6, boost = 1, brightest = 6, shadeFoot = 0 } = view;

  scene.environment = view.isStandby ? surroundingsStandby : surroundingsLit;
  scene.environmentIntensity = view.surroundings ?? 1;
  scene.environmentRotation.y = THREE.MathUtils.degToRad(view.turnSurroundings ?? 0);
  power.uBoost.value = boost;
  power.uReach.value = view.lights;

  const camera = new THREE.PerspectiveCamera(view.fov, width / height, 0.1, 2000);
  const eye = new THREE.Vector3(...view.eye);
  camera.position.copy(eye);
  camera.lookAt(...view.target);
  camera.updateMatrixWorld();

  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const ahead = camera.getWorldDirection(new THREE.Vector3());
  const sharpAt = new THREE.Vector3(...view.focus).sub(eye).dot(ahead);

  // The chips on the memory sticks lean a hair in front of the years printed on them, which hides parts of the digits.
  // Moving everything that glows that little bit closer to the camera shows them whole.
  glowing.position.copy(glowingFrom).addScaledVector(ahead, -0.15);

  // Where the chosen places land in this picture, in percent from its left and top.
  const spots = Object.entries(view.spots ?? {}).map(([name, place]) => {
    const { x, y } = new THREE.Vector3(...place).project(camera);
    return [name, (x + 1) * 50, (1 - y) * 50];
  });

  // One stray bright frame can leave a white dot, so very bright values are held back before adding up.
  const frame = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType });
  const total = new THREE.WebGLRenderTarget(width, height, { type: THREE.FloatType, depthBuffer: false });
  const adding = fullSheet(
    { uFrame: { value: frame.texture }, uShare: { value: 1 / frames }, uBrightest: { value: brightest } },
    `uniform sampler2D uFrame; uniform float uShare; uniform float uBrightest; varying vec2 vUv;
     void main() { gl_FragColor = vec4(min(texture2D(uFrame, vUv).rgb, vec3(uBrightest)) * uShare, uShare); }`,
    { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor },
  );

  renderer.setSize(width, height, false);
  renderer.setClearColor(0x000000, 0);
  renderer.setRenderTarget(total);
  renderer.clear();

  for (let i = 1; i <= frames; i++) {
    // Points on the lens, laid out like the seeds of a sunflower: no gaps and no rows.
    // Any other pattern shows up in the blur as stacked copies of an edge.
    const [out, angle] = [Math.sqrt((i - 0.5) / frames) * lens, i * GOLDEN_ANGLE];
    const [x, y] = [Math.cos(angle) * out, Math.sin(angle) * out];

    // Move across the lens, and turn the view back so that everything at the sharp distance stays in place.
    // The extra slip of less than a pixel is what smooths the edges.
    camera.position.copy(eye).addScaledVector(right, x).addScaledVector(up, y);
    camera.updateProjectionMatrix();
    const { elements } = camera.projectionMatrix;
    elements[8] -= (elements[0] * x) / sharpAt + ((scattered(i, 2) - 0.5) * 2) / width;
    elements[9] -= (elements[5] * y) / sharpAt + ((scattered(i, 3) - 0.5) * 2) / height;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();

    mirror.update(renderer, scene, camera, [...board]);
    renderer.setRenderTarget(frame);
    renderer.clear();
    renderer.render(scene, camera);

    renderer.setRenderTarget(total);
    renderer.autoClear = false;
    renderer.render(adding, camera);
    renderer.autoClear = true;
  }

  renderer.setRenderTarget(null);

  const developed = fullSheet(
    { uTotal: { value: total.texture }, uShadeFoot: { value: shadeFoot } },
    `uniform sampler2D uTotal; uniform float uShadeFoot; varying vec2 vUv;
     void main() {
       float shade = uShadeFoot > 0.0 ? mix(0.05, 1.0, smoothstep(0.0, uShadeFoot, vUv.y)) : 1.0;
       gl_FragColor = vec4(texture2D(uTotal, vUv).rgb * shade, 1.0);
     }`,
  );
  const glow = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.85, luminanceSmoothing: 0.25, intensity: bloom, radius: 0.72 });
  const colours = new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL });

  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
  composer.addPass(new RenderPass(developed, camera));
  composer.addPass(new EffectPass(camera, glow, colours));
  composer.setSize(width, height);
  composer.render(0.016);

  const picture = canvas.toDataURL('image/png');
  for (const thing of [composer, frame, total]) thing.dispose();

  return { picture, spots };
};

document.body.dataset.ready = 'yes';
