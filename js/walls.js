// Suleiman's walls (1537–1541) and their gates, from docs/research/ottoman.md §1–2. The OSM wall ways are chained
// into one circuit, which runs along the Haram's south and east sides where OSM tags no wall, and is built as one
// swept profile: a slight batter, a level-ish top, a walkway behind a 0.6 m parapet. Figures marked [est.] are the
// brief's estimates or chosen by eye.
import * as THREE from 'three';
import { project } from './geo.js';

const HALF = 1.25; // half the 2.5 m thickness
const PARAPET = 0.6, SILL = 0.9; // parapet thickness; its height above the walkway, between the merlons [est.]
const STEP = 6; // metres between profile samples, so the foot follows the ground
const TOWER = { every: 85, wide: 8, out: 4.5, above: 2 }; // brief: 80–100 m apart, 6–10 m wide, 3–6 m out, 1–3 m up [est.]

// The city gates, from the brief's table (Wikipedia coordinates); Golden Gate stands on the Haram's east side.
export const GATES = {
  damascus: [35.2305, 31.781639], jaffa: [35.22755, 31.77661], zion: [35.229361, 31.772861], dung: [35.23389, 31.77472],
  lions: [35.23694, 31.78083], herods: [35.23375, 31.783], new: [35.226278, 31.779306], golden: [35.23694, 31.77889],
};

// The wall: returns { chains, parts }. Each chain is the samples [{ x, z, nx, nz, g, t, haram }] (n points outward,
// g is the foot, t the walkway); parts are [props, pieces] for city.js's add().
// walls: each OSM wall way as [[x, z]…]; ring: the Haram outline; platformTop: its platform's top; citadel: [x, z].
export function buildWalls(walls, ring, heightAt, platformTop, citadel) {
  // Ways lying along the Haram outline are its retaining walls, which the platform already draws.
  const onRing = ([x, z]) => edgeDistance(ring, x, z) < 3;
  const land = walls.filter(pts => !pts.every(onRing));
  // Where the land walls meet the Haram, the circuit follows its outline the eastern way round (the south-east corner).
  const ends = land.flatMap(pts => [pts[0], pts.at(-1)]).filter(onRing);
  const lines = land.map(pts => pts.map(([x, z]) => ({ x, z, haram: false })));
  if (ends.length === 2) {
    const at = p => ring.reduce((b, q, i) => Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(ring[b][0] - p[0], ring[b][1] - p[1]) ? i : b, 0);
    const east = ring.reduce((b, q, i) => q[0] > ring[b][0] ? i : b, 0);
    const [a, b] = ends.map(at), n = ring.length, arc = [];
    const from = (east - a + n) % n < (b - a + n) % n ? a : b, to = from === a ? b : a; // the forward arc through `east`
    for (let i = from; ; i = (i + 1) % n) { arc.push({ x: ring[i][0], z: ring[i][1], haram: true }); if (i === to) break; }
    lines.push(arc);
  }

  const chains = chain(lines).map(line => sample(line, heightAt, platformTop));
  const parts = [];
  for (const s of chains) {
    // Larger reused ashlar low in the wall by the Citadel [est. within 120 m]: mason 2 at the foot, 1 at the top, so
    // the interpolated value crosses 1.5 halfway up and the shader shows the large courses on the lower half only.
    const lowMason = p => citadel && Math.hypot(p.x - citadel[0], p.z - citadel[1]) < 120 ? 2 : 1;
    parts.push([{ osm: 'hand/walls', name: 'City walls', kind: 'wall' }, [[profile(s, lowMason), Math.min(...s.map(p => p.g)) - 3]]]);
    const towers = towerSites(s).map(p => tower(p, heightAt));
    if (towers.length) parts.push([{ osm: 'hand/towers', name: 'Wall towers', kind: 'wall' }, towers]);
  }
  return { chains, parts };
}

// Every TOWER.every metres along the land wall, clear of the gates (30 m) and of the chain's open ends (10 m).
function towerSites(pts) {
  const gates = Object.values(GATES).map(([lon, lat]) => project(lon, lat)), end = pts.at(-1).s, out = [];
  let next = TOWER.every / 2;
  for (const p of pts) {
    if (p.s < next || p.haram) continue;
    next = p.s + TOWER.every;
    if (p.s > 10 && p.s < end - 10 && gates.every(([x, z]) => Math.hypot(x - p.x, z - p.z) > 30)) out.push(p);
  }
  return out;
}

// A square tower straddling the wall at p, from below its outer foot to TOWER.above over the parapet. Returns [geo, base].
function tower(p, heightAt) {
  const depth = 2 * HALF + TOWER.out;
  const foot = Math.min(p.g, heightAt(p.x + p.nx * (HALF + TOWER.out), p.z + p.nz * (HALF + TOWER.out))) - 3;
  const top = p.t + SILL + TOWER.above;
  const geo = new THREE.BoxGeometry(TOWER.wide, top - foot, depth).toNonIndexed(); // non-indexed to merge with the wall
  geo.rotateY(Math.atan2(p.nx, p.nz)); // local z → outward
  geo.translate(p.x + p.nx * TOWER.out / 2, (foot + top) / 2, p.z + p.nz * TOWER.out / 2);
  geo.setAttribute('mason', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count).fill(1), 1));
  geo.setAttribute('ground', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count).fill(foot), 1));
  return [geo, foot];
}

