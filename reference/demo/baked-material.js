// Materials for geometry whose light was baked in Blender.
// The GLB stores three small colours on every vertex:
//   _base  rgb = colour, a = roughness
//   _on    rgb = light with the machine running, a = metalness
//   _idle  rgb = light on standby, a = which landmark it belongs to (an index into world.json "ids")
// Colours and light are stored as square roots so that dark values keep their detail in 8 bits.

import * as THREE from 'three';

export const POWER_SPOTS = 6;

// One set of dials for each scene. Raise a reach to let light spread out from that landmark.
// groundOnly hides the fan, pipes and walls, for when the board is shown on its own.
export function createPower({ boost = 1, reach = 0, groundOnly = false } = {}) {
  return {
    uGroundOnly: { value: groundOnly ? 1 : 0 },
    uSpot: { value: Array.from({ length: POWER_SPOTS }, () => new THREE.Vector2()) },
    uReach: { value: new Array(POWER_SPOTS).fill(reach) },
    uLightScale: { value: 4 },
    uBoost: { value: boost },
  };
}

const POWER_GLSL = /* glsl */ `
  uniform vec2 uSpot[${POWER_SPOTS}];
  uniform float uReach[${POWER_SPOTS}];
  uniform float uLightScale;
  uniform float uBoost;
  uniform float uGroundOnly;

  // Parts that hang above or stand around the board: ids 18 and 20 in world.json.
  bool isAway(float mark) {
    float id = floor(mark * 255.0 + 0.5);
    return uGroundOnly > 0.5 && (id == 18.0 || id == 20.0);
  }

  float powerAt(vec2 place) {
    float on = 0.0;

    for (int i = 0; i < ${POWER_SPOTS}; i++) {
      float gap = distance(place, uSpot[i]);
      on = max(on, 1.0 - smoothstep(uReach[i] - 22.0, uReach[i], gap));
    }

    return on;
  }
`;

// Rename the GLB's custom attributes so the shader reads naturally.
export function prepare(geometry) {
  for (const [from, to] of [['_base', 'aBase'], ['_on', 'aOn'], ['_idle', 'aIdle']]) {
    geometry.setAttribute(to, geometry.getAttribute(from));
    geometry.deleteAttribute(from);
  }

  return geometry;
}

