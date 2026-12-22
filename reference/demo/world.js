// Puts the ready-made board into a scene: the ground, the city, the lamps, the fan and the 700 cells.

import * as THREE from 'three';
import { boardMaterial, lampMaterial, prepare, solidMaterial } from './baked-material.js';
import { lite } from './stage.js';

const EMBER = '#FF6A1A';
const ICE = '#BFE8FF';

export async function addWorld({ parent, load, power, mirror, withFan = true }) {
  const [world, info, boardColour, boardOrm, roadColour, roadOrm, lightOn, lightIdle] = await Promise.all([
    load.model(lite ? 'world-lite' : 'world'),
    load.json('world'),
    load.texture(lite ? 'board-color-small' : 'board-color', true),
    load.texture(lite ? 'board-orm-small' : 'board-orm'),
    lite ? null : load.texture('road-color', true),
    lite ? null : load.texture('road-orm'),
    load.texture('light-on'),
    load.texture('light-standby'),
  ]);

  const board = [];
  const solid = solidMaterial(power);
  const part = (name) => world.scene.getObjectByName(name);

  // On a laptop the board is cut in three, so the strip you drive on can use a sharper picture.
  function sheet(depth, z, map, orm, [from, to] = [0, 1]) {
    const geometry = new THREE.PlaneGeometry(240, depth).rotateX(-Math.PI / 2);
    const { uv } = geometry.attributes;
    for (let i = 0; i < uv.count; i++) uv.setY(i, from + uv.getY(i) * (to - from));

    const mesh = new THREE.Mesh(geometry, boardMaterial({ map, orm, lightOn, lightIdle, mirror, power }));
    mesh.position.z = z;
    parent.add(mesh);
    board.push(mesh);
  }

  if (lite) {
    sheet(120, 0, boardColour, boardOrm);
  } else {
    sheet(24, 0, roadColour, roadOrm);
    sheet(48, -36, boardColour, boardOrm, [0.6, 1]);
    sheet(48, 36, boardColour, boardOrm, [0, 0.4]);
  }

  function place(name, material, into = parent) {
    const mesh = part(name);
    prepare(mesh.geometry);
    mesh.material = material;
    into.add(mesh);
    return mesh;
  }

  place('Still', solid);
  place('Glow', lampMaterial(power));

  const rotor = new THREE.Group();
  rotor.position.fromArray(info.rotor);
  place('Rotor', solid, rotor);
  if (withFan) parent.add(rotor);

  // 700 cells: one shape, drawn once for all of them, with lit caps on some.
  const shape = part('Cell');
  prepare(shape.geometry);
  shape.updateMatrix();
  const cells = new THREE.InstancedMesh(shape.geometry, solid, info.cells.length);
  const caps = { 1: [], 2: [] };
  const spot = new THREE.Matrix4();

  info.cells.forEach(([x, z, kind], i) => {
    cells.setMatrixAt(i, spot.makeTranslation(x, 0, z).multiply(shape.matrix));
    if (kind) caps[kind].push([x, z]);
  });
  cells.frustumCulled = false;
  parent.add(cells);

  for (const [kind, colour] of [[1, new THREE.Color(EMBER).multiplyScalar(1.9)], [2, new THREE.Color(ICE).multiplyScalar(1.3)]]) {
    const cap = new THREE.InstancedMesh(new THREE.CircleGeometry(0.4, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: colour }), caps[kind].length);
    caps[kind].forEach(([x, z], i) => cap.setMatrixAt(i, spot.makeTranslation(x, 3.06, z)));
    cap.frustumCulled = false;
    parent.add(cap);
  }

  return { board, rotor, info };
}
