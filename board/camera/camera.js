// The camera. It runs in the browser that take.js opens, and draws stills, films and the ride.
//
// Each picture is the average of many frames, every one from a slightly different point on the lens.
// That gives clean edges and the soft background of a real camera.

import { BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';

import { films, LOOP } from './films.js';
import { rides } from './ride.js';
import { buildScene } from './scene.js';
import { createSignal, createSparks, createTraffic } from './traffic.js';
import { views } from './views.js';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** How long the shutter is open for one frame of a film, in seconds. */
const SHUTTER = 1 / 40;

const canvas = document.querySelector('canvas');
const { renderer, scene, board, solids, lamps, rotor, power, setMood, draw, bringLampsCloser } = await buildScene(canvas);

const traffic = createTraffic();
const surge = createTraffic({ isSurge: true, width: 0.7, pool: 0.5 });
const sparks = createSparks();
const signal = createSignal();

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

function openCamera({ eye, target, fov, focus, sharpAt, lens = 0 }, width, height) {
  const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 2000);
  const from = new THREE.Vector3(...eye);
  camera.position.copy(from);
  camera.lookAt(...target);
  camera.updateMatrixWorld();

  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  const ahead = camera.getWorldDirection(new THREE.Vector3());
  const distance = sharpAt ?? new THREE.Vector3(...focus).sub(from).dot(ahead);
  bringLampsCloser(ahead);

  /** Goes to one of the points on the lens. */
  function step(i, frames) {
    // Points laid out like the seeds of a sunflower: no gaps and no rows.
    // Any other pattern shows up in the blur as stacked copies of an edge.
    const [out, angle] = [Math.sqrt((i - 0.5) / frames) * lens, i * GOLDEN_ANGLE];
    const [x, y] = [Math.cos(angle) * out, Math.sin(angle) * out];

    // Move across the lens, and turn the view back so that everything at the sharp distance stays in place.
    // The extra slip of less than a pixel is what smooths the edges.
    camera.position.copy(from).addScaledVector(right, x).addScaledVector(up, y);
    camera.updateProjectionMatrix();
    const { elements } = camera.projectionMatrix;
    elements[8] -= (elements[0] * x) / distance + ((scattered(i, 2) - 0.5) * 2) / width;
    elements[9] -= (elements[5] * y) / distance + ((scattered(i, 3) - 0.5) * 2) / height;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
  }

  /** Where a place on the board lands in the picture, from its lower left corner. */
  function spot(place) {
    camera.position.copy(from);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const { x, y } = new THREE.Vector3(...place).project(camera);
    return [(x + 1) / 2, (y + 1) / 2];
  }

  return { camera, step, spot };
}

/** Averages many frames into one. One stray bright frame can leave a white dot, so very bright values are held back first. */
function createExposure(width, height) {
  const frame = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType });
  const share = { value: 1 };
  const brightest = { value: 6 };
  const adding = fullSheet(
    { uFrame: { value: frame.texture }, uShare: share, uBrightest: brightest },
    `uniform sampler2D uFrame; uniform float uShare; uniform float uBrightest; varying vec2 vUv;
     void main() { gl_FragColor = vec4(min(texture2D(uFrame, vUv).rgb, vec3(uBrightest)) * uShare, uShare); }`,
    { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor },
  );

  const film = () => new THREE.WebGLRenderTarget(width, height, { type: THREE.FloatType, depthBuffer: false });

  function expose(target, { camera, step }, frames, drawFrame, limit = 6) {
    [share.value, brightest.value] = [1 / frames, limit];
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(target);
    renderer.clear();

    for (let i = 1; i <= frames; i++) {
      step(i, frames);
      drawFrame(camera, frame);

      renderer.setRenderTarget(target);
      renderer.autoClear = false;
      renderer.render(adding, camera);
      renderer.autoClear = true;
    }

    renderer.setRenderTarget(null);
    return target;
  }

  return { film, expose };
}

/** Glow around what's bright, and colours for a screen. */
function createDarkroom(width, height, sheet, bloom) {
  const camera = new THREE.PerspectiveCamera();
  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
  composer.addPass(new RenderPass(sheet, camera));
  composer.addPass(
    new EffectPass(
      camera,
      new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.85, luminanceSmoothing: 0.25, intensity: bloom, radius: 0.72 }),
      new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    ),
  );
  composer.setSize(width, height);

  return {
    develop() {
      composer.render(0.016);
      return canvas.toDataURL('image/png');
    },
    dispose: () => composer.dispose(),
  };
}

// ---------- stills ----------