// Solid parts: all light comes from the bake, reflections come from the probe.
export function solidMaterial(power) {
  const material = new THREE.MeshStandardMaterial({ color: '#fff', metalness: 1, roughness: 1 });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, power);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        ${POWER_GLSL}
        attribute vec4 aBase; attribute vec4 aOn; attribute vec4 aIdle;
        varying vec3 vBase; varying vec3 vLit; varying vec2 vMetalRough;`)
      .replace('#include <project_vertex>', `
        if (isAway(aIdle.a)) transformed = vec3(0.0);
        #include <project_vertex>
        vec4 placed = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          placed = instanceMatrix * placed;
        #endif
        placed = modelMatrix * placed;

        vBase = aBase.rgb * aBase.rgb;
        vMetalRough = vec2(aOn.a, aBase.a);
        vLit = mix(aIdle.rgb * aIdle.rgb, aOn.rgb * aOn.rgb, powerAt(placed.xz)) * uLightScale;`);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uBoost; uniform float uLightScale;
        varying vec3 vBase; varying vec3 vLit; varying vec2 vMetalRough;`)
      .replace('#include <color_fragment>', `
        float lamp = step(vMetalRough.y, 0.005);
        diffuseColor.rgb = vBase * (1.0 - lamp);`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = vBase * lamp * uLightScale;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = max(vMetalRough.y, 0.08);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMetalRough.x;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // Baked light replaces the diffuse part; the same light tells reflections where to go dark.
        float open = clamp(dot(vLit, vec3(0.45)), 0.10, 1.0);
        reflectedLight.indirectDiffuse = vLit * material.diffuseContribution * uBoost;
        reflectedLight.indirectSpecular *= open;`);
  };

  return material;
}

// Lamps: no lighting at all, just their own colour.
export function lampMaterial(power) {
  return new THREE.ShaderMaterial({
    uniforms: { ...power, ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog) },
    fog: true,
    vertexShader: /* glsl */ `
      ${POWER_GLSL}
      attribute vec4 aBase; attribute vec4 aOn; attribute vec4 aIdle;
      varying vec3 vGlow;
      #include <fog_pars_vertex>

      void main() {
        vec4 placed = modelMatrix * vec4(isAway(aIdle.a) ? vec3(0.0) : position, 1.0);
        vec4 mvPosition = viewMatrix * placed;

        vGlow = mix(aOn.rgb * aOn.rgb, aBase.rgb * aBase.rgb, powerAt(placed.xz)) * uLightScale;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vGlow;
      #include <fog_pars_fragment>

      void main() {
        gl_FragColor = vec4(vGlow, 1.0);
        #include <fog_fragment>
      }`,
  });
}

// The board: colour, one packed map, two light maps and a mirror for the wet-road look.
export function boardMaterial({ map, orm, lightOn, lightIdle, mirror, power }) {
  const material = new THREE.MeshStandardMaterial({ map, roughnessMap: orm, metalnessMap: orm });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, power, mirror.uniforms, {
      uLightOn: { value: lightOn },
      uLightIdle: { value: lightIdle },
      uEmber: { value: new THREE.Color('#FF6A1A') },
      uIce: { value: new THREE.Color('#BFE8FF') },
    });

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vPlace;`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vPlace = (modelMatrix * vec4(transformed, 1.0)).xyz;`);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        ${POWER_GLSL}
        uniform sampler2D uLightOn; uniform sampler2D uLightIdle; uniform sampler2D uMirror;
        uniform mat4 uMirrorMatrix; uniform float uMirrorAmount;
        uniform vec3 uEmber; uniform vec3 uIce;
        varying vec3 vPlace;

        float ripple(vec2 p) {
          return sin(p.x * 1.7 + sin(p.y * 1.3) * 1.4) * 0.5 + sin(p.y * 2.3 + sin(p.x * 0.9) * 1.7) * 0.5;
        }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        float on = powerAt(vPlace.xz);
        vec2 lightUv = vec2(vPlace.x / 240.0 + 0.5, 0.5 - vPlace.z / 120.0);
        vec3 lit = texture2D(uLightIdle, lightUv).rgb;
        vec3 full = texture2D(uLightOn, lightUv).rgb;
        lit = mix(lit * lit, full * full, on) * uLightScale;
        reflectedLight.indirectDiffuse = lit * material.diffuseContribution * uBoost;

        // The road mirrors the city. Rough spots read a blurrier copy.
        vec4 mirrorUv = uMirrorMatrix * vec4(vPlace, 1.0);
        vec2 shake = vec2(ripple(vPlace.xz * 0.9), ripple(vPlace.zx * 0.8 + 4.0)) * 0.0045;
        vec3 mirrored = textureLod(uMirror, mirrorUv.xy / mirrorUv.w + shake, roughnessFactor * 13.0).rgb;
        float facing = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
        vec3 shine = material.specularColorBlended + (1.0 - material.specularColorBlended) * pow(1.0 - facing, 5.0) * (1.0 - roughnessFactor);
        float open = clamp(dot(lit, vec3(0.45)), 0.15, 1.0);
        reflectedLight.indirectSpecular *= open * mix(1.0, 0.16, uMirrorAmount);
        reflectedLight.indirectSpecular += mirrored * shine * uMirrorAmount;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float pulse = texture2D(roughnessMap, vRoughnessMapUv).r;
        totalEmissiveRadiance += pulse * mix(uIce * 0.7, uEmber * 2.3, powerAt(vPlace.xz));`);
  };

  return material;
}
