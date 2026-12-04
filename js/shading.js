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
// keep (optional, city.js's era meshes): { bid, rise }, the building that takes its own rise, so the map's era toggles
// (story.js) leave the Haram's platforms standing under the buildings on them. It declares `bid` itself.
// Geometry with a `today` attribute of 1 (city.js's loadModern, today.js) rises only as `today.value` does too: the city
// as it stands, which story.js brings in during the map's tilt. Without the attribute it reads 0, so the story's eras are untouched.
export const today = { value: 0 };
export function riseChunk(rise, keep) {
  return shader => {
    const patch = patcher(shader, 'rise');
    Object.assign(shader.uniforms, { uRise: rise, uToday: today });
    patch('vertexShader', '#include <common>', '#include <common>\nuniform float uRise, uToday;\nattribute float ground, today;' + (keep ? '\nuniform float uKeepBid, uKeepRise;\nattribute float bid;' : ''));
    if (keep) Object.assign(shader.uniforms, { uKeepBid: keep.bid, uKeepRise: keep.rise });
    const r = `${keep ? '(abs(bid - uKeepBid) < 0.5 ? uKeepRise : uRise)' : 'uRise'} * (1.0 - today * (1.0 - uToday))`;
    // Squashed 10 m below the base, so a rising building comes up out of the ground rather than unfolding from a slab on it.
    patch('vertexShader', '#include <begin_vertex>', `#include <begin_vertex>\ntransformed.y = mix(ground - 10.0, transformed.y, ${r});`);
  };
}

// Stone textures (colour, GL normal, packed AO/rough/metal), filled by city.js once they load. Until then, or if they
// fail, the STONE_TEX and STONE_NOR defines stay off and the plain stone renders.
export const stoneMaps = {};
// Every stone material, so loadStone can switch them over, and the defines it switched them to, so a material made
// after the textures arrived (a landmark, loaded later) starts with them on.
export const stoneMaterials = [];
export const stoneDefines = {};
for (const set of ['Brick', 'Block', 'Tile']) for (const map of ['Col', 'Nor', 'Arm']) stoneMaps[`u${set}${map}`] = { value: null };

// Planar world mapping, one fetch per map: roofs (normal.y > 0.7) take Tiles143 in plan, walls take bricks or
// blocks along the facade, with height counted from the building's own base so the courses start at its foot.
const STONE_SAMPLE = /* glsl */ `
#ifdef STONE_TEX
  vec3 sN = normalize(vStoneN);
  bool sRoof = sN.y > 0.7, sBlock = vMason > 0.5;
  vec3 sT = sRoof ? vec3(1, 0, 0) : normalize(vec3(sN.z, 0.0, -sN.x)), sB = sRoof ? vec3(0, 0, -1) : vec3(0, 1, 0);
  vec2 sUV = vec2(dot(vec3(vStone.x, 0.0, vStone.y), sT), sRoof ? -vStone.y : vStone.z) / (sBlock && !sRoof ? (vMason > 1.5 ? 4.4 : 3.0) : 2.0); // repeats: blocks 3 m (0.75 m courses), reused ashlar 4.4 m (1.1 m), the rest 2 m
  vec2 sDx = dFdx(sUV), sDy = dFdy(sUV); // taken before the branch, so the mip level stays right inside it
  vec3 sCol, sAvg, sArm, sNor = vec3(0.5, 0.5, 1);
  if (sRoof) { sCol = textureGrad(uTileCol, sUV, sDx, sDy).rgb; sAvg = textureLod(uTileCol, vec2(0.5), 20.0).rgb; sArm = textureGrad(uTileArm, sUV, sDx, sDy).rgb;
#ifdef STONE_NOR
    sNor = textureGrad(uTileNor, sUV, sDx, sDy).rgb;
#endif
  } else if (sBlock) { sCol = textureGrad(uBlockCol, sUV, sDx, sDy).rgb; sAvg = textureLod(uBlockCol, vec2(0.5), 20.0).rgb; sArm = textureGrad(uBlockArm, sUV, sDx, sDy).rgb;
#ifdef STONE_NOR
    sNor = textureGrad(uBlockNor, sUV, sDx, sDy).rgb;
#endif
  } else { sCol = textureGrad(uBrickCol, sUV, sDx, sDy).rgb; sAvg = textureLod(uBrickCol, vec2(0.5), 20.0).rgb; sArm = textureGrad(uBrickArm, sUV, sDx, sDy).rgb;
#ifdef STONE_NOR
    sNor = textureGrad(uBrickNor, sUV, sDx, sDy).rgb;
#endif
  }
  // Far off, a repeat shrinks to a few pixels and lines up into a grid, so the detail fades to 30 % as it shrinks.
  float sK = mix(1.0, 0.3, smoothstep(0.01, 0.06, max(length(sDx), length(sDy))));
  sNor = mix(vec3(0.5, 0.5, 1), sNor, sK); sArm.r = mix(1.0, sArm.r, sK);
  diffuseColor.rgb *= mix(vec3(1), sCol / max(sAvg, vec3(0.02)), sK); // detail around the texture's own average, so the tone stays ours
#endif
`;

