import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SunLight } from 'three/addons/lights/SunLight.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { project, unproject, UPPER_PLATFORM } from './geo.js';
import { dressFabric, inside } from './fabric.js';
import { plantHills, plantToday } from './flora.js';
import { buildWalls, crenellate, darken, GATE_IDS } from './walls.js';
import { NOISE, riseChunk, stoneChunk, heightFog, stoneMaps, stoneMaterials, stoneDefines, today } from './shading.js';

const ERAS = ['herodian', 'byzantine', 'early-islamic', 'crusader', 'mamluk', 'ottoman'];
const HAZE = 0xe9e1d0; // the page background, so the city fades into the paper
const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const ACCENT = { herodian: 'red', byzantine: 'gold', 'early-islamic': 'gold', crusader: 'red', mamluk: 'red', ottoman: 'turquoise' };

const getJSON = url => fetch(url).then(r => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); });

// The bare Judean hills: terra rossa and dry grass on the flats, cream limestone breaking through in hard-edged
// pavements (more on steep ground), garrigue scrub in patches, all procedural at the large scale. Close up, once
// loadStone has filled groundMaps, two CC0 photo textures give the grain: gravelly soil, and bedded rock on the
// outcrops (GROUND_TEX, plus GROUND_NOR on desktop). Each is sampled through untile() so its repeat doesn't show.
const groundMaps = { uGroundCol: { value: null }, uGroundNor: { value: null }, uRockCol: { value: null }, uRockNor: { value: null } };
// Today's ground (loadModern): a canvas over the terrain's bbox (uPaintBox: x0, z0, width, depth) of paving, roads, parks and
// cemeteries, laid over the hills as the today layer rises (shading.js `today`). Transparent until it's painted.
const paintMaps = { uPaint: { value: new THREE.DataTexture(new Uint8Array(4), 1, 1) }, uPaintBox: { value: new THREE.Vector4(0, 0, 1, 1) }, uToday: today };
paintMaps.uPaint.value.needsUpdate = true;
const TERRAIN_PARS = /* glsl */ `
varying vec3 vWorld, vNormalW;
uniform sampler2D uGroundCol, uGroundNor, uRockCol, uRockNor, uPaint;
uniform vec4 uPaintBox;
uniform float uToday;
${NOISE}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s;
}
// Inigo Quilez's "texture repetition", technique 3: a slow noise index l picks two whole-texture offsets (xy, zw), and
// the fetches blend between them by fract(l), sharing one set of derivatives so mip selection never seams.
vec4 untile(float l) { float i = floor(l); return vec4(sin(vec2(3.0, 7.0) * i), sin(vec2(3.0, 7.0) * (i + 1.0))); }
`;
const TERRAIN_COLOR = /* glsl */ `
  vec2 q = vWorld.xz;
  float grade = sqrt(max(1.0 - vNormalW.y * vNormalW.y, 0.0)); // sine of the slope angle
  float fine = fbm(q / 9.0); // no smaller noise: it minifies into a blocky grid; the texture brings the grain
  // Outcrops: pavements of bedrock with hard edges, more of them the steeper the ground, in clusters of small ones.
  float rockField = fbm(q / 14.0) * 0.7 + fbm(q / 4.0 + 7.0) * 0.3 + grade * 0.9 - 0.2;
#ifdef GROUND_TEX
  // Plan mapping, v running north as on the stone roofs, so the normal map keeps its handedness. Soil repeats every
  // 4 m, rock every 3 m (turned); detail is taken around each texture's own average, so the tone stays ours.
  vec2 pl = vec2(q.x, -q.y), sU = pl / 4.0, rU = mat2(0.8, 0.6, -0.6, 0.8) * pl / 3.0;
  vec2 sDx = dFdx(sU), sDy = dFdy(sU), rDx = dFdx(rU), rDy = dFdy(rU);
  float sL = vnoise(sU / 2.7) * 8.0, rL = vnoise(rU / 2.3 + 3.0) * 8.0;
  vec4 sO = untile(sL), rO = untile(rL);
  vec3 sA = textureGrad(uGroundCol, sU + sO.xy, sDx, sDy).rgb, sB = textureGrad(uGroundCol, sU + sO.zw, sDx, sDy).rgb;
  vec3 rA = textureGrad(uRockCol, rU + rO.xy, rDx, rDy).rgb, rB = textureGrad(uRockCol, rU + rO.zw, rDx, rDy).rgb;
  float sW = smoothstep(0.2, 0.8, fract(sL) - 0.1 * dot(sA - sB, vec3(1))), rW = smoothstep(0.2, 0.8, fract(rL) - 0.1 * dot(rA - rB, vec3(1)));
  vec3 sAvg = textureLod(uGroundCol, vec2(0.5), 20.0).rgb, rAvg = textureLod(uRockCol, vec2(0.5), 20.0).rgb;
  vec3 sDet = mix(sA, sB, sW) / max(sAvg, vec3(0.02)), rDet = mix(rA, rB, rW) / max(rAvg, vec3(0.02));
  // Far off, each repeat shrinks to a few pixels, so the detail fades as it shrinks.
  float gK = 1.0 - smoothstep(0.03, 0.15, max(length(rDx), length(rDy)));
  rockField += (dot(rDet, vec3(1.0 / 3.0)) - 1.0) * 0.12 * gK; // outcrop edges break along the rock's own cracks
#endif
  float rocky = smoothstep(0.56, 0.58, rockField);
  float north = smoothstep(-0.05, 0.25, -vNormalW.z); // north-facing slopes keep their moisture: greener, more scrub
  vec3 grass = mix(vec3(0.72, 0.64, 0.46), vec3(0.58, 0.60, 0.40), 0.3 + 0.4 * north); // dry grass, greening north
  vec3 c = mix(vec3(0.60, 0.44, 0.32), grass, smoothstep(0.35, 0.65, fbm(q / 120.0))); // terra rossa to grass
  // Limestone, warmed toward cream: a neutral grey reads violet under the lavender dawn fill.
  c = mix(c, vec3(0.72, 0.67, 0.56) * (0.85 + 0.3 * fbm(q / 5.0)), rocky);
  float bush = smoothstep(0.6 - 0.12 * north, 0.78 - 0.12 * north, fbm(q / 2.0 + 5.0)) * smoothstep(0.3, 0.6, fbm(q / 90.0 + 9.0)) * (1.0 - rocky);
  c = mix(c, vec3(0.30, 0.36, 0.22), bush * 0.7); // batha and garrigue scrub (the trees are flora.js's)
  c *= 0.85 + 0.3 * fine;
  float pk = texture2D(uPaint, (q - uPaintBox.xy) / uPaintBox.zw).a * uToday; // today's ground, over the hills'
  c = mix(c, texture2D(uPaint, (q - uPaintBox.xy) / uPaintBox.zw).rgb * (0.92 + 0.16 * fine), pk);
  rocky *= 1.0 - pk; bush *= 1.0 - pk; // no outcrops or scrub under the paving
  diffuseColor.rgb = pow(c, vec3(2.2)); // the colours above are sRGB; lighting works in linear
  float relief = (fine - 0.5) * 0.6 + bush * 0.2; // height for the bump
#ifdef GROUND_TEX
  // The rock's detail at 1.5× contrast: pale limestone needs it to show its bedding and cracks.
  diffuseColor.rgb *= mix(vec3(1), mix(sDet, pow(rDet, vec3(1.5)), rocky), gK);
#endif
`;
const TERRAIN_BUMP = /* glsl */ `
#ifdef GROUND_NOR
  { // the textures' GL normals in the plan frame above (tangent east, bitangent north), bent onto the ground
    vec3 gN = normalize(vNormalW), gT = normalize(vec3(1, 0, 0) - gN * gN.x), gB2 = normalize(vec3(0, 0, -1) + gN * gN.z);
    vec3 sN = mix(textureGrad(uGroundNor, sU + sO.xy, sDx, sDy).rgb, textureGrad(uGroundNor, sU + sO.zw, sDx, sDy).rgb, sW);
    vec3 rN = mix(textureGrad(uRockNor, rU + rO.xy, rDx, rDy).rgb, textureGrad(uRockNor, rU + rO.zw, rDx, rDy).rgb, rW);
    vec2 rR = mat2(0.8, -0.6, 0.6, 0.8) * (rN.xy * 2.0 - 1.0); // undo the rock's turn, so its slopes point the right way
    vec3 gTex = mix(sN * 2.0 - 1.0, vec3(rR, rN.z * 2.0 - 1.0), rocky);
    gTex.xy *= gK;
    normal = normalize(mat3(viewMatrix) * mat3(gT, gB2, gN) * normalize(gTex));
  }
#endif
  { // three's perturbNormalArb, fed the relief above, in view space
    vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
    vec3 r1 = cross(dy, normal), r2 = cross(normal, dx);
    float det = dot(dx, r1);
    vec3 grad = sign(det) * (dFdx(relief) * r1 + dFdy(relief) * r2);
    normal = normalize(abs(det) * normal - grad);
  }
`;