const mood = ({ lights, ...view }) => ({ ...view, reach: lights });

function takePicture(name, isDraft) {
  const { width, height, frames = isDraft ? 20 : 256, bloom = 0.6, brightest, shadeFoot = 0, spots = {}, ...view } = views[name];
  setMood(mood(view));

  const { film, expose } = createExposure(width, height);
  const lens = openCamera(view, width, height);
  const landed = Object.entries(spots).map(([spot, place]) => [spot, ...lens.spot(place)]);
  const total = expose(film(), lens, frames, draw, brightest);

  const sheet = fullSheet(
    { uTotal: { value: total.texture }, uShadeFoot: { value: shadeFoot } },
    `uniform sampler2D uTotal; uniform float uShadeFoot; varying vec2 vUv;
     void main() {
       float shade = uShadeFoot > 0.0 ? mix(0.05, 1.0, smoothstep(0.0, uShadeFoot, vUv.y)) : 1.0;
       gl_FragColor = vec4(texture2D(uTotal, vUv).rgb * shade, 1.0);
     }`,
  );
  const darkroom = createDarkroom(width, height, sheet, bloom);
  const picture = darkroom.develop();
  for (const thing of [darkroom, total]) thing.dispose();

  return { picture, spots: landed };
}

// ---------- films from a camera that stands still ----------

// Black copies of everything, so the traffic can be drawn on its own and still disappear behind the parts.
// The places are the same scene, painted with where each point is on the board.
const plain = (fragmentShader) =>
  new THREE.ShaderMaterial({
    uniforms: { uGroundOnly: power.uGroundOnly },
    vertexShader: `uniform float uGroundOnly; attribute vec4 aIdle; varying vec3 vPlace;
      void main() {
        float id = floor(aIdle.a * 255.0 + 0.5);
        vec4 place = vec4(uGroundOnly > 0.5 && (id == 18.0 || id == 20.0) ? vec3(0.0) : position, 1.0);
        #ifdef USE_INSTANCING
          place = instanceMatrix * place;
        #endif
        place = modelMatrix * place;
        vPlace = place.xyz;
        gl_Position = projectionMatrix * viewMatrix * place;
      }`,
    fragmentShader,
  });
const black = plain('void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); }');
const places = plain('varying vec3 vPlace; void main() { gl_FragColor = vec4(vPlace.x, 1.0, vPlace.z, 1.0); }');

function paintedWith(material, drawFrame) {
  const before = [];
  scene.traverse((thing) => {
    if (!thing.isMesh || traffic.group.children.includes(thing) || surge.group.children.includes(thing)) return;
    before.push([thing, thing.material]);
    thing.material = material;
  });
  const { background } = scene;
  scene.background = null;

  drawFrame();

  scene.background = background;
  for (const [thing, own] of before) thing.material = own;
}

let set;

