// Traffic made of light: every streak is a request on its way over the board's real roads.

import * as THREE from 'three';

import { ROADS } from '../../reference/board-layout.js';
import { LOOP } from './films.js';

const EMBER = new THREE.Color('#FF6A1A');
const ICE = new THREE.Color('#BFE8FF');

const PIECES = 14;

// The way round the processor, once on each side.
const LEFT = ROADS[2].p;
const RIGHT = ROADS[3].p;

const ROUTES = [
  { lane: 2.6, stops: [[-120, 0], ...LEFT, [111, 0]] },
  { lane: 2.6, stops: [[-120, 0], ...RIGHT, [111, 0]] },
  // to the two app servers
  { lane: 1.1, stops: [[-120, 0], ...ROADS[7].p] },
  { lane: 1.1, stops: [[-120, 0], ...ROADS[8].p] },
  // on to Sentinel, Mystic India and the back road
  { lane: 1.1, stops: [...LEFT.slice(3), ...ROADS[9].p] },
  { lane: 1.1, stops: [...RIGHT.slice(3), ...ROADS[10].p] },
  { lane: 1.1, stops: [[31, 0], [42, 0], [50, 8], [50, 45], [57, 52], [102, 52]] },
  { lane: 1.6, stops: ROADS[12].p },
  // to the memory and the cells
  { lane: 1.1, stops: [[-120, 0], ...ROADS[13].p] },
  { lane: 1.1, stops: [[-120, 0], ...ROADS[14].p] },
  // the Redis shortcut and the two shards
  { lane: 1.1, stops: [...LEFT.slice(0, 4), [15.6, -21], [15.6, 21], [30.6, 21]] },
  { lane: 1.1, stops: [...LEFT.slice(2, 4), ...ROADS[5].p] },
  { lane: 1.1, stops: [...RIGHT.slice(2, 4), ...ROADS[6].p] },
];

/** The same road in its own lane: every stretch moves sideways, and the corners go where the moved stretches meet. */
function inLane(stops, lane) {
  const stretches = stops.slice(1).map(([bx, bz], i) => {
    const [ax, az] = stops[i];
    const length = Math.hypot(bx - ax, bz - az);
    const [dx, dz] = [(bx - ax) / length, (bz - az) / length];
    return { from: [ax - dz * lane, az + dx * lane], to: [bx - dz * lane, bz + dx * lane], dx, dz };
  });

  const corners = stretches.slice(1).map((next, i) => {
    const last = stretches[i];
    const turn = last.dx * next.dz - last.dz * next.dx;
    if (Math.abs(turn) < 1e-6) return last.to;

    const way = ((next.from[0] - last.from[0]) * next.dz - (next.from[1] - last.from[1]) * next.dx) / turn;
    return [last.from[0] + last.dx * way, last.from[1] + last.dz * way];
  });

  return [stretches[0].from, ...corners, stretches.at(-1).to];
}

/** Turns a list of corners into a road you can ask for a place and a direction. */
function measure(stops) {
  const stretches = [];
  let length = 0;

  for (let i = 1; i < stops.length; i++) {
    const [[ax, az], [bx, bz]] = [stops[i - 1], stops[i]];
    const size = Math.hypot(bx - ax, bz - az);
    stretches.push({ from: length, ax, az, dx: (bx - ax) / size, dz: (bz - az) / size });
    length += size;
  }

  function at(way) {
    const inside = THREE.MathUtils.clamp(way, 0, length);
    const { from, ax, az, dx, dz } = stretches.findLast((stretch) => stretch.from <= inside);
    return { x: ax + dx * (inside - from), z: az + dz * (inside - from), dx, dz };
  }

  return { length, at };
}