function terrainChunk(shader) {
  const patch = (key, include, code) => {
    if (!shader[key].includes(include)) throw new Error(`terrain shader: no ${include}`); // a missed replace would silently leave flat clay
    shader[key] = shader[key].replace(include, code);
  };
  Object.assign(shader.uniforms, groundMaps, paintMaps);
  patch('vertexShader', '#include <common>', '#include <common>\nvarying vec3 vWorld, vNormalW;');
  patch('vertexShader', '#include <project_vertex>', '#include <project_vertex>\nvWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvNormalW = normal;'); // the terrain sits untransformed, so its normal is world
  patch('fragmentShader', '#include <common>', '#include <common>\n' + TERRAIN_PARS);
  patch('fragmentShader', '#include <color_fragment>', '#include <color_fragment>\n' + TERRAIN_COLOR);
  patch('fragmentShader', '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + TERRAIN_BUMP);
}

function fill(geo, name, value) {
  geo.setAttribute(name, new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count).fill(value), 1));
}

// A ring moved d inward along its corner bisectors (mitres capped at 4d), for the parapet's inner face.
function inset(v, d) {
  const s = THREE.ShapeUtils.isClockWise(v) ? -1 : 1; // inside is left of a counter-clockwise ring
  return v.map((p, i) => {
    const a = v.at(i - 1), b = v[(i + 1) % v.length];
    const n1 = new THREE.Vector2(-(p.y - a.y), p.x - a.x).normalize().multiplyScalar(s);
    const n2 = new THREE.Vector2(-(b.y - p.y), b.x - p.x).normalize().multiplyScalar(s);
    return n1.clone().add(n2).multiplyScalar(d / Math.max(1 + n1.dot(n2), 0.25)).add(p);
  });
}

// The underside of an extrusion sits on or under the ground and is never seen, so its triangles are dropped.
function dropUnderside(geo) {
  const n = geo.attributes.normal.array, keep = [];
  for (let t = 0; t < n.length / 9; t++) if (n[t * 9 + 1] > -0.99) keep.push(t);
  for (const [name, a] of Object.entries(geo.attributes)) {
    const size = a.itemSize * 3, out = new a.array.constructor(keep.length * size);
    keep.forEach((t, i) => out.set(a.array.subarray(t * size, t * size + size), i * size));
    geo.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize));
  }
  geo.clearGroups();
  return geo;
}

