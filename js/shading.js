// Shader patches shared by the city fabric (city.js) and the landmark models (landmarks/kit.js).
import * as THREE from 'three';

export const NOISE = /* glsl */ `
float hash2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
}
`;

function patcher(shader, what) {
  return (key, include, code) => {
    if (!shader[key].includes(include)) throw new Error(`${what} shader: no ${include}`); // a missed replace fails loudly
    shader[key] = shader[key].replace(include, code);
  };
}

// Squash geometry toward its own base, so a building can rise without lifting the ground under it.
// Needs a `ground` attribute (the base height, in the mesh's own space).
export function riseChunk(rise) {
  return shader => {
    const patch = patcher(shader, 'rise');
    shader.uniforms.uRise = rise;
    patch('vertexShader', '#include <common>', '#include <common>\nuniform float uRise;\nattribute float ground;');
    // Squashed 10 m below the base, so a rising building comes up out of the ground rather than unfolding from a slab on it.
    patch('vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y = mix(ground - 10.0, transformed.y, uRise);');
  };
}

// Weathered limestone: the rise, plus per-building tone, ~40 m patches of bleaching and soot, a grime band at the
// foot and ambient occlusion (darker at the foot and among crowded neighbours) on the indirect light only.
// Optional attributes, read as 0 when absent: `bid` (building index, seeds the tone) and `crowd` (0–1).
export function stoneChunk(rise) {
  const risePatch = riseChunk(rise);
  return shader => {
    risePatch(shader);
    const patch = patcher(shader, 'stone');
    patch('vertexShader', '#include <common>', '#include <common>\nattribute float bid;\nattribute float crowd;\nvarying vec3 vStone;\nvarying float vBid, vCrowd;');
    // vStone: world x, z and the height above the base, taken before the rise squashes it.
    patch('vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\nvBid = bid; vCrowd = crowd;\nvStone = vec3((modelMatrix * vec4(transformed, 1.0)).xz, transformed.y - ground);');
    patch('fragmentShader', '#include <common>', '#include <common>\nvarying vec3 vStone;\nvarying float vBid, vCrowd;\n' + NOISE);
    patch('fragmentShader', '#include <color_fragment>', `#include <color_fragment>
  {
    float h1 = fract(sin(vBid * 12.9898 + 1.0) * 43758.5453), h2 = fract(sin(vBid * 78.233 + 2.0) * 43758.5453);
    vec3 tone = mix(vec3(1.05, 1.0, 0.9), vec3(0.95, 0.97, 1.02), h2); // honey to grey
    diffuseColor.rgb *= (0.85 + 0.3 * h1) * tone * (0.9 + 0.2 * vnoise(vStone.xy / 40.0));
    diffuseColor.rgb *= mix(0.6, 1.0, smoothstep(0.0, 3.0, vStone.z)); // grime splashed up from the street
  }`);
    patch('fragmentShader', '#include <aomap_fragment>', `#include <aomap_fragment>
  reflectedLight.indirectDiffuse *= mix(0.55, 1.0, smoothstep(0.0, 6.0, vStone.z)) * (1.0 - 0.35 * vCrowd);`);
  };
}

// Haze: exponential-squared with distance, thinner with height, so the hills read through it and the far edge
// of the terrain still dissolves. Patched once into the shared chunks, so every material gets it.
let hazed = false;
export function heightFog() {
  if (hazed) return;
  hazed = true;
  THREE.ShaderChunk.fog_pars_vertex += '\n#ifdef USE_FOG\nvarying float vFogY;\n#endif';
  // World height from the view-space position: the view matrix is rigid, so its inverse is its transpose.
  THREE.ShaderChunk.fog_vertex += '\n#ifdef USE_FOG\nvFogY = (transpose(mat3(viewMatrix)) * (mvPosition.xyz - viewMatrix[3].xyz)).y;\n#endif';
  THREE.ShaderChunk.fog_pars_fragment += '\n#ifdef USE_FOG\nvarying float vFogY;\n#endif';
  THREE.ShaderChunk.fog_fragment = /* glsl */ `
#ifdef USE_FOG
  float fogThin = mix(1.0, exp(-max(vFogY - 700.0, 0.0) / 150.0), 0.5); // the valleys near 700 m hold the most haze
  float fogFactor = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth * fogThin);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
#endif`;
}