/** Random numbers that are the same every time, so a film can be made again. */
function createDice(seed) {
  let state = seed;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// When the machine comes on, power runs once from the antenna to the processor and on to the edge of the board.
const surge = [LEFT, RIGHT].map((side, i) => ({
  road: measure(inLane([[111, 0], ...[...side].reverse(), [-120, 0]], i === 0 ? 0.4 : -0.4)),
  tail: 40,
  colour: EMBER,
  bright: 3.4,
}));

export function createTraffic({ density = 1 / 16, brightness = 1.7, width = 0.24, pool = 0.12, isSurge = false } = {}) {
  const roll = createDice(7);

  const streaks = isSurge ? surge : ROUTES.flatMap(({ lane, stops }) =>
    [stops, [...stops].reverse()].flatMap((way) => {
      const road = measure(inLane(way, lane));
      const count = Math.max(1, Math.round(road.length * density));

      return Array.from({ length: count }, (_, i) => ({
        road,
        start: ((i + roll() * 0.8) / count) * road.length,
        // Whole laps only, so the end of a loop runs into its beginning.
        laps: Math.max(1, Math.round(((16 + roll() * 14) * LOOP) / road.length)),
        tail: 7 + roll() * 7,
        colour: roll() < 0.3 ? ICE : EMBER,
        bright: 0.6 + roll() * 0.8,
      }));
    }),
  );

  const places = new Float32Array(streaks.length * (PIECES + 1) * 6);
  const tints = new Float32Array(streaks.length * (PIECES + 1) * 8);
  const corners = streaks.flatMap((_, i) =>
    Array.from({ length: PIECES }, (_, k) => {
      const first = (i * (PIECES + 1) + k) * 2;
      return [first, first + 1, first + 2, first + 1, first + 3, first + 2];
    }).flat(),
  );

  const ribbons = new THREE.BufferGeometry();
  ribbons.setAttribute('position', new THREE.BufferAttribute(places, 3));
  ribbons.setAttribute('tint', new THREE.BufferAttribute(tints, 4));
  ribbons.setIndex(corners);

  const haze = { value: 0 };
  const light = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uHaze: haze } };

  // The streak itself: bright in front, fading towards its tail and its sides.
  const streakMesh = new THREE.Mesh(
    ribbons,
    new THREE.ShaderMaterial({
      ...light,
      vertexShader: `attribute vec4 tint; varying vec4 vTint; varying float vFar;
        void main() { vTint = tint; vec4 eye = modelViewMatrix * vec4(position, 1.0); vFar = -eye.z; gl_Position = projectionMatrix * eye; }`,
      fragmentShader: `uniform float uHaze; varying vec4 vTint; varying float vFar;
        void main() { gl_FragColor = vec4(vTint.rgb * (1.0 - vTint.a * vTint.a) * exp(-uHaze * max(vFar - 8.0, 0.0)), 1.0); }`,
    }),
  );
  streakMesh.frustumCulled = false;

  // The light it throws on the road.
  const pools = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      ...light,
      vertexShader: `varying vec2 vUv; varying vec3 vColour; varying float vFar;
        void main() { vUv = uv; vColour = instanceColor; vec4 eye = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vFar = -eye.z; gl_Position = projectionMatrix * eye; }`,
      fragmentShader: `uniform float uHaze; varying vec2 vUv; varying vec3 vColour; varying float vFar;
        void main() { float fade = pow(max(0.0, 1.0 - length(vUv * 2.0 - 1.0)), 2.4); gl_FragColor = vec4(vColour * fade * exp(-uHaze * max(vFar - 8.0, 0.0)), 1.0); }`,
    }),
    streaks.length,
  );
  pools.frustumCulled = false;

  const matrix = new THREE.Matrix4();
  const tint = new THREE.Color();

  /** Puts every streak where it is at this moment. `strength` can fade all of them in. */
  function update(time, strength = 1) {
    streaks.forEach(({ road, start, laps, tail, colour, bright }, i) => {
      const head = isSurge
        ? 128 * Math.max(0, time - 0.22) ** 1.5
        : THREE.MathUtils.euclideanModulo(start + (laps * road.length * time) / LOOP, road.length);

      for (let k = 0; k <= PIECES; k++) {
        const way = head - (tail * k) / PIECES;
        const { x, z, dx, dz } = road.at(way);
        const toTheEnds = way < 0 || way > road.length ? 0 : Math.min(1, way / 3, (road.length - way) / 3);
        const left = 1 - k / PIECES;
        const glow = left ** 2 * toTheEnds * bright * brightness * strength;
        const half = width * (0.35 + 0.65 * left);

        for (const [side, across] of [[0, -1], [1, 1]]) {
          const corner = (i * (PIECES + 1) + k) * 2 + side;
          places.set([x - dz * across * half, 0.32, z + dx * across * half], corner * 3);
          tints.set([colour.r * glow, colour.g * glow, colour.b * glow, across], corner * 4);
        }
      }

      const { x, z } = road.at(head - 1.5);
      const toTheEnds = Math.max(0, Math.min(1, head / 4, (road.length - head) / 4));
      pools.setMatrixAt(i, matrix.makeScale(7.5, 1, 7.5).setPosition(x, 0.06, z));
      pools.setColorAt(i, tint.copy(colour).multiplyScalar(pool * toTheEnds * bright * strength));
    });

    ribbons.attributes.position.needsUpdate = true;
    ribbons.attributes.tint.needsUpdate = true;
    pools.instanceMatrix.needsUpdate = true;
    pools.instanceColor.needsUpdate = true;
  }

  update(0);
  return { group: new THREE.Group().add(streakMesh, pools), update, setHaze: (density) => (haze.value = density) };
}