function hash(s) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

let plaster, terrainMaterial; // the domes' and the ground's materials, for loadStone

// The stone textures, loaded after the first frame like the sky image: 1K with normal maps on desktop, 512 without
// on phones. All or nothing: the materials switch over only once every file has arrived, and a failure (the caller
// catches it) leaves the plain stone.
export async function loadStone() {
  const phone = matchMedia('(pointer: coarse)').matches;
  const loader = new THREE.TextureLoader();
  const sets = { Brick: 'bricks', Block: 'blocks', Tile: 'tiles', Plaster: 'plaster', Ground: 'ground', Rock: 'rock' };
  const maps = phone ? { Col: 'col', Arm: 'arm' } : { Col: 'col', Nor: 'nor', Arm: 'arm' };
  // The plaster's colour map is a dark tan, so the whitewashed domes take only its relief; the ground and its rock are
  // fully rough already, so they take no arm map.
  const skip = { Plaster: 'Col', Ground: 'Arm', Rock: 'Arm' };
  const jobs = Object.entries(sets).flatMap(([set, file]) => Object.entries(maps).filter(([map]) => skip[set] !== map).map(async ([map, suffix]) => {
    const tex = await loader.loadAsync(`assets/tex/${file}_${suffix}_${phone ? '512' : '1k'}.jpg`);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8; // three clamps it to what the GPU allows
    if (map === 'Col') tex.colorSpace = THREE.SRGBColorSpace;
    return [`u${set}${map}`, tex];
  }));
  const tex = Object.fromEntries(await Promise.all(jobs));
  for (const name in stoneMaps) stoneMaps[name].value = tex[name] ?? null;
  // Plaster on the domes, through the standard maps on the sphere's own UVs: about 12 repeats round, 6 up (1 m each).
  for (const t of [tex.uPlasterNor, tex.uPlasterArm]) t?.repeat.set(12, 6);
  if (plaster) {
    Object.assign(plaster, { normalMap: tex.uPlasterNor ?? null, aoMap: tex.uPlasterArm, roughnessMap: tex.uPlasterArm });
    plaster.needsUpdate = true;
  }
  for (const name in groundMaps) groundMaps[name].value = tex[name] ?? null;
  if (terrainMaterial) {
    terrainMaterial.defines = phone ? { GROUND_TEX: '' } : { GROUND_TEX: '', GROUND_NOR: '' };
    terrainMaterial.needsUpdate = true;
  }
  Object.assign(stoneDefines, phone ? { STONE_TEX: '' } : { STONE_TEX: '', STONE_NOR: '' });
  for (const m of stoneMaterials) {
    m.defines = { ...stoneDefines };
    m.needsUpdate = true;
  }
}

