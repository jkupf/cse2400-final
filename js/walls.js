// Suleiman's walls (1537–1541) and their gates, from docs/research/ottoman.md §1–2. The OSM wall ways are chained
// into one circuit, which runs along the Haram's south and east sides where OSM tags no wall, and is built as one
// swept profile: a slight batter, a level-ish top, a walkway behind a 0.6 m parapet. Figures marked [est.] are the
// brief's estimates or chosen by eye.
import * as THREE from 'three';
import { project } from './geo.js';
import { riseChunk } from './shading.js';

const HALF = 1.25; // half the 2.5 m thickness
const PARAPET = 0.6, SILL = 0.9; // parapet thickness; its height above the walkway, between the merlons [est.]
const STEP = 6; // metres between profile samples, so the foot follows the ground
const MERLON = { wide: 1.1, tall: 0.8, pitch: 1.7 }; // brief [est.]: 1.0–1.2 m wide, top 1.5–1.8 m over the walkway
const TOWER = { every: 100, wide: 8, out: 4.5, above: 2 }; // brief: 80–100 m apart, 6–10 m wide, 3–6 m out, 1–3 m up [est.]

// The city gates at the brief's (Wikipedia) coordinates, snapped to the circuit. Each keeps the OSM id of the feature
// it replaces, so landmarks.json still names it. Sizes in metres: wide along the wall, out beyond the wall's face,
// deep from the front face inward; top over the ground at the front, or over the walkway with `aboveWall`; arch
// [width, height, pointed?] and where it opens. Unsourced figures are [est.] by eye on the brief's photos.
const GATES = {
  // 41.85 m façade, 16.8 m to the crown, entrance recessed 6.15–6.27 m between two towers, spiked crown.
  damascus: { at: [35.2305, 31.781639], osm: 'way/616186088', name: 'Damascus Gate', wide: 41.85, out: 7, deep: 20, top: 16.8,
    towers: 11, recess: 6.2, arch: [4.4, 8.2, true], spikes: true, machicolation: true },
  // L-shaped: an entry 6.1 m high with as much wall above (about 12 m), doors at the north and east ends.
  jaffa: { at: [35.22755, 31.77661], osm: 'node/561157424', name: 'Jaffa Gate', wide: 14, out: 6, deep: 14, top: 12,
    arch: [3.6, 6.1, true], face: 'north' },
  zion: { at: [35.229361, 31.772861], osm: 'hand/zion-gate', name: 'Zion Gate', wide: 14, out: 5, deep: 11, aboveWall: 2,
    arch: [3.4, 5.6, true] },
  // Raised in 1984–85 to 4.5 m under a curved head; a cut with no gatehouse.
  dung: { at: [35.23389, 31.77472], osm: 'way/1545285986', name: 'Dung Gate', wide: 8, surround: true, arch: [4, 4.5, false] },
  // 13.7 m high, machicolations over the entrance.
  lions: { at: [35.23694, 31.78083], osm: 'way/288395731', name: "Lions' Gate", wide: 12, out: 5, deep: 14, top: 13.7,
    arch: [3.4, 5.8, true], machicolation: true },
  // Opens from a wall tower; the present entrance was cut in its north face by 1875.
  herods: { at: [35.23375, 31.783], osm: 'hand/herods-gate', name: "Herod's Gate", wide: 10, out: 6, deep: 11, aboveWall: 2,
    arch: [3, 5, true], face: 'north' },
  // 1887–89: a cut through the wall with no tower.
  new: { at: [35.226278, 31.779306], osm: 'node/561085431', name: 'New Gate', wide: 8, surround: true, arch: [4, 6, true] },
  // On the Haram's east side: 24 × 17 m, projecting 2 m, two 3.90 m semicircular doorways (blocked in 1541), two low
  // roof domes. Its top is set over the model's flat platform, which stands higher than the real one. Placed at the OSM
  // footprint's centroid (the brief's table), since the Wikipedia point lies 154 m off, inside the platform.
  golden: { at: [35.237115, 31.778974], osm: 'way/291836693', name: 'Golden Gate', wide: 24, out: 2, deep: 17, aboveWall: 3,
    arches: [-3.6, 3.6], arch: [3.9, 7, false], domes: true, haram: true, blocked: true },
};

