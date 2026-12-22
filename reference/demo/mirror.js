// Draws the scene once more from below the road, so the board can reflect it.
import * as THREE from 'three';

export function createMirror(size = 1024) {
  const target = new THREE.WebGLRenderTarget(size, Math.round(size * 0.625), {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  });

  const mirrorCamera = new THREE.PerspectiveCamera();
  const matrix = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0);
  const uniforms = {
    uMirror: { value: target.texture },
    uMirrorMatrix: { value: matrix },
    uMirrorAmount: { value: 1 },
  };

  const flip = (point) => point.set(point.x, -point.y, point.z);
  const forward = new THREE.Vector3();

  function update(renderer, scene, camera, hidden) {
    camera.updateMatrixWorld();
    mirrorCamera.projectionMatrix.copy(camera.projectionMatrix);
    mirrorCamera.projectionMatrixInverse.copy(camera.projectionMatrixInverse);

    flip(mirrorCamera.position.setFromMatrixPosition(camera.matrixWorld));
    camera.getWorldDirection(forward);
    forward.y *= -1;
    mirrorCamera.up.copy(up).applyQuaternion(camera.quaternion);
    mirrorCamera.up.y *= -1;
    mirrorCamera.lookAt(forward.add(mirrorCamera.position));
    mirrorCamera.updateMatrixWorld();

    // Turns a world position into a place in the mirror picture.
    matrix
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(mirrorCamera.projectionMatrix)
      .multiply(mirrorCamera.matrixWorldInverse);

    for (const thing of hidden) thing.visible = false;

    const before = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, mirrorCamera);
    renderer.setRenderTarget(before);

    for (const thing of hidden) thing.visible = true;
  }

  return { uniforms, update, target };
}