// Joins polylines that share an end (within 1 m) into as few chains as possible, starting from open ends.
function chain(lines) {
  const left = [...lines], out = [];
  const near = (p, q) => Math.hypot(p.x - q.x, p.z - q.z) < 1;
  while (left.length) {
    const open = left.findIndex(l => !left.some(m => m !== l && (near(m[0], l[0]) || near(m.at(-1), l[0]))));
    let line = left.splice(Math.max(open, 0), 1)[0];
    for (let i; (i = left.findIndex(m => near(m[0], line.at(-1)) || near(m.at(-1), line.at(-1)))) >= 0;) {
      const m = left.splice(i, 1)[0];
      line = [...line, ...(near(m[0], line.at(-1)) ? m : [...m].reverse()).slice(1)];
    }
    out.push(line);
  }
  return out;
}

// Resamples a chain every STEP metres (keeping its corners) and sets the outward normal, the foot and the walkway.
// The walkway is held near level: 7 m over the highest ground within 50 m, kept 5–15 m above the foot [est.].
// Along the Haram it is the platform's top, with the wall's outer face on the outline.
function sample(line, heightAt, platformTop) {
  const pts = [];
  line.forEach((p, i) => {
    const q = line[i + 1];
    pts.push(p);
    if (!q) return;
    const n = Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / STEP);
    for (let k = 1; k < n; k++) pts.push({ x: p.x + (q.x - p.x) * k / n, z: p.z + (q.z - p.z) * k / n, haram: p.haram && q.haram });
  });
  // The circuit runs round the city: turned clockwise in plan (+x east, +z south), outward is to the left of travel,
  // and the profile's faces wind outward.
  if (pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + p.x * q.z - q.x * p.z; }, 0) < 0) pts.reverse();
  let s = 0;
  pts.forEach((p, i) => {
    const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    // The normal of the averaged tangent, lengthened at a corner so the wall keeps its thickness (a mitre).
    p.nx = -(b.z - a.z) / len; p.nz = (b.x - a.x) / len;
    const seg = pts[i + 1] ?? pts[i - 1], dx = seg.x - p.x, dz = seg.z - p.z;
    p.mitre = 1 / Math.max(Math.abs(p.nx * dz - p.nz * dx) / Math.hypot(dx, dz), 0.5);
    if (i) s += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
    p.s = s;
    if (p.haram) { // flush with the platform's face, standing on its top
      p.x -= p.nx * HALF; p.z -= p.nz * HALF;
      p.g = p.t = platformTop;
    } else {
      p.g = Math.min(heightAt(p.x + p.nx * 2, p.z + p.nz * 2), heightAt(p.x - p.nx * HALF, p.z - p.nz * HALF));
    }
  });
  const land = pts.filter(p => !p.haram);
  for (const p of land) p.t = Math.max(...land.filter(q => Math.abs(q.s - p.s) < 50).map(q => q.g)) + 7;
  for (const p of land) {
    const near = land.filter(q => Math.abs(q.s - p.s) < 15);
    p.t = Math.min(Math.max(near.reduce((a, q) => a + q.t, 0) / near.length, p.g + 5), p.g + 15);
  }
  return pts;
}

// The swept cross-section, outside to inside, as (offset out from the centre line, height):
// batter foot, batter top, parapet top outside, parapet top inside, walkway, inner face top, inner foot.
// Along the Haram the foot is the platform top, so nothing hangs below its edge.
function profile(pts, mason) {
  const pos = [], mas = [], gnd = []; // gnd: each vertex's foot, so the wall rises and greys from its own base
  const ring = p => {
    const foot = p.haram ? p.g : p.g - 3, top = p.t + SILL;
    const batter = p.haram ? HALF : HALF + 0.8; // about 8° over the lowest 3 m [est.]
    return [[batter, foot], [HALF, p.haram ? foot : p.g + 3], [HALF, top], [HALF - PARAPET, top], [HALF - PARAPET, p.t], [-HALF, p.t], [-HALF, foot]]
      .map(([o, y], k) => [p.x + p.nx * o * p.mitre, y, p.z + p.nz * o * p.mitre, k < 2 ? mason(p) : 1, foot]);
  };
  const tri = (...vs) => { for (const v of vs) { pos.push(v[0], v[1], v[2]); mas.push(v[3]); gnd.push(v[4]); } };
  const quad = (a, b, c, d) => tri(a, b, c, a, c, d);
  // The open ends (the 1898 breach at Jaffa Gate) are closed by a fan from the outer foot, which sees every corner.
  const cap = (r, flip) => { for (let k = 1; k < r.length - 1; k++) flip ? tri(r[0], r[k + 1], r[k]) : tri(r[0], r[k], r[k + 1]); };
  let prev = ring(pts[0]);
  cap(prev, false);
  for (let i = 1; i < pts.length; i++) {
    const cur = ring(pts[i]);
    for (let k = 0; k < prev.length - 1; k++) quad(prev[k], cur[k], cur[k + 1], prev[k + 1]);
    prev = cur;
  }
  cap(prev, true);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('mason', new THREE.Float32BufferAttribute(mas, 1));
  geo.setAttribute('ground', new THREE.Float32BufferAttribute(gnd, 1));
  geo.computeVertexNormals(); // non-indexed, so each face keeps its own flat normal
  return geo;
}

function edgeDistance(pts, x, z) {
  let d = Infinity;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, az] = pts[j], [bx, bz] = pts[i], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    d = Math.min(d, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return d;
}