export const GATE_IDS = new Set(Object.values(GATES).map(g => g.osm)); // the OSM features these gates replace

// The wall: returns { chains, parts, merlons, openings }. Each chain is the samples [{ x, z, nx, nz, g, t, haram }]
// (n points outward, g is the foot, t the walkway); parts are [props, pieces, era?] for city.js's add() (era: the
// landmark's own, else ottoman); merlons are [x, y, z, rotY, foot]; openings are [props, geometry], dark arch panels.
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
  const parts = [], merlons = [], openings = [], gateClear = [], cuts = [];
  for (const [key, g] of Object.entries(GATES)) {
    const [gx, gz] = project(...g.at);
    let p = null, line = null;
    for (const c of chains) for (const q of c) if (!!q.haram === !!g.haram && (!p || Math.hypot(q.x - gx, q.z - gz) < Math.hypot(p.x - gx, p.z - gz))) { p = q; line = c; }
    if (!p) continue;
    // The wall's general direction over ±25 m, since a gate often sits on a jog OSM draws round it.
    const a = line.findLast(q => q.s <= p.s - 25) ?? line[0], b = line.find(q => q.s >= p.s + 25) ?? line.at(-1);
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    p = { ...p, nx: (b.z - a.z) / len, nz: -(b.x - a.x) / len };
    const built = gate(g, p, heightAt, merlons);
    const props = { osm: g.osm, name: g.name, kind: 'gate' };
    parts.push([props, built.stone]);
    if (built.infill.length) parts.push([{ osm: `hand/${key}-infill`, name: `${g.name} (blocked 1541)`, kind: 'gate' }, built.infill, 'ottoman']);
    openings.push([props, built.dark]);
    if (!g.surround) { gateClear.push({ x: p.x, z: p.z, r: g.wide / 2 + 0.6 }); cuts.push(built.inside); }
  }
  for (const s of chains) {
    // Larger reused ashlar low in the wall by the Citadel [est. within 120 m]: mason 2 at the foot, 1 at the top, so
    // the interpolated value crosses 1.5 halfway up and the shader shows the large courses on the lower half only.
    const lowMason = p => citadel && Math.hypot(p.x - citadel[0], p.z - citadel[1]) < 120 ? 2 : 1;
    // The wall stops at each gatehouse, whose block closes the gap, so nothing runs across a gate's face.
    const runs = [[]];
    for (const p of s) cuts.some(inside => inside(p)) ? runs.at(-1).length && runs.push([]) : runs.at(-1).push(p);
    const body = runs.filter(r => r.length > 1).map(r => [profile(r, lowMason), Math.min(...r.map(p => p.g)) - 3]);
    parts.push([{ osm: 'hand/walls', name: 'City walls', kind: 'wall' }, body]);
    // Towers: OSM traces many as outward jogs in the wall line, which become solid raised blocks; box towers fill
    // the stretches it leaves plain.
    const jogs = towerJogs(s), sites = towerSites(s, jogs), pieces = [...jogs.map(jogBlock), ...sites.map(p => tower(p, heightAt, merlons))];
    if (pieces.length) parts.push([{ osm: 'hand/towers', name: 'Wall towers', kind: 'wall' }, pieces]);
    // Along the parapet, raised over the jog towers and skipping the box towers, which carry their own.
    for (let d = MERLON.pitch / 2; d < s.at(-1).s; d += MERLON.pitch) {
      const i = Math.max(s.findIndex(q => q.s >= d), 1), a = s[i - 1], b = s[i], f = (d - a.s) / (b.s - a.s || 1);
      const x = a.x + (b.x - a.x) * f, z = a.z + (b.z - a.z) * f;
      if (sites.some(q => Math.hypot(q.x - x, q.z - z) < TOWER.wide / 2 + 0.6) || gateClear.some(q => Math.hypot(q.x - x, q.z - z) < q.r)) continue;
      const jog = jogs.find(j => d > j.from && d < j.to);
      const nx = a.nx + (b.nx - a.nx) * f, nz = a.nz + (b.nz - a.nz) * f, o = (HALF - PARAPET / 2) * (a.mitre + (b.mitre - a.mitre) * f);
      merlons.push([x + nx * o, jog ? jog.top : a.t + (b.t - a.t) * f + SILL, z + nz * o, Math.atan2(nx, nz), jog ? jog.foot : Math.min(a.g, b.g) - 3]);
    }
  }
  return { chains, parts, merlons, openings };
}

