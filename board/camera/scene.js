// The finished board, loaded with the demo's own code. The stills and the films both use it.

import * as THREE from 'three';

import { createPower } from '../../reference/demo/baked-material.js';
import { createMirror } from '../../reference/demo/mirror.js';
import { createLoaders } from '../../reference/demo/stage.js';
import { addWorld } from '../../reference/demo/world.js';

// The lights around these places can be on or off: processor, Sentinel, cells, memory, Mystic India, antenna.
const LANDMARKS = [[-3, 0], [72, -33], [-80, 36], [-84, -37], [82, 32], [111, 0]];

const VOID = new THREE.Color('#070F12');
const HAZE = new THREE.Color().setRGB(0.004, 0.036, 0.049);

// Even haze that starts just in front of the camera, the same curve the demo uses.
THREE.ShaderChunk.fog_fragment = /* glsl */ `
  #ifdef USE_FOG
    float fogFactor = 1.0 - exp(-fogDensity * max(vFogDepth - 8.0, 0.0));
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
  #endif`;

export async function buildScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(VOID, 0);

  const load = createLoaders(renderer);
  const mirror = createMirror(1024);
  const power = createPower({ groundOnly: true });
  LANDMARKS.forEach(([x, z], i) => power.uSpot.value[i].set(x, z));

  const [{ board, rotor, info }, surroundingsLit, surroundingsStandby] = await Promise.all([
    addWorld({ parent: scene, load, power, mirror }),
    load.probe('probe-on'),
    load.probe('probe-standby'),
  ]);

  const someCaps = scene.children.filter((thing) => thing.isInstancedMesh && thing.material.isMeshBasicMaterial);
  const allCaps = litCaps(info.cells);
  scene.add(...allCaps);
  const solids = scene.getObjectByName('Still');
  const lamps = scene.getObjectByName('Glow');
  const lampsFrom = lamps.position.clone();
  const heat = { value: 0 };
  scene.add(redisBody(solids));
  hideSpeck(solids);
  letHeatSinkGlow(solids.material, heat);

  /** Sets the light. `world` adds what hangs above and stands around the board: the fan, its pipes and the walls.
      `cells` says which of the 700 are lit: some, all or none. */
  function setMood({ reach, isStandby = false, cells = isStandby ? 'none' : 'some', world = false, haze = 0, fog = 0, surroundings = 1, turnSurroundings = 0, boost = 1, heat: sinkHeat = 0 }) {
    heat.value = sinkHeat;
    power.uReach.value = reach;
    power.uBoost.value = boost;
    power.uGroundOnly.value = world ? 0 : 1;
    rotor.visible = world;
    for (const cap of someCaps) cap.visible = cells === 'some';
    for (const cap of allCaps) cap.visible = cells === 'all';

    scene.environment = isStandby ? surroundingsStandby : surroundingsLit;
    scene.environmentIntensity = surroundings;
    scene.environmentRotation.y = THREE.MathUtils.degToRad(turnSurroundings);

    scene.fog.density = fog;
    scene.fog.color.copy(VOID).lerp(HAZE, haze);
    scene.background = scene.fog.color;
  }

  /** Draws the scene once, with the wet road's reflections. */
  function draw(camera, target) {
    mirror.update(renderer, scene, camera, board);

    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, camera);
  }

  /** The chips on the memory sticks lean a hair in front of the years printed on them, which hides parts of the digits.
      Moving everything that glows a little towards the camera, and out of the chips, shows them whole. */
  function bringLampsCloser(ahead) {
    lamps.position.copy(lampsFrom).addScaledVector(ahead, -0.15);
    lamps.position.z += 0.1;
  }

  return { renderer, scene, board, solids, lamps, rotor, power, info, setMood, draw, bringLampsCloser };
}

