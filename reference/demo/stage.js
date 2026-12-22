// Everything both pages share: the renderer, the film finish and the loaders.

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  SMAAEffect,
  ToneMappingEffect,
  ToneMappingMode,
  VignetteEffect,
} from 'postprocessing';

export const ASSETS = '../../assets/';

// Add ?still to a page's address to draw one 1600 by 1000 frame, for comparing with the look targets.
export const still = new URLSearchParams(location.search).has('still');

// Phones get lighter files and no road mirror. Add ?lite to see that version on a laptop.
export const lite = new URLSearchParams(location.search).has('lite') || matchMedia('(pointer: coarse)').matches;

export function createStage({ fov, background, bloom = 0.85 }) {
  const canvas = document.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: still });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.info.autoReset = false;

  const scene = new THREE.Scene();
  scene.background = background;

  const camera = new THREE.PerspectiveCamera(fov, 1.6, 0.1, 2000);

  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new EffectPass(
    camera,
    new BloomEffect({ mipmapBlur: true, luminanceThreshold: 0.85, luminanceSmoothing: 0.25, intensity: bloom, radius: 0.72 }),
    new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    new VignetteEffect({ offset: 0.22, darkness: 0.5 }),
  ));
  composer.addPass(new EffectPass(camera, new SMAAEffect()));

  function resize() {
    const width = still ? 1600 : innerWidth;
    const height = still ? 1000 : innerHeight;

    renderer.setPixelRatio(still ? 1 : Math.min(devicePixelRatio, lite ? 1.25 : 1.75));
    composer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  addEventListener('resize', resize);
  resize();

  return { canvas, renderer, scene, camera, composer };
}

export function createLoaders(renderer) {
  const models = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const pictures = new THREE.TextureLoader();

  return {
    model: (name) => models.loadAsync(`${ASSETS}${name}.glb`),
    json: (name) => fetch(`${ASSETS}${name}.json`).then((reply) => reply.json()),
    image: (name) => pictures.loadAsync(`${ASSETS}${name}`),

    async texture(name, isColour) {
      const map = await pictures.loadAsync(`${ASSETS}${name}.webp`);
      map.colorSpace = isColour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      map.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return map;
    },

    // A picture of the surroundings, prepared so that rough surfaces reflect it softly.
    async probe(name) {
      const map = await new EXRLoader().loadAsync(`${ASSETS}${name}.exr`);
      map.mapping = THREE.EquirectangularReflectionMapping;

      const maker = new THREE.PMREMGenerator(renderer);
      const { texture } = maker.fromEquirectangular(map);
      map.dispose();
      maker.dispose();

      return texture;
    },
  };
}