const clearOfGates = (p, r) => Object.values(GATES).every(({ at }) => { const [x, z] = project(...at); return Math.hypot(x - p.x, z - p.z) > r; });

// Towers OSM traces into the wall line: a run of its own vertices that steps 3–9 m outward and comes back within
// 5–22 m along the wall [est., by eye on the data]. Returns [{ a, b, from, to, top, foot }] (sample indices, metres along).
function towerJogs(pts) {
  const raw = pts.map((p, i) => i).filter(i => pts[i].raw && !pts[i].haram), out = [];
  for (let r = 0; r < raw.length - 2; r++) {
    for (let k = r + 2; k < Math.min(r + 10, raw.length); k++) {
      const A = pts[raw[r]], B = pts[raw[k]], L = Math.hypot(B.x - A.x, B.z - A.z);
      if (L < 5 || L > 22 || B.s - A.s < L + 5) continue;
      const nx = (B.z - A.z) / L, nz = -(B.x - A.x) / L; // outward, as in sample()
      const offs = raw.slice(r + 1, k).map(i => (pts[i].x - A.x) * nx + (pts[i].z - A.z) * nz);
      if (Math.min(...offs) < -1 || Math.max(...offs) < 3 || Math.max(...offs) > 9) continue;
      const run = pts.slice(raw[r], raw[k] + 1), mid = pts[Math.round((raw[r] + raw[k]) / 2)];
      if (clearOfGates(mid, 25)) out.push({ a: raw[r], b: raw[k], from: A.s, to: B.s, run, top: Math.max(...run.map(p => p.t)) + SILL + TOWER.above, foot: Math.min(...run.map(p => p.g)) - 3 });
      r = k - 1;
      break;
    }
  }
  return out;
}

// A jog tower: the wall's outer face round the jog, closed across its inner side, extruded solid to the tower top.
function jogBlock({ run, top, foot }) {
  const off = (p, o) => new THREE.Vector2(p.x + p.nx * o * p.mitre, -(p.z + p.nz * o * p.mitre)); // shape y is -z
  const shape = new THREE.Shape([...run.map(p => off(p, HALF + 0.05)), off(run.at(-1), -HALF - 0.05), off(run[0], -HALF - 0.05)]);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: top - foot, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, foot, 0);
  return fillMasonry(geo, foot);
}

// Box towers every TOWER.every metres where the jogs leave a gap, clear of the gates (30 m) and the chain's ends (10 m).
function towerSites(pts, jogs) {
  const centres = jogs.map(j => (j.from + j.to) / 2), end = pts.at(-1).s, out = [];
  let last = 0;
  for (const p of pts) {
    for (const c of centres) if (c <= p.s) last = Math.max(last, c);
    const next = centres.find(c => c > p.s) ?? Infinity;
    if (p.haram || p.s - last < TOWER.every || next - p.s < TOWER.every / 2) continue;
    if (p.s > 10 && p.s < end - 10 && clearOfGates(p, 30)) { out.push(p); last = p.s; }
  }
  return out;
}

function fillMasonry(geo, foot) {
  const n = geo.attributes.position.count;
  geo.setAttribute('mason', new THREE.Float32BufferAttribute(new Float32Array(n).fill(1), 1));
  geo.setAttribute('ground', new THREE.Float32BufferAttribute(new Float32Array(n).fill(foot), 1));
  return [geo, foot];
}

