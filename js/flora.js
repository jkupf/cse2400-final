// The hills' greenery outside the walls, instanced on the scene (not an era group: like the terrain, it neither rises
// nor sinks). The Judean hills' cover, as in the Matson air views (e.g. LOC matpc.22169) and the botany of the range:
// olive groves in planted rows on the gentler slopes and valley floors, scattered evergreen oak, carob and terebinth,
// and low garrigue scrub (thorny burnet, mastic), thicker on north-facing slopes, which keep their moisture. The
// planted Aleppo pine forests are 20th-century, after the last chapter, so there are none. Every choice is seeded
// from position, so the hills grow the same on every load.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { hull, inside, edgeDistance, builtTest } from './fabric.js';

const hash = (i, j, s) => {
  let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
function noise(x, z, s) {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const top = hash(i, j, s) + (hash(i + 1, j, s) - hash(i, j, s)) * a, bot = hash(i, j + 1, s) + (hash(i + 1, j + 1, s) - hash(i, j + 1, s)) * a;
  return top + (bot - top) * b;
}
const fbm = (x, z, s) => 0.5 * noise(x, z, s) + 0.3 * noise(x * 2.1, z * 2.1, s + 1) + 0.2 * noise(x * 4.3, z * 4.3, s + 2);

// A lumpy canopy, radius about 1 round (0, 0, 0), darker underneath (baked occlusion in the vertex colour).
function canopy(detail, seed) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  g = mergeVertices(g);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const f = 0.8 + 0.35 * hash(i, seed, 7), y = p.getY(i);
    p.setXYZ(i, p.getX(i) * f, y * f * 0.8, p.getZ(i) * f);
    col.fill(0.5 + 0.5 * (y + 1) / 2, i * 3, i * 3 + 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
// A tree about one unit tall and wide at the canopy: a trunk from y = -0.1 to 0.45 under a crown of three lobes, so
// it reads as clumps of foliage, not a ball. Phones take the two larger lobes and a three-sided trunk: every olive
// is drawn each frame, so its triangles are the scene's largest cost there.
function tree(detail, phone) {
  const crown = mergeGeometries([[0.3, 0.62, 0.05, 0.3], [-0.16, 0.6, 0.18, 0.28], [-0.05, 0.72, -0.2, 0.26]].slice(0, phone ? 2 : 3)
    .map(([x, y, z, r], i) => canopy(detail, i + 1).scale(r, r, r).translate(x * 0.6, y, z * 0.6)));
  let trunk = new THREE.CylinderGeometry(0.05, 0.08, 0.55, phone ? 3 : 5, 1, true).translate(0, 0.17, 0);
  trunk.deleteAttribute('uv'); trunk.deleteAttribute('normal');
  trunk = mergeVertices(trunk);
  trunk.setAttribute('color', new THREE.BufferAttribute(new Float32Array(trunk.attributes.position.count * 3).fill(0.45), 3));
  const g = mergeGeometries([crown, trunk]);
  g.computeVertexNormals();
  return g;
}

// bounds: the terrain's [x0, z0, x1, z1]; walls: the wall circuit's points; footprints: every OSM building outline.
export function plantHills(scene, heightAt, [x0, z0, x1, z1], walls, footprints) {
  const phone = matchMedia('(pointer: coarse)').matches;
  const circuit = hull(walls), built = builtTest(footprints);
  // Clear of the walls by 70 m (the Herodian stairs and streets below the Haram), of buildings by 4 m, and of the edge.
  const open = (x, z) => x > x0 + 20 && x < x1 - 20 && z > z0 + 20 && z < z1 - 20 && !inside(circuit, x, z) &&
    edgeDistance(circuit, x, z) > 70 && !built(x, z) && ![[4, 0], [-4, 0], [0, 4], [0, -4]].some(([dx, dz]) => built(x + dx, z + dz));
  // The ground's slope (rise per metre) and how far it faces north (0 to 1).
  const lie = (x, z) => {
    const gx = (heightAt(x + 4, z) - heightAt(x - 4, z)) / 8, gz = (heightAt(x, z + 4) - heightAt(x, z - 4)) / 8;
    const slope = Math.hypot(gx, gz);
    return [slope, slope > 0.03 ? Math.max(0, gz / slope) : 0]; // facing north: the ground climbs to the south (+z)
  };
  const lists = { tree: [], shrub: [] }; // [x, y, z, rotY, width, height, colour]
  const c = new THREE.Color();
  const tint = (hex, k) => c.set(hex).offsetHSL(0, 0, (k - 0.5) * 0.08).clone();

  // Olive groves: an orchard lattice 9 m apart, turned 23°, wherever a slow field puts a grove and the slope allows.
  const turn = 0.4, cs = Math.cos(turn), sn = Math.sin(turn), half = Math.hypot(x1 - x0, z1 - z0) / 2;
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, step = phone ? 13 : 9, grove = phone ? 0.63 : 0.6;
  for (let i = -Math.ceil(half / step); i <= half / step; i++) {
    for (let j = -Math.ceil(half / step); j <= half / step; j++) {
      const u = i * step + (hash(i, j, 1) - 0.5) * 2, v = j * step + (hash(i, j, 2) - 0.5) * 2;
      const x = mx + u * cs - v * sn, z = mz + u * sn + v * cs;
      if (x < x0 || x > x1 || z < z0 || z > z1 || fbm(x / 240, z / 240, 10) < grove || hash(i, j, 3) > 0.85 || !open(x, z)) continue;
      const [slope] = lie(x, z);
      if (slope > 0.35) continue;
      const k = hash(i, j, 4), h = 4 + 2 * k;
      lists.tree.push([x, heightAt(x, z) - 0.3, z, hash(i, j, 5) * 6.3, h * 1.25, h, tint(hash(i, j, 6) < 0.5 ? '#7f8c64' : '#8d9872', k)]);
    }
  }
  // Scattered trees (evergreen oak, carob, terebinth) and scrub, on jittered grids, by a maquis field that north-facing
  // slopes raise.
  const scatter = (step, seed, min, fn) => {
    for (let i = Math.floor(x0 / step); i <= x1 / step; i++) {
      for (let j = Math.floor(z0 / step); j <= z1 / step; j++) {
        const x = (i + hash(i, j, seed)) * step, z = (j + hash(i, j, seed + 1)) * step, field = fbm(x / 160, z / 160, 20);
        if (field + 0.25 < min || !open(x, z)) continue; // the cheap test first: this runs a few hundred thousand times
        const [slope, north] = lie(x, z), maquis = field + 0.25 * north - 0.1 * Math.max(0, slope - 0.5);
        if (maquis >= min) fn(x, z, hash(i, j, seed + 2), hash(i, j, seed + 3));
      }
    }
  };
  scatter(24, 30, 0.5, (x, z, r, k) => {
    if (r > (phone ? 0.2 : 0.45)) return; // fewer on phones, so the groves keep their share of the trees
    const h = 5 + 4 * k;
    lists.tree.push([x, heightAt(x, z) - 0.3, z, r * 40, h * (1 + 0.3 * k), h, tint(k < 0.5 ? '#4e5d37' : '#5c6a40', r)]);
  });
  if (!phone) scatter(8, 40, 0.55, (x, z, r, k) => { // scrub is desktop only: on phones the terrain's own carries it
    if (r > 0.5) return;
    const h = 0.7 + 1.1 * k;
    lists.shrub.push([x, heightAt(x, z) - 0.2 * h, z, r * 40, h * (1.6 + k), h, tint(r < 0.6 ? '#5f6a42' : '#7a7650', k)]);
  });

  const geos = { tree: tree(0, phone), shrub: canopy(0, 2).translate(0, 0.5, 0).scale(0.5, 1, 0.5) };
  geos.shrub.computeVertexNormals();
  for (const [name, list] of Object.entries(lists)) {
    if (!list.length) continue;
    const mesh = new THREE.InstancedMesh(geos[name], new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), list.length);
    place(mesh, list);
    mesh.castShadow = name === 'tree'; // scrub is too small to throw a shadow worth drawing again per cascade
    mesh.receiveShadow = true;
    mesh.frustumCulled = false; // it spans the whole terrain anyway
    mesh.name = name;
    scene.add(mesh);
  }
  return lists;
}

const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
function place(mesh, list) {
  list.forEach(([x, y, z, ry, w, h, col], i) => {
    mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, ry), new THREE.Vector3(w, h, w)));
    mesh.setColorAt(i, col);
  });
  mesh.count = list.length;
  mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
}