/** Metal that gets hot: Sentinel's heat sink glows from its foot up, and most of all deep between the fins. */
function letHeatSinkGlow(material, heat) {
  const { onBeforeCompile } = material;

  material.onBeforeCompile = (shader) => {
    onBeforeCompile(shader);
    shader.uniforms.uHeat = heat;

    // Number 10 is Sentinel in the model's own list of parts, and the heat sink is 13 high.
    shader.vertexShader = shader.vertexShader
      .replace('varying vec3 vBase;', 'varying float vHot; varying vec3 vBase;')
      .replace('vBase = aBase.rgb * aBase.rgb;', `vBase = aBase.rgb * aBase.rgb;
        vHot = floor(aIdle.a * 255.0 + 0.5) == 10.0 ? clamp(1.0 - placed.y / 13.0, 0.0, 1.0) : 0.0;`);

    shader.fragmentShader = shader.fragmentShader
      .replace('varying vec3 vBase;', 'uniform float uHeat; varying float vHot; varying vec3 vBase;')
      .replace('totalEmissiveRadiance = vBase * lamp * uLightScale;', `totalEmissiveRadiance = vBase * lamp * uLightScale;
        totalEmissiveRadiance += uHeat * mix(vec3(0.3, 0.014, 0.0), vec3(2.0, 0.36, 0.035), vHot * vHot) * pow(vHot, 1.15);`);
  };
}

/** A light on top of every cell. The ones that are ice in the model's own pattern stay ice, and all others are ember. */
function litCaps(cells) {
  const place = new THREE.Matrix4();
  const colours = [
    [([, , kind]) => kind !== 2, new THREE.Color('#FF6A1A').multiplyScalar(1.9)],
    [([, , kind]) => kind === 2, new THREE.Color('#BFE8FF').multiplyScalar(1.3)],
  ];

  return colours.map(([belongs, color]) => {
    const those = cells.filter(belongs);
    const caps = new THREE.InstancedMesh(new THREE.CircleGeometry(0.4, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color }), those.length);
    those.forEach(([x, z], i) => caps.setMatrixAt(i, place.makeTranslation(x, 3.06, z)));
    caps.frustumCulled = false;
    return caps;
  });
}

/** One loose speck of the model floats far below the board. Tuck it in under the processor, where nobody can see it. */
function hideSpeck({ geometry, matrixWorld }) {
  const { position } = geometry.attributes;
  const point = new THREE.Vector3();
  const hidden = new THREE.Vector3(0, 0.5, 0).applyMatrix4(matrixWorld.clone().invert());

  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i).applyMatrix4(matrixWorld);
    if (point.y < -40 && Math.hypot(point.x, point.z) < 3) position.setXYZ(i, hidden.x, hidden.y, hidden.z);
  }
  position.needsUpdate = true;
}

/** The front of the Redis chip sank when the model was simplified, and hid half of its name.
    This is the same chip with straight sides, in its own colour and light. */
function redisBody(solids) {
  const { position, aBase, aOn, aIdle } = solids.geometry.attributes;
  const point = new THREE.Vector3();
  const outline = new THREE.Box2();
  const intact = [];

  solids.updateMatrixWorld(true);
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i).applyMatrix4(solids.matrixWorld);
    const isRedis = Math.abs(point.x - 24) < 5.6 && Math.abs(point.z) < 7.6 && point.y > 0.5 && point.y < 2.42;
    if (!isRedis) continue;

    outline.expandByPoint(new THREE.Vector2(point.x, point.z));
    if (point.y > 2.36) intact.push(i);
  }

  const [foot, head] = [0.35, 2.415];
  const [size, middle] = [outline.getSize(new THREE.Vector2()), outline.getCenter(new THREE.Vector2())];
  const shape = new THREE.BoxGeometry(size.x + 0.03, head - foot, size.y + 0.03);

  for (const [name, values, sides] of [['aBase', aBase, 0.8], ['aOn', aOn, 0.72], ['aIdle', aIdle, 0.72]]) {
    const average = ['getX', 'getY', 'getZ', 'getW'].map((get) => intact.reduce((sum, i) => sum + values[get](i), 0) / intact.length);

    const colours = Array.from({ length: shape.attributes.position.count }, (_, i) => {
      const shade = shape.attributes.normal.getY(i) > 0.5 ? 1 : sides;
      return [average[0] * shade, average[1] * shade, average[2] * shade, average[3]];
    });
    shape.setAttribute(name, new THREE.Float32BufferAttribute(colours.flat(), 4));
  }

  const body = new THREE.Mesh(shape, solids.material);
  body.position.set(middle.x, (head + foot) / 2, middle.y);
  return body;
}