// A square tower straddling the wall at p, from below its outer foot to TOWER.above over the parapet, with merlons
// round its three outer sides. Returns [geo, base].
function tower(p, heightAt, merlons) {
  const f = frame(p), front = HALF + TOWER.out;
  const foot = Math.min(p.g, heightAt(...f.at(0, front))) - 3, top = p.t + SILL + TOWER.above;
  crown(f, merlons, 0, TOWER.wide, front, -HALF, top, foot);
  return fillMasonry(box(f, 0, TOWER.wide, -HALF, front, foot, top), foot);
}

// A frame at a wall sample: X along the wall, Z outward, y up (right-handed), with the sample at the origin.
function frame(p) {
  const X = new THREE.Vector3(p.nz, 0, -p.nx), Z = new THREE.Vector3(p.nx, 0, p.nz), Y = new THREE.Vector3(0, 1, 0);
  return {
    p, X, Z, rot: Math.atan2(p.nx, p.nz),
    at: (along, out) => [p.x + X.x * along + Z.x * out, p.z + X.z * along + Z.z * out],
    // Places geometry built in local (x along, y up, z out) at height 0, on world heights.
    place: (geo, along, out, y, x = X, z = Z) => geo.applyMatrix4(new THREE.Matrix4().makeBasis(x, Y, z)
      .setPosition(p.x + X.x * along + Z.x * out, y, p.z + X.z * along + Z.z * out)),
  };
}

// A box centred at `along`, `wide` along the wall, from out0 to out1, from y0 to y1, non-indexed to merge with the wall.
function box(f, along, wide, out0, out1, y0, y1) {
  return f.place(new THREE.BoxGeometry(wide, y1 - y0, out1 - out0).translate(0, (y1 - y0) / 2, (out0 + out1) / 2).toNonIndexed(), along, 0, y0);
}

// Merlons round a block's front and two sides, set 0.3 m in from its edges.
function crown(f, merlons, along, wide, front, back, top, foot) {
  const at = (a, o, rot) => { const [x, z] = f.at(a, o); merlons.push([x, top, z, f.rot + rot, foot]); };
  const n = Math.round(wide / MERLON.pitch), m = Math.round((front - back) / MERLON.pitch);
  for (let k = 0; k < n; k++) at(along + (k + 0.5) * wide / n - wide / 2, front - 0.3, 0);
  for (let k = 0; k < m; k++) for (const side of [-1, 1]) at(along + side * (wide / 2 - 0.3), back + (k + 0.5) * (front - back) / m, side * Math.PI / 2);
}

// An arch outline in local x (centred) and y (from 0): straight jambs, then a semicircle or an equilateral pointed arch.
function archShape([w, h, pointed]) {
  const r = pointed ? w : w / 2, rise = pointed ? w * Math.sqrt(3) / 2 : w / 2, spring = h - rise, pts = [];
  pts.push(new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0));
  for (let k = 0; k <= 8; k++) { // right side up to the apex, then the mirror
    const a = pointed ? (k / 8) * Math.PI / 3 : (k / 8) * Math.PI / 2;
    pts.push(pointed ? new THREE.Vector2(-w / 2 + r * Math.cos(a), spring + r * Math.sin(a)) : new THREE.Vector2(r * Math.cos(a), spring + r * Math.sin(a)));
  }
  for (let k = pointed ? 7 : 7; k >= 0; k--) {
    const a = pointed ? (k / 8) * Math.PI / 3 : (k / 8) * Math.PI / 2;
    pts.push(pointed ? new THREE.Vector2(w / 2 - r * Math.cos(a), spring + r * Math.sin(a)) : new THREE.Vector2(-r * Math.cos(a), spring + r * Math.sin(a)));
  }
  return new THREE.Shape(pts);
}