export async function buildCity(scene) {
  const [osm, terrain, landmarks] = await Promise.all([
    getJSON('data/oldcity.geojson'),
    getJSON('data/terrain.json'),
    getJSON('data/landmarks.json').catch(() => []), // the city still renders before landmarks exist
  ]);

  // Terrain: row 0 is the north edge, column 0 the west edge, both edges included.
  const { bbox: [south, west, north, east], w, h, heights } = terrain;
  function heightAt(x, z) {
    const [lon, lat] = unproject(x, z);
    const c = Math.min(Math.max((lon - west) / (east - west) * (w - 1), 0), w - 1.001);
    const r = Math.min(Math.max((north - lat) / (north - south) * (h - 1), 0), h - 1.001);
    const c0 = Math.floor(c), r0 = Math.floor(r), fc = c - c0, fr = r - r0;
    const at = (rr, cc) => heights[rr * w + cc];
    return (at(r0, c0) * (1 - fc) + at(r0, c0 + 1) * fc) * (1 - fr) + (at(r0 + 1, c0) * (1 - fc) + at(r0 + 1, c0 + 1) * fc) * fr;
  }

  const [x0, z0] = project(west, north), [x1, z1] = project(east, south);
  const ground = new THREE.PlaneGeometry(x1 - x0, z1 - z0, w - 1, h - 1);
  ground.rotateX(-Math.PI / 2);
  ground.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const pos = ground.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
  ground.computeVertexNormals();
  terrainMaterial = new THREE.MeshStandardMaterial({ roughness: 1 });
  terrainMaterial.onBeforeCompile = terrainChunk;
  const terrainMesh = new THREE.Mesh(ground, terrainMaterial);
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // Groups: each era plus `later` for everything not tied to a landmark.
  const eraOf = new Map(landmarks.map(l => [l.osm, l.era]));
  const heightOf = new Map(landmarks.filter(l => l.height).map(l => [l.osm, l.height])); // reconstructions, e.g. the Nea Church
  // OSM footprints built elsewhere: the city gates (walls.js) and the hand-built landmarks (js/landmarks/).
  const skip = new Set([...GATE_IDS, ...landmarks.filter(l => l.build === 'hand').map(l => l.osm)]);
  const parts = {};
  const groups = {};
  for (const name of [...ERAS, 'later']) {
    groups[name] = new THREE.Group();
    groups[name].name = name;
    groups[name].userData = { rise: { value: 1 }, buildings: [] };
    parts[name] = { solids: [], edges: [] };
  }

  // Every solid is baked into world space, so `ground` in the shader is a world height.
  // Each piece is [geometry, base]; edges are built per piece, since EdgesGeometry drops `ground`.
  function add(era, props, pieces, lines = true) { // lines: false for the today layer, which never shows them
    const g = groups[era], bid = g.userData.buildings.length;
    const record = { osm: props.osm, name: props['name:en'] || props.name || '', era };
    if (props.kind === 'haram') record.keep = true; // the platforms: the map's era toggles leave them standing (shading.js riseChunk)
    g.userData.buildings.push(record);
    if (props.kind === 'building') { // centred for the crowding count below
      pieces[0][0].computeBoundingBox();
      record.centre = pieces[0][0].boundingBox.getCenter(new THREE.Vector3());
    }
    record.pieces = pieces.map(([geo]) => geo);
    for (const [geo, base] of pieces) {
      geo.deleteAttribute('uv');
      const ownGround = !!geo.attributes.ground;
      if (!ownGround) fill(geo, 'ground', base);
      fill(geo, 'bid', bid);
      // Large blocks for walls, gates and Herodian work; the Haram's 1.1 m reused courses; or the piece's own (walls.js).
      if (!geo.attributes.mason) fill(geo, 'mason', props.kind === 'haram' ? 2 : era === 'herodian' || props.kind !== 'building' ? 1 : 0);
      parts[era].solids.push(geo);
      if (!lines) continue;
      const edges = new THREE.EdgesGeometry(geo, 20);
      fill(edges, 'ground', base);
      fill(edges, 'bid', bid); // the ink reads it in the eras with a platform
      if (ownGround) { // a long piece (the wall) rises from the ground under each edge, as its faces do
        const e = edges.attributes.position, gr = edges.attributes.ground;
        for (let i = 0; i < e.count; i++) gr.setX(i, heightAt(e.getX(i), e.getZ(i)) - 3);
      }
      parts[era].edges.push(edges);
    }
  }

  // Returns [shape, base] for a lon/lat ring, or null when the ring is degenerate.
  function footprint(ring) {
    const pts = ring.map(([lon, lat]) => project(lon, lat));
    if (pts.length > 1 && pts[0][0] === pts.at(-1)[0] && pts[0][1] === pts.at(-1)[1]) pts.pop();
    // Shape y is northing (-z), because rotateX(-PI/2) sends shape y to world -z.
    const v = pts.map(([x, z]) => new THREE.Vector2(x, -z));
    if (v.length < 3 || Math.abs(THREE.ShapeUtils.area(v)) < 1) return null;
    return [new THREE.Shape(v), Math.min(...pts.map(([x, z]) => heightAt(x, z)))];
  }

  function extrude(shape, base, depth) {
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, base, 0);
    return dropUnderside(geo);
  }

  // The Haram ring spans about 710 to 755 m, so its platform is filled from the lowest corner up to the highest
  // ground inside it (+1 m), or the hilltop pokes through. Buildings inside the ring start on that top.
  // Sampled on a 5 m grid, tested against the ring.
  // The upper platform round the Dome of the Rock stands UPPER_PLATFORM.height higher; floor(x, z) is the top a building
  // there stands on.
  const within = pts => (x, z) => pts.reduce((c, a, i) => {
    const b = pts[(i + 1) % pts.length];
    return (a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !c : c;
  }, false);
  const platform = (() => {
    const f = osm.features.find((q) => q.properties.kind === 'haram');
    const pts = f.geometry.coordinates[0].map(([lon, lat]) => project(lon, lat));
    const xs = pts.map((q) => q[0]), zs = pts.map((q) => q[1]);
    const inside = within(pts), upper = within(UPPER_PLATFORM.ring);
    let top = -Infinity;
    for (let x = Math.min(...xs); x <= Math.max(...xs); x += 5) {
      for (let z = Math.min(...zs); z <= Math.max(...zs); z += 5) if (inside(x, z)) top = Math.max(top, heightAt(x, z));
    }
    return { inside, top, floor: (x, z) => top + 1 + (upper(x, z) ? UPPER_PLATFORM.height : 0) };
  })();

  // An OSM building, from its lowest ground (or the Haram's platform) to its row's, tagged or counted height, or a seeded
  // 7–12 m [est.]; its footprint and (in the later city) its roof go to the lists for the fabric and the trees.
  function building(p, g, era, footprints, roofs, lines) {
    const ring = g.type === 'Polygon' ? g.coordinates[0] : g.coordinates[0][0]; // the one MultiPolygon: first part's outer ring
    const fp = footprint(ring);
    if (!fp) return;
    const tagged = parseFloat(p.height), levels = parseFloat(p['building:levels']);
    const depth = heightOf.get(p.osm) ?? (tagged > 0 ? tagged : levels > 0 ? levels * 3.5 : 7 + hash(p.osm) % 6);
    const cx = ring.reduce((t, [lon, lat]) => t + project(lon, lat)[0], 0) / ring.length;
    const cz = ring.reduce((t, [lon, lat]) => t + project(lon, lat)[1], 0) / ring.length;
    const base = platform.inside(cx, cz) ? Math.max(fp[1], platform.floor(cx, cz)) : fp[1];
    const shape = fp[0].getPoints(), pts = shape.map(v => [v.x, -v.y]);
    footprints.push(pts);
    let geo = extrude(fp[0], base, depth);
    if (!era && Math.abs(THREE.ShapeUtils.area(shape)) > 20) { // the later city: a parapet round the roof, then its props
      const ring = new THREE.Shape(shape);
      ring.holes.push(new THREE.Path(inset(shape, 0.35)));
      geo = mergeGeometries([geo, extrude(ring, base + depth, 0.6 + (hash(p.osm) % 5) / 10)]); // 0.6–1 m
      roofs.push({ pts, base, top: base + depth, seed: hash(p.osm) });
    }
    add(era || 'later', p, [[geo, base]], lines);
  }

  const footprints = [], roofs = [], wallWays = [];
  for (const { properties: p, geometry: g } of osm.features) {
    const era = eraOf.get(p.osm);
    if (p.kind === 'building') {
      if (!skip.has(p.osm)) building(p, g, era, footprints, roofs);
    } else if (p.kind === 'gate') {
      if (g.type !== 'Polygon' || skip.has(p.osm)) continue;
      const fp = footprint(g.coordinates[0]);
      if (fp) add(era || 'ottoman', p, [[extrude(fp[0], fp[1], 15), fp[1]]]);
    } else if (p.kind === 'wall') {
      wallWays.push(g.coordinates.map(([lon, lat]) => project(lon, lat)));
    } else if (p.kind === 'haram') {
      const fp = footprint(g.coordinates[0]);
      if (fp) add(era || 'herodian', p, [[extrude(fp[0], fp[1], platform.top + 1 - fp[1]), fp[1]]]);
      // The upper platform: Umayyad with the Dome of the Rock [est.: the brief gives it no date], so early-islamic.
      const upper = new THREE.Shape(UPPER_PLATFORM.ring.map(([x, z]) => new THREE.Vector2(x, -z)));
      add('early-islamic', { osm: 'hand/upper-platform', kind: 'haram', 'name:en': 'Upper platform' }, [[extrude(upper, platform.top + 1, UPPER_PLATFORM.height), platform.top + 1]]);
    }
    // shortcut: streets are skipped, Phase 3 draws the route line instead
  }

  const haramRing = osm.features.find(f => f.properties.kind === 'haram').geometry.coordinates[0].map(([lon, lat]) => project(lon, lat));
  const walls = buildWalls(wallWays, haramRing, heightAt, platform.top + 1, project(35.22812, 31.77604)); // the Citadel, relation/136164
  for (const [props, pieces, era] of walls.parts) add(era ?? eraOf.get(props.osm) ?? 'ottoman', props, pieces);
  const wallPoints = walls.chains.flat().map(p => [p.x, p.z]);

  // Ambient occlusion from crowding: count the building centres within 20 m (on a 20 m grid), baked per vertex.
  // A record's pieces get it once (loadModern's too, counted among all the centres), then go to the merge.
  function crowd() {
    const records = Object.values(groups).flatMap(g => g.userData.buildings);
    const cells = new Map(), key = (i, j) => i * 100003 + j;
    for (const r of records) if (r.centre) {
      const k = key(Math.floor(r.centre.x / 20), Math.floor(r.centre.z / 20));
      cells.set(k, [...(cells.get(k) ?? []), r.centre]);
    }
    for (const r of records) if (r.pieces) {
      let n = 0;
      if (r.centre) {
        const i = Math.floor(r.centre.x / 20), j = Math.floor(r.centre.z / 20);
        for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
          for (const c of cells.get(key(i + di, j + dj)) ?? []) if (c !== r.centre && c.distanceTo(r.centre) < 20) n++;
        }
      }
      for (const geo of r.pieces) fill(geo, 'crowd', Math.min(n / 6, 1));
      delete r.pieces; // userData.buildings is kept for raycasting; the geometry is merged below
    }
  }
  crowd();

  // Limestone: the later city a clean cream, each era's stone leaning slightly toward its palette.
  const limestone = new THREE.Color('#e3d5be');
  for (const [name, group] of Object.entries(groups)) {
    const { solids, edges } = parts[name];
    scene.add(group);
    // An era whose landmarks are all hand-built still gets its stone mesh and lines, empty, so the modules land after
    // children 0 and 1, which story.js reads.
    const none = () => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([], 3));
    const geo = solids.length ? mergeGeometries(solids) : none(), lines = solids.length ? mergeGeometries(edges) : none();
    if (!geo || !lines) throw new Error(`could not merge the ${name} group`);
    const rise = group.userData.rise;
    // The era's platform takes its own rise, which story.js keeps as the era's while the map toggles the rest.
    const kb = group.userData.buildings.findIndex(b => b.keep);
    const keep = kb < 0 ? undefined : group.userData.keep = { bid: { value: kb }, rise: { value: 1 } };
    const color = name === 'later' ? limestone.clone() : new THREE.Color('#d9c8b1').lerp(new THREE.Color(css(`--${name}-${ACCENT[name]}`)), 0.12);
    group.userData.color = color.clone(); // the era's own stone, restored after it recedes to the later city's
    // Polygon offset pushes faces back so the survey lines win the depth test cleanly.
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    material.onBeforeCompile = stoneChunk(rise, keep);
    stoneMaterials.push(material);
    const mesh = new THREE.Mesh(geo, material);
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    mesh.customDepthMaterial.onBeforeCompile = riseChunk(rise, keep); // or shadows keep full height while buildings rise
    mesh.castShadow = mesh.receiveShadow = true;
    const ink = new THREE.LineBasicMaterial({ color: css(`--${name}-ink`) || css('--herodian-ink'), transparent: true, opacity: 0.35 });
    ink.onBeforeCompile = riseChunk(rise, keep);
    // three keys programs by onBeforeCompile's source, which is the same with or without `keep`, so the keep ones get their own.
    if (keep) for (const m of [material, mesh.customDepthMaterial, ink]) m.customProgramCacheKey = () => 'keep';
    const ruled = new THREE.LineSegments(lines, ink);
    if (!solids.length) { mesh.layers.disableAll(); ruled.layers.disableAll(); } // empty: kept for the indices, never drawn (story.js resets lines.visible)
    group.add(mesh, ruled);
    parts[name] = { solids: [], edges: [] }; // merged: loadModern adds its own
  }

  crenellate(groups.ottoman, walls.merlons, groups.ottoman.userData.buildings.findIndex(b => b.osm === 'hand/walls'));
  const dark = {};
  for (const [props, geo] of walls.openings) (dark[eraOf.get(props.osm) ?? 'ottoman'] ??= []).push(geo);
  for (const [era, geos] of Object.entries(dark)) darken(groups[era], geos);
  plaster = dressFabric(groups.later, roofs, footprints, heightAt, wallPoints);
  const hills = plantHills(scene, heightAt, [x0, z0, x1, z1], wallPoints, footprints);

  // Light: a sun and a sky/ground fill, both moved per stop by story.js from route.js, which also tints the haze.
  scene.background = new THREE.Color(HAZE);
  heightFog();
  scene.fog = new THREE.FogExp2(HAZE, 0.00045);
  const sky = new THREE.HemisphereLight(0xc9cbe6, 0xa89070, 0.7); // kept low so the sun's direction and colour show
  // SunLight has no target: it shines from its position toward the origin, so story.js sets position to the direction.
  // Its two shadow cascades fit themselves to the camera's view.
  const sun = new SunLight(0xffe6c4, 2.6);
  sun.position.set(0.6, 0.6, 0.5);
  // The sky: three's Preetham scattering with its own clouds, in dusty Levant air with sparse fair-weather cumulus.
  // story.js sets its sun (the light's azimuth, at each stop's own sky elevation). Below about 12° it fades into the
  // haze (a fifth of it everywhere, for a dusty pale sky), mixed where three mixes fog and in the fog's colour,
  // converted to the output space as three converts it, so the horizon never shows a seam.
  // scene.background stays as the colour behind it for the frame before it draws.
  const dome = new Sky();
  Object.assign(dome.material.uniforms, { uHaze: { value: scene.fog.color } });
  for (const [k, v] of Object.entries({ turbidity: 8, rayleigh: 1.5, mieCoefficient: 0.005, mieDirectionalG: 0.8, cloudCoverage: 0.25 })) dome.material.uniforms[k].value = v;
  const fs = dome.material.fragmentShader, end = '#include <colorspace_fragment>';
  if (!fs.includes(end)) throw new Error('sky shader: no colorspace_fragment'); // a missed patch would leave a seam at the horizon
  dome.material.fragmentShader = fs.replace('void main', 'uniform vec3 uHaze;\nvoid main')
    .replace('gl_FragColor = vec4( texColor, 1.0 );', 'gl_FragColor = vec4( texColor * 2.0, 1.0 );') // tuned for ACES at 0.5; we're neutral at 1
    .replace(end, `${end}\ngl_FragColor.rgb = mix(gl_FragColor.rgb, linearToOutputTexel(vec4(uHaze, 1.0)).rgb, max(1.0 - smoothstep(0.0, 0.2, direction.y), 0.2));`);
  dome.scale.setScalar(4000); // the shader puts it on the far plane anyway; this keeps the box round the camera
  dome.frustumCulled = false;
  dome.onBeforeRender = (r, s, camera) => { dome.position.copy(camera.position); dome.updateMatrixWorld(); };
  scene.add(sky, sun, dome);
  if (matchMedia('(pointer: fine)').matches) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); // per cascade
    sun.shadow.camera.far = 2500; // how far from the camera shadows reach
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.5;
  }

  // The hand-built landmarks: each row of data/landmarks.json with "build": "hand" and a "module" names
  // js/landmarks/<module>.js, whose build(kit) returns { group, era?, until?, anchor: [lon, lat], heading, base?, setEra? }.
  // Called after the first frame. A module that fails to load or build is logged and skipped; the city stays.
  // Each landmark's rise is its era group's rise times its own `sink` (1 until story.js lowers it), read-only.
  const placed = [];
  async function loadLandmarks() {
    const rows = landmarks.filter(l => l.build === 'hand' && l.module);
    if (!rows.length) return;
    let makeKit, finish;
    try { ({ makeKit, finish } = await import('./landmarks/kit.js')); } catch (e) { console.error(e); return; }
    await Promise.all(rows.map(async row => {
      try {
        const { build } = await import(`./landmarks/${row.module}.js`);
        const sink = { value: 1 };
        let eraRise = { value: 1 }; // the era group's, once build() has said which era
        const rise = { get value() { return eraRise.value * sink.value; } };
        const out = await build(makeKit({ rise, heightAt, platformTop: platform.top + 1, project }));
        const era = out.era ?? row.era, until = out.until ?? row.until, g = groups[era];
        if (!g) throw new Error(`unknown era ${era}`);
        // After the era group's stone mesh and lines (children 0 and 1, which story.js reads; empty if it has no OSM ones).
        eraRise = g.userData.rise;
        const [x, z] = project(...out.anchor);
        out.group.position.set(x, out.base ?? (platform.inside(x, z) ? Math.max(heightAt(x, z), platform.floor(x, z)) : heightAt(x, z)), z); // on the Haram, its platform (or the upper one), as for the OSM buildings
        out.group.rotation.y = -THREE.MathUtils.degToRad(out.heading ?? 0); // heading: compass degrees the model's -z faces
        const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
        depth.onBeforeCompile = riseChunk(rise);
        out.group.traverse(o => {
          if (!o.isMesh) return;
          if (!o.isInstancedMesh && !o.geometry.attributes.ground) o.geometry = finish(o.geometry); // or its rise reads a stray value
          o.castShadow = !o.userData.noShadow; // small repeats (columns) opt out: shadows draw them again per cascade
          o.receiveShadow = true;
          o.customDepthMaterial ??= depth;
        });
        out.group.name = row.module;
        g.add(out.group);
        placed.push({ name: row.module, era, until, sink, rise, group: out.group, setEra: out.setEra });
      } catch (e) {
        console.error(`landmark ${row.module}:`, e);
      }
    }));
  }

  // The city as it stands (docs/research/today.md), which story.js brings in during the map's tilt: data/modern.json's
  // buildings round the walls and the Mughrabi Bridge, merged into the later city's mesh with `today` 1 (shading.js),
  // so they cost no draw call; their roof props (desktop only); today's ground, painted for the terrain; and the trees
  // as they stand (flora.js). `modern.flip(on)` swaps what isn't a rise: the trees and the props' visibility.
  const modern = { on: false, rise: today, flip() {}, show() {} };
  async function loadModern() {
    const data = await getJSON('data/modern.json');
    const later = groups.later, mesh = later.children[0], from = later.userData.buildings.length;
    const prints = [], tops = [];
    // In slices a frame apart, so the page keeps scrolling while it builds (about 2 s of work on a slow phone).
    const frame = () => new Promise(r => requestAnimationFrame(r));
    const houses = data.features.filter(f => f.properties.kind === 'building');
    for (let i = 0; i < houses.length; i++) {
      if (i % 300 === 0) await frame();
      const { properties: p, geometry: g } = houses[i];
      building(p, g, eraOf.get(p.osm) === 'later' ? 'later' : undefined, prints, tops, false);
    }
    add('later', { osm: 'hand/mughrabi-bridge', kind: 'building', 'name:en': 'Mughrabi Bridge' }, bridge(), false);
    const plaza = data.features.find(f => f.properties.osm === 'way/26492734'); // the Western Wall Plaza, OSM's square
    if (plaza) add('later', { osm: 'way/26492734', kind: 'building', 'name:en': 'Western Wall Plaza' }, [drape(plaza.geometry.coordinates[0].map(q => project(...q)))], false);
    // The YMCA's 46 m tower (data/landmarks.json), on its row's footprint: 8 m square at the footprint's centre [est.].
    const [tx, tz] = project(35.22151, 31.77435);
    const tower = new THREE.BoxGeometry(8, 46, 8).toNonIndexed().translate(tx, heightAt(tx, tz) + 23, tz);
    tower.deleteAttribute('uv');
    add('later', { osm: 'way/44169052', kind: 'building', 'name:en': 'Jerusalem International YMCA' }, [[tower, heightAt(tx, tz)]], false);
    for (const r of later.userData.buildings.slice(from)) for (const geo of r.pieces) fill(geo, 'today', 1);
    await frame();
    crowd();
    await frame();
    fill(mesh.geometry, 'today', 0);
    const merged = mergeGeometries([mesh.geometry, ...parts.later.solids]);
    if (!merged) throw new Error('could not merge the city as it stands');
    const story = mesh.geometry.attributes.position.count; // the modern city follows, so the story can stop drawing short of it
    mesh.geometry.dispose();
    mesh.geometry = merged;
    modern.show = on => merged.setDrawRange(0, on ? Infinity : story);
    parts.later = { solids: [], edges: [] };
    const phone = matchMedia('(pointer: coarse)').matches;
    await frame();
    if (!phone) dressFabric(later, tops, [...footprints, ...prints], heightAt, wallPoints, true); // phones have no calls to spare
    await frame();
    const { clear, wooded } = paintGround(data, [...footprints, ...prints], phone);
    await frame();
    const trees = data.features.filter(f => f.properties.kind === 'tree').map(f => project(...f.geometry.coordinates))
      .filter(([x, z]) => !platform.inside(x, z)); // the Haram's are arcades.js's cypresses
    const replant = plantToday(scene, heightAt, hills, clear, trees, wooded, [x0, z0, x1, z1]);
    const props = later.children.filter(o => o.userData.today);
    modern.flip = on => { replant(on); for (const o of props) o.visible = on; };
    modern.flip(modern.on);
  }

  // The Mughrabi Bridge: the covered wooden ramp from the Western Wall Plaza up to the Mughrabi Gate, on OSM's
  // way/277508271, put up in 2007 after the earthen ramp's 2004 collapse (Wikipedia). 4 m wide and 3 m tall [est.],
  // climbing evenly from the plaza to the gate's sill on the platform.
  // A paved area as a skin 0.3 m over the ground, on a 2 m grid (the ground under the Western Wall Plaza falls about
  // 10 m), so it can be hovered, outlined and glided to like a building. mason 2: the large paving, not roof tiles.
  function drape(pts) {
    const xs = pts.map(q => q[0]), zs = pts.map(q => q[1]), pos = [], at = (x, z) => [x, heightAt(x, z) + 0.3, z];
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 2) for (let z = Math.min(...zs); z < Math.max(...zs); z += 2) {
      if (!inside(pts, x + 1, z + 1)) continue;
      pos.push(...at(x, z), ...at(x, z + 2), ...at(x + 2, z), ...at(x + 2, z), ...at(x, z + 2), ...at(x + 2, z + 2));
    }
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    fill(geo, 'mason', 2);
    return [geo, Math.min(...pts.map(([x, z]) => heightAt(x, z)))];
  }

  function bridge() {
    const path = [[35.234015, 31.776248], [35.234021, 31.776328], [35.234148, 31.776416], [35.234202, 31.776448],
      [35.23431, 31.776466], [35.2344, 31.77648], [35.234423, 31.776383], [35.234479, 31.776386]].map(p => project(...p));
    const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
    const total = lengths.reduce((a, b) => a + b), y0 = heightAt(...path[0]), y1 = platform.top + 1;
    let run = 0;
    return lengths.map((len, i) => {
      const [ax, az] = path[i], [bx, bz] = path[i + 1], ya = y0 + (y1 - y0) * run / total, yb = y0 + (y1 - y0) * (run += len) / total;
      const geo = new THREE.BoxGeometry(4, 3, Math.hypot(len, yb - ya) + 0.6).toNonIndexed() // overlapped, so the turns close
        .rotateX(Math.atan2(yb - ya, len)).rotateY(Math.atan2(ax - bx, az - bz)).translate((ax + bx) / 2, (ya + yb) / 2 + 1.5, (az + bz) / 2);
      geo.deleteAttribute('uv');
      return [geo, Math.min(ya, yb)];
    });
  }

  // Today's ground on a canvas over the terrain: paving inside the walls and round every building, then the ground
  // covers by OSM area, then the roads by class (colours [est.], from aerial views). A second, coarser canvas marks where
  // trees can't stand (red: built, paved or road) and where pines are planted (green: parks and woods), for flora.js.
  function paintGround(data, prints, phone) {
    const W = phone ? 1024 : 2048, H = Math.round(W * (z1 - z0) / (x1 - x0)), k = W / (x1 - x0);
    const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
    const mask = Object.assign(document.createElement('canvas'), { width: W / 4, height: H / 4 });
    const ctx = canvas.getContext('2d'), mtx = mask.getContext('2d', { willReadFrequently: true });
    for (const c of [ctx, mtx]) { c.scale(c === ctx ? k : k / 4, c === ctx ? k : k / 4); c.translate(-x0, -z0); c.lineCap = c.lineJoin = 'round'; }
    const trace = (c, pts, close) => { c.beginPath(); pts.forEach(([x, z], i) => i ? c.lineTo(x, z) : c.moveTo(x, z)); if (close) c.closePath(); };
    const lonlat = coords => coords.map(p => project(...p));
    const both = (fn, style, maskStyle) => { ctx.fillStyle = ctx.strokeStyle = style; fn(ctx); if (maskStyle) { mtx.fillStyle = mtx.strokeStyle = maskStyle; fn(mtx); } };
    // paving within the walls, and a yard of 5 m round each building
    both(c => { trace(c, walls.chains.flat().map(q => [q.x, q.z]), true); c.fill(); }, '#cbbfa8', '#f00');
    both(c => { c.lineWidth = 10; for (const pts of prints) { trace(c, pts, true); c.fill(); c.stroke(); } }, '#bcb19d', '#f00');
    const COVER = { square: ['#d6cab4', '#f00'], parking: ['#7a746c', '#f00'], cemetery: ['#c9c2b2', '#f00'], pitch: ['#6d8648', '#f00'],
      park: ['#7e8a52', '#0f0'], grass: ['#8a935c', null], wood: ['rgba(120, 112, 80, 0.6)', '#0f0'] }; // scrub stays the hills'
    for (const { properties: p, geometry: g } of data.features) {
      if (p.kind !== 'area' || !COVER[p.use]) continue;
      both(c => { trace(c, lonlat(g.coordinates[0]), true); c.fill(); }, ...COVER[p.use]);
      if (p.use === 'cemetery') { // the tombs: pale slabs in rows, by their own seed
        let seed = hash(p.osm) + 1;
        const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, pts = lonlat(g.coordinates[0]), xs = pts.map(q => q[0]), zs = pts.map(q => q[1]);
        ctx.save(); trace(ctx, pts, true); ctx.clip(); ctx.fillStyle = '#ebe5d6';
        for (let z = Math.min(...zs); z < Math.max(...zs); z += 2.2) for (let x = Math.min(...xs); x < Math.max(...xs); x += 1.4) if (r() < 0.7) ctx.fillRect(x, z, 0.9, 1.8);
        ctx.restore();
      }
    }
    // roads: carriageways with their pavements, then footways; Old City streets (oldcity.geojson) are paved in stone
    const WIDE = { motorway: 16, trunk: 14, primary: 13, secondary: 11, tertiary: 9, unclassified: 7, residential: 7, living_street: 6, service: 4.5 };
    const roads = data.features.filter(f => f.properties.kind === 'road').concat(osm.features.filter(f => f.properties.kind === 'street'))
      .filter(f => f.geometry.type === 'LineString').map(f => [f.properties.highway, lonlat(f.geometry.coordinates)]);
    const draw = (style, width, test) => both(c => { for (const [hw, pts] of roads) if (test(hw)) { c.lineWidth = width(hw); trace(c, pts); c.stroke(); } }, style, '#f00');
    draw('#bdb3a2', hw => WIDE[hw] + 3, hw => WIDE[hw]);
    draw('#5f5c58', hw => WIDE[hw], hw => WIDE[hw]);
    draw('#a8957a', () => 3, hw => hw === 'track');
    draw('#c8bca6', hw => hw === 'pedestrian' ? 5 : 2.5, hw => !WIDE[hw] && hw !== 'track');
    const tex = new THREE.CanvasTexture(canvas);
    Object.assign(tex, { flipY: false, anisotropy: 4 }); // painted in sRGB, as the shader's own colours are
    paintMaps.uPaint.value = tex;
    paintMaps.uPaintBox.value.set(x0, z0, x1 - x0, z1 - z0);
    const px = mtx.getImageData(0, 0, mask.width, mask.height).data;
    const at = (x, z) => 4 * (Math.min(Math.max(Math.floor((z - z0) * k / 4), 0), mask.height - 1) * mask.width + Math.min(Math.max(Math.floor((x - x0) * k / 4), 0), mask.width - 1));
    return { clear: (x, z) => px[at(x, z)] < 128, wooded: (x, z) => px[at(x, z) + 1] > 128 && px[at(x, z)] < 128 };
  }

  return { groups, heightAt, sun, sky, dome, terrain: terrainMesh, landmarks: placed, loadLandmarks, loadModern, modern };
}
