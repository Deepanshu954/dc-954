// Other requests: small lights with tails that run along the real roads.

import * as THREE from 'three';
import { ROADS } from '../board-layout.js';

const COUNT = 34;
const LANE = { main: 2.6, side: 1.1 };

// Turns a road into a path you can ask for a position and a direction.
function measure({ p: points, main }) {
  const pieces = [];
  let length = 0;

  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1];
    const [bx, bz] = points[i];
    const size = Math.hypot(bx - ax, bz - az);
    pieces.push({ from: length, size, ax, az, dx: (bx - ax) / size, dz: (bz - az) / size });
    length += size;
  }

  return { pieces, length, lane: main ? LANE.main : LANE.side };
}

export function createTraffic() {
  const roads = ROADS.map(measure).filter((road) => road.length > 12);

  // One flat strip that fades towards its tail, laid just above the road.
  const strip = new THREE.PlaneGeometry(1, 1, 8, 1).rotateX(-Math.PI / 2);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv; varying vec3 vColour;
      void main() { vUv = uv; vColour = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vColour;
      void main() { float across = 1.0 - pow(abs(vUv.y * 2.0 - 1.0), 2.0); gl_FragColor = vec4(vColour * across * pow(vUv.x, 2.2) * 2.6, 1.0); }`,
  });

  const mesh = new THREE.InstancedMesh(strip, material, COUNT);
  mesh.frustumCulled = false;

  const colours = [new THREE.Color('#FF6A1A'), new THREE.Color('#BFE8FF')];
  const pulses = Array.from({ length: COUNT }, (_, i) => {
    const road = roads[i % roads.length];
    const direction = i % 2 ? 1 : -1;
    mesh.setColorAt(i, colours[i % 3 === 0 ? 1 : 0]);
    return { road, direction, at: Math.random() * road.length, speed: 11 + Math.random() * 9 };
  });

  const matrix = new THREE.Matrix4();
  const turn = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);

  function update(step) {
    pulses.forEach((pulse, i) => {
      const { road, direction } = pulse;
      pulse.at = (pulse.at + pulse.speed * step) % road.length;

      const along = direction > 0 ? pulse.at : road.length - pulse.at;
      const piece = road.pieces.findLast((part) => part.from <= along) ?? road.pieces[0];
      const inside = along - piece.from;
      const fade = Math.min(1, pulse.at / 5, (road.length - pulse.at) / 5);

      const dx = piece.dx * direction;
      const dz = piece.dz * direction;
      const x = piece.ax + piece.dx * inside - dz * road.lane;
      const z = piece.az + piece.dz * inside + dx * road.lane;

      turn.setFromAxisAngle(up, Math.atan2(-dz, dx));
      matrix.compose(new THREE.Vector3(x, 0.45, z), turn, new THREE.Vector3(Math.max(0.01, 5 * fade), 1, 0.2));
      mesh.setMatrixAt(i, matrix);
    });

    mesh.instanceMatrix.needsUpdate = true;
  }

  update(0);
  return { mesh, update };
}