// One gate at the wall sample p. Returns { stone: [[geo, base]…], infill: [[geo, base]…], dark: geometry }.
function gate(g, p, heightAt, merlons) {
  const f = frame(p), stone = [], infill = [], dark = [];
  const front = HALF + (g.surround ? 1 : g.out), back = g.surround ? HALF - 0.1 : front - g.deep;
  const gy = g.haram ? heightAt(...f.at(0, front + 2)) : Math.min(p.g, heightAt(...f.at(0, front + 1)));
  const foot = gy - 3;
  const top = g.surround ? p.t + SILL : g.aboveWall !== undefined ? Math.max(p.t + SILL, p.g) + g.aboveWall : gy + g.top;
  const piece = geo => stone.push(fillMasonry(geo, foot));
  // The arch's face: the front, the recessed centre (Damascus), or the side whose normal points most to the north.
  let face = { along: 0, out: front, x: f.X, z: f.Z };
  if (g.recess) face.out = front - g.recess;
  if (g.face === 'north') {
    const side = f.X.z < 0 ? 1 : -1; // +X points north when its z is negative
    face = { along: side * (g.wide / 2), out: (front + back) / 2, x: f.Z.clone().multiplyScalar(-side), z: f.X.clone().multiplyScalar(side) };
  }
  if (g.towers) {
    for (const side of [-1, 1]) piece(box(f, side * (g.wide - g.towers) / 2, g.towers, back, front, foot, top));
    piece(box(f, 0, g.wide - 2 * g.towers, back, front - g.recess, foot, top));
  } else {
    piece(box(f, 0, g.wide, back, front, foot, top));
  }
  if (g.spikes) { // pointed finials along the crown's front edges [est. 0.9 m square, 1.5 m tall, 1.7 m apart]
    const spike = () => new THREE.ConeGeometry(0.64, 1.5, 4).rotateY(Math.PI / 4).translate(0, 0.75, 0).toNonIndexed();
    const row = (along, wide, out) => { for (let k = 0, n = Math.round(wide / MERLON.pitch); k < n; k++) piece(f.place(spike(), along + (k + 0.5) * wide / n - wide / 2, out - 0.5, top)); };
    for (const side of [-1, 1]) row(side * (g.wide - g.towers) / 2, g.towers, front);
    row(0, g.wide - 2 * g.towers, front - g.recess);
  } else if (!g.surround && !g.domes) {
    crown(f, merlons, 0, g.wide, front, back, top, foot);
  }
  if (g.machicolation) piece(f.place(new THREE.BoxGeometry(3.2, 1.6, 1).translate(0, 0.8, 0.5).toNonIndexed(), face.along, face.out, gy + g.arch[1] + 2.4));
  if (g.domes) for (const side of [-1, 1]) { // two low roof domes [est. 7 m across, 1.2 m rise]
    piece(f.place(new THREE.SphereGeometry(3.5, 16, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.2 / 3.5, 1).toNonIndexed(), side * 5.5, front - g.deep / 2, top));
  }
  for (const along of g.arches ?? [0]) {
    const at = face.x === f.X ? face.along + along : face.along, out = face.x === f.X ? face.out : face.out + along;
    const panel = f.place(new THREE.ShapeGeometry(archShape(g.arch)).toNonIndexed(), at, out + 0.05, gy, face.x, face.z);
    dark.push(panel);
    if (g.blocked) { // the 1541 blocking, flush stone filling each doorway
      const fill = new THREE.ExtrudeGeometry(archShape(g.arch), { depth: 0.3, bevelEnabled: false });
      infill.push(fillMasonry(f.place(fill, at, out, gy, face.x, face.z), foot)); // 0.3 m proud, clear of the panel's offset
    }
  }
  const geo = mergeAll(dark);
  geo.setAttribute('ground', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count).fill(foot), 1));
  // Whether a wall sample lies within the block, for cutting the wall there.
  const inside = q => {
    const rx = q.x - p.x, rz = q.z - p.z, along = rx * f.X.x + rz * f.X.z, out = rx * f.Z.x + rz * f.Z.z;
    return Math.abs(along) < g.wide / 2 - 0.3 && out > back - 1 && out < front + 1;
  };
  return { stone, infill, dark: geo, inside };
}