// Weathered limestone: the rise, plus per-building tone, ~40 m patches of bleaching and soot, a grime band at the
// foot and ambient occlusion (darker at the foot and among crowded neighbours) on the indirect light only.
// Optional attributes, read as 0 when absent: `bid` (building index, seeds the tone), `crowd` (0–1) and `mason`
// (0 bricks, 1 large blocks, 2 the larger reused ashlar of the Haram and the Citadel's walls), plus STONE_TEX / STONE_NOR once the textures in stoneMaps have loaded.
export function stoneChunk(rise, keep) {
  const risePatch = riseChunk(rise, keep);
  return shader => {
    risePatch(shader);
    const patch = patcher(shader, 'stone');
    Object.assign(shader.uniforms, stoneMaps);
    patch('vertexShader', '#include <common>', `#include <common>\nattribute float ${keep ? '' : 'bid, '}crowd, mason;\nvarying vec3 vStone, vStoneN;\nvarying float vBid, vCrowd, vMason;`);
    // vStone: world x, z and the height above the base, taken before the rise squashes it.
    // An instanced prop (merlons, colonnades) maps through its own instance matrix, or every copy would share one patch.
    patch('vertexShader', '#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
  mat4 sModel = modelMatrix * instanceMatrix;
#else
  mat4 sModel = modelMatrix;
#endif
  vBid = bid; vCrowd = crowd; vMason = mason; vStoneN = mat3(sModel) * normal;
  vStone = vec3((sModel * vec4(transformed, 1.0)).xz, transformed.y - ground);`);
    patch('fragmentShader', '#include <common>', '#include <common>\nvarying vec3 vStone, vStoneN;\nvarying float vBid, vCrowd, vMason;\n' + NOISE + Object.keys(stoneMaps).map(u => `uniform sampler2D ${u};`).join('\n'));
    patch('fragmentShader', '#include <color_fragment>', `#include <color_fragment>
  {
    float h1 = fract(sin(vBid * 12.9898 + 1.0) * 43758.5453), h2 = fract(sin(vBid * 78.233 + 2.0) * 43758.5453);
    vec3 tone = mix(vec3(1.05, 1.0, 0.9), vec3(0.95, 0.97, 1.02), h2); // honey to grey
    diffuseColor.rgb *= (0.85 + 0.3 * h1) * tone * (0.9 + 0.2 * vnoise(vStone.xy / 40.0));
    diffuseColor.rgb *= mix(0.6, 1.0, smoothstep(0.0, 3.0, vStone.z)); // grime splashed up from the street
  }` + STONE_SAMPLE);
    patch('fragmentShader', '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n#ifdef STONE_TEX\nroughnessFactor *= sArm.g;\n#endif');
    // The normal map in the same world frame as the mapping, then into view space, where three lights it.
    patch('fragmentShader', '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef STONE_NOR
  normal = normalize(mat3(viewMatrix) * mat3(sT, sB, sN) * (sNor * 2.0 - 1.0));
#endif`);
    patch('fragmentShader', '#include <aomap_fragment>', `#include <aomap_fragment>
  reflectedLight.indirectDiffuse *= mix(0.7, 1.0, smoothstep(0.0, 6.0, vStone.z)) * (1.0 - 0.25 * vCrowd);
#ifdef STONE_TEX
  reflectedLight.indirectDiffuse *= sArm.r;
#endif`);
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