function prepareFilm(name, isDraft) {
  const { view: viewName, isOnlyLights, ...size } = films[name];
  const [width, height] = [size.width, size.height].map((side) => Math.round(side * (isDraft ? 0.4 : 1)));
  const { frames = isDraft ? 24 : 128, bloom = 0.6, brightest, shadeFoot = 0, ...view } = views[`${viewName}-lit`];
  const standby = views[`${viewName}-standby`] ?? views[`${viewName}-lit`];

  const { film, expose } = createExposure(width, height);
  const lens = openCamera(view, width, height);

  // Without these three, the picture stays black and only the lights are left.
  const [lit, idle, place] = [film(), film(), film()];
  setMood(mood(view));

  if (!isOnlyLights) {
    expose(lit, lens, frames, draw, brightest);
    setMood(mood(standby));
    expose(idle, lens, frames, draw, brightest);
    setMood(mood(view));
    paintedWith(places, () => expose(place, lens, 16, plainDraw, 1e6));
  }

  const lights = film();
  const uniforms = {
    uIdle: { value: idle.texture },
    uLit: { value: lit.texture },
    uPlace: { value: place.texture },
    uLights: { value: lights.texture },
    uShadeFoot: { value: shadeFoot },
    uSpot: power.uSpot,
    uReach: { value: view.lights },
    uFront: { value: 0 },
    uAspect: { value: width / height },
    uFlash: { value: [new THREE.Vector4(), new THREE.Vector4()] },
  };
  const sheet = fullSheet(
    uniforms,
    `uniform sampler2D uIdle; uniform sampler2D uLit; uniform sampler2D uPlace; uniform sampler2D uLights;
     uniform float uShadeFoot; uniform vec2 uSpot[6]; uniform float uReach[6]; uniform float uFront; uniform float uAspect; uniform vec4 uFlash[2];
     varying vec2 vUv;
     void main() {
       // Green says how much of this pixel is board. Behind the board there is nothing to light.
       vec3 found = texture2D(uPlace, vUv).rgb;
       vec2 place = found.rb / max(found.g, 0.001);
       float on = 0.0;
       float front = 0.0;
       for (int i = 0; i < 6; i++) {
         float gap = distance(place, uSpot[i]);
         on = max(on, 1.0 - smoothstep(uReach[i] - 22.0, uReach[i], gap));
         if (uReach[i] > 4.0) front = max(front, exp(-pow((gap - uReach[i] + 14.0) / 9.0, 2.0)));
       }
       vec3 colour = mix(texture2D(uIdle, vUv).rgb, texture2D(uLit, vUv).rgb, on * found.g);
       colour *= 1.0 + front * uFront * found.g * 1.6;
       colour += texture2D(uLights, vUv).rgb;
       for (int i = 0; i < 2; i++) {
         float far = length((vUv - uFlash[i].xy) * vec2(uAspect, 1.0)) / max(uFlash[i].z, 0.0001);
         colour += vec3(1.0, 0.32, 0.08) * uFlash[i].w * (exp(-far * far) + 0.25 * exp(-far * 1.1));
       }
       float shade = uShadeFoot > 0.0 ? mix(0.05, 1.0, smoothstep(0.0, uShadeFoot, vUv.y)) : 1.0;
       gl_FragColor = vec4(colour * shade, 1.0);
     }`,
  );

  // Alone on black, every flaw in the soft background would show, so these films get more exposures.
  const exposures = isDraft ? 12 : isOnlyLights ? 40 : 24;
  set = { name, lens, lights, expose, exposures, uniforms, darkroom: createDarkroom(width, height, sheet, bloom) };
}

function plainDraw(camera, target) {
  renderer.setRenderTarget(target);
  renderer.clear();
  renderer.render(scene, camera);
}

function filmFrame(i) {
  const { lens, lights, expose, exposures, uniforms, darkroom, name } = set;
  const { reach, front = 0, flashes = [], traffic: flow, surge: since } = films[name].at(i);

  uniforms.uReach.value = reach;
  uniforms.uFront.value = front;
  uniforms.uFlash.value.forEach((flash, k) => {
    const { place, size, amount } = flashes[k] ?? { place: [0, 0, 0], size: 1, amount: 0 };
    flash.set(...lens.spot(place), size, amount);
  });

  traffic.setHaze(0);
  scene.add(traffic.group);
  if (since !== undefined) {
    surge.update(since);
    scene.add(surge.group);
  }

  // The traffic moves on while the shutter is open, like in a real camera.
  let exposure = 0;
  const drawMoving = (camera, target) => {
    if (flow) traffic.update(flow.time + (scattered(++exposure, 5) - 0.5) * SHUTTER, flow.strength);
    plainDraw(camera, target);
  };
  paintedWith(black, () => expose(lights, lens, exposures, drawMoving, 1e6));
  scene.remove(traffic.group, surge.group);

  return darkroom.develop();
}

// ---------- the ride ----------

function prepareRide(name, isDraft) {
  const samples = isDraft ? 6 : 18;
  const [width, height] = [rides[name].width, rides[name].height].map((side) => Math.round(side * (isDraft ? 0.4 : 1)));
  const { film, expose } = createExposure(width, height);
  const total = film();
  const sheet = fullSheet({ uTotal: { value: total.texture } }, 'uniform sampler2D uTotal; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(uTotal, vUv).rgb, 1.0); }');

  scene.add(traffic.group, sparks.mesh, signal.mesh);
  set = { name, total, expose, samples, width, height, darkroom: createDarkroom(width, height, sheet, 0.6) };
}

function rideFrame(i) {
  const { name, total, expose, samples, width, height, darkroom } = set;
  const { frames, at } = rides[name];
  const { mood: light, sent, ...view } = at(i / (frames - 1));

  const time = (i / frames) * LOOP * 1.25;

  setMood(light);
  for (const lights of [traffic, sparks]) {
    lights.setHaze(light.fog);
    lights.update(time);
  }
  // From high above, sparks would only look like dust.
  sparks.mesh.visible = light.world;
  signal.update(sent);
  rotor.rotation.y = -i * 0.07;

  expose(total, openCamera(view, width, height), samples, draw);
  return darkroom.develop();
}

Object.assign(window, { takePicture, prepareFilm, filmFrame, prepareRide, rideFrame });
document.body.dataset.ready = 'yes';