/** Sparks in the air above the road. They rise slowly, and passing them shows how fast the camera goes. */
export function createSparks(count = 260) {
  const roll = createDice(21);
  const sparks = Array.from({ length: count }, () => ({
    x: -128 + roll() * 246,
    y: 0.6 + roll() ** 1.6 * 24,
    z: (roll() - 0.5) * 60,
    size: 0.03 + roll() ** 2 * 0.09,
    colour: roll() < 0.25 ? ICE : EMBER,
    bright: 1.4 + roll() * 2.6,
    drift: roll() * Math.PI * 2,
  }));

  const haze = { value: 0 };
  const mesh = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uHaze: haze },
      // Every spark faces the camera.
      vertexShader: `varying vec2 vUv; varying vec3 vColour; varying float vFar;
        void main() {
          vUv = uv;
          vColour = instanceColor;
          vec4 eye = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
          eye.xy += position.xy * instanceMatrix[0][0];
          vFar = -eye.z;
          gl_Position = projectionMatrix * eye;
        }`,
      fragmentShader: `uniform float uHaze; varying vec2 vUv; varying vec3 vColour; varying float vFar;
        void main() {
          float fade = pow(max(0.0, 1.0 - length(vUv * 2.0 - 1.0)), 1.5);
          gl_FragColor = vec4(vColour * fade * exp(-uHaze * max(vFar - 8.0, 0.0)) * smoothstep(0.6, 3.0, vFar), 1.0);
        }`,
    }),
    count,
  );
  mesh.frustumCulled = false;

  const matrix = new THREE.Matrix4();
  const tint = new THREE.Color();

  function update(time) {
    sparks.forEach(({ x, y, z, size, colour, bright, drift }, i) => {
      const height = 0.6 + ((y + time * 0.5) % 25);
      mesh.setMatrixAt(i, matrix.makeScale(size, size, size).setPosition(x, height, z + Math.sin(time * 0.4 + drift) * 0.8));
      mesh.setColorAt(i, tint.copy(colour).multiplyScalar(bright));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  }

  update(0);
  return { mesh, update, setHaze: (density) => (haze.value = density) };
}

/** The antenna sends: its tip lights up, and rings of light leave it. `sent` goes from 0 to 1. */
export function createSignal() {
  const sent = { value: 0 };

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uSent: sent },
      // The rings always face the camera. They grow to 26 units, which is past the edges of the last picture.
      vertexShader: `varying vec2 vUv;
        void main() {
          vUv = uv * 2.0 - 1.0;
          vec4 eye = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          eye.xy += position.xy * 26.0;
          gl_Position = projectionMatrix * eye;
        }`,
      fragmentShader: `uniform float uSent; varying vec2 vUv;
        void main() {
          float far = length(vUv);
          float light = 0.0;
          for (int i = 0; i < 6; i++) {
            float ring = uSent * 1.95 - float(i) * 0.29;
            if (ring <= 0.0) continue;
            float away = (far - ring) / (0.006 + ring * 0.018);
            light += exp(-away * away) * max(0.0, 1.0 - ring) * 1.9;
          }
          float power = smoothstep(0.0, 0.12, uSent);
          light += power * (3.0 * exp(-far * far * 1400.0) + 0.30 * exp(-far * 14.0));
          gl_FragColor = vec4(mix(vec3(1.0, 0.30, 0.07), vec3(1.0, 0.62, 0.36), clamp(light - 0.8, 0.0, 1.0)) * light, 1.0);
        }`,
    }),
  );
  mesh.position.set(111, 26.6, 0);
  mesh.frustumCulled = false;

  return { mesh, update: (share) => (sent.value = share) };
}