// The trees as they stand (docs/research/today.md), for the map: the hills' groves and scrub where today's city leaves
// them room (clear), OSM's mapped trees, and Aleppo pines in the parks and woods (wooded), the 20th century's planting,
// on a jittered 10 m grid [est. density]. Returns flip(on), which swaps the sets in the same meshes, so it costs no call.
export function plantToday(scene, heightAt, hills, clear, mapped, wooded, [x0, z0, x1, z1]) {
  const c = new THREE.Color(), tint = (hex, k) => c.set(hex).offsetHSL(0, 0, (k - 0.5) * 0.08).clone();
  const keep = list => list.filter(([x, , z]) => clear(x, z));
  const lists = { tree: keep(hills.tree), shrub: keep(hills.shrub) };
  mapped.forEach(([x, z], i) => { // street and garden trees, of every kind: an olive's crown, 5–8 m [est.]
    const k = hash(i, 0, 7), h = 5 + 3 * k;
    lists.tree.push([x, heightAt(x, z) - 0.3, z, k * 40, h * 0.9, h, tint(k < 0.5 ? '#66764a' : '#76825a', k)]);
  });
  for (let i = Math.floor(x0 / 10); i <= x1 / 10; i++) {
    for (let j = Math.floor(z0 / 10); j <= z1 / 10; j++) {
      const x = (i + hash(i, j, 50)) * 10, z = (j + hash(i, j, 51)) * 10, k = hash(i, j, 52);
      if (!wooded(x, z) || hash(i, j, 53) > 0.7) continue;
      const h = 8 + 6 * k; // Aleppo pine: tall and open, a dark crown
      lists.tree.push([x, heightAt(x, z) - 0.3, z, k * 40, h * 0.6, h, tint('#4a5a35', k)]);
    }
  }
  const sets = [];
  for (const [name, list] of Object.entries(lists)) {
    const mesh = scene.getObjectByName(name);
    if (!mesh?.isInstancedMesh) continue;
    const story = hills[name], n = Math.max(story.length, list.length);
    mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    sets.push(on => place(mesh, on ? list : story));
  }
  return on => sets.forEach(set => set(on));
}