function mergeAll(geos) {
  const pos = geos.flatMap(g => [...g.attributes.position.array]), out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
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
    const q = line[i + 1], last = pts.at(-1);
    // The OSM vertices, where towerJogs looks for the traced towers; a repeat (where two ways meet) would give a
    // zero-length tangent and NaN normals.
    if (!last || Math.hypot(p.x - last.x, p.z - last.z) > 0.01) pts.push({ ...p, raw: true });
    if (!q) return;
    const n = Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / STEP);
    for (let k = 1; k < n; k++) pts.push({ x: p.x + (q.x - p.x) * k / n, z: p.z + (q.z - p.z) * k / n, haram: p.haram && q.haram });
  });
  // The circuit runs round the city: turned counter-clockwise in (x, z), outward is to the right of travel.
  if (pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + p.x * q.z - q.x * p.z; }, 0) < 0) pts.reverse();
  let s = 0;
  pts.forEach((p, i) => {
    const a = pts[Math.max(i - 1, 0)], b = pts[Math.min(i + 1, pts.length - 1)];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    // The normal of the averaged tangent, lengthened at a corner so the wall keeps its thickness (a mitre).
    p.nx = (b.z - a.z) / len; p.nz = -(b.x - a.x) / len;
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
  // Pushed in reverse, so the faces wind outward.
  const tri = (...vs) => { for (const v of vs.reverse()) { pos.push(v[0], v[1], v[2]); mas.push(v[3]); gnd.push(v[4]); } };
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

// The merlons as one InstancedMesh on the group's own stone and depth materials, so era tints, the stone textures
// and the rise reach them too. Appended after the stone mesh and survey lines, which story.js reads as children 0 and 1.
export function crenellate(group, merlons, bid) {
  const [stone] = group.children;
  // Desktop: a slight chamfer along the cap's long edges reads as the rounded tops [est.]; phones keep a plain box.
  const seg = matchMedia('(pointer: coarse)').matches ? 1 : 2;
  const geo = new THREE.BoxGeometry(MERLON.wide, MERLON.tall, PARAPET, 1, seg, 1).translate(0, MERLON.tall / 2, 0);
  const pos = geo.attributes.position;
  if (seg === 2) for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > MERLON.tall - 0.01) pos.setZ(i, pos.getZ(i) * 0.6);
    else if (y > 0.01) pos.setY(i, MERLON.tall - 0.12);
  }
  geo.computeVertexNormals();
  geo.deleteAttribute('uv');
  for (const [name, v] of [['bid', bid], ['crowd', 0], ['mason', 1]]) {
    geo.setAttribute(name, new THREE.Float32BufferAttribute(new Float32Array(pos.count).fill(v), 1));
  }
  const mesh = new THREE.InstancedMesh(geo, stone.material, merlons.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  const ground = new Float32Array(merlons.length);
  merlons.forEach(([x, y, z, ry, foot], i) => {
    mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, ry), one));
    ground[i] = foot - y; // local, so the rise squashes each merlon to the wall's foot - 10 and grime counts from the foot
  });
  geo.setAttribute('ground', new THREE.InstancedBufferAttribute(ground, 1));
  mesh.customDepthMaterial = stone.customDepthMaterial;
  mesh.receiveShadow = true; // no castShadow: ~2,900 small boxes, drawn twice more for the cascades, for shadows the parapet already casts
  mesh.name = 'merlons';
  group.add(mesh);
}

// The gates' dark openings, one mesh per group, appended after the stone mesh and survey lines.
export function darken(group, geos) {
  const material = new THREE.MeshStandardMaterial({ color: '#1e1813', roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
  material.onBeforeCompile = riseChunk(group.userData.rise);
  const mesh = new THREE.Mesh(mergeAll(geos).setAttribute('ground', new THREE.Float32BufferAttribute(geos.flatMap(g => [...g.attributes.ground.array]), 1)), material);
  mesh.receiveShadow = true;
  mesh.name = 'openings';
  group.add(mesh);
}
