// The enclosure above the court and its porticoes (docs/research/herodian.md §1, §3), lost in 70 CE but for two
// pilasters: the pilastered upper wall on the platform's edge, its corner towers, and the double porticoes on the west,
// north and east (Josephus, War 5.5: monolith columns of 25 cubits, 13 m, roofs of panelled cedar, each portico 30
// cubits, 15.75 m, deep), continued along the south wall east of the Royal Stoa (royal-stoa.js) [est.].
// Upper wall: pilasters 1.4 m wide every 3.8 m, projecting 0.2 m, over a plain socle, with a cornice band (the brief's
// recipe after Hebron; projection, socle and height [est.]). It stands 16 m over the court, 2 m thick [est.], so that the
// portico roofs (15.2 m) fit under it; the brief's pilaster zone is 10–12 m, and 12 m here [est.]. Corner towers 10 m
// square to 22 m [est.; BAR 15:6 gives about 15 m over the court at the south-west corner].
// Gates at court level: Robinson's (5 m, §4) and Wilson's (7 m [est.]) on the west.
// Column spacing 3.3 m and diameter 1.2 m [est.: no source gives them].
// Model frame: the Haram's (geo.js), y = 0 the court.
import * as THREE from 'three';
import { HARAM_RING, HARAM_ANCHOR, haramModel } from '../geo.js';

const PHONE = matchMedia('(pointer: coarse)').matches;
const STONE = '#e6dcc6', WHITE = '#e8e0cc', CEDAR = '#7a4a2a'; // §1 fresh meleke; §3 columns and ceilings
const HIGH = 16, THICK = 2, SOCLE = 2.5, CORNICE = 1, BAY = 3.8, PW = 1.4, PP = 0.2; // the upper wall
const DEEP = 15.75, COL = 12.8, R = 0.6, SPACE = 3.3, BEAM = 1.4, ROOF = 1; // porticoes
const GATES = [[226.9, 5, 8], [89.5, 7, 9]]; // on the west face: [v, width, height] (Robinson's; Wilson's [est.])
const STOA = 38.6; // the Royal Stoa's depth from the south wall's inner face (royal-stoa.js)

export function build(kit) {
  const { finish, merge } = kit;
  const ring = HARAM_RING.map(p => haramModel(...p)), n = ring.length;
  const face = [], back = [], stone = [];

  // The wall, segment by segment round the ring: the outer face (drafted ashlar on metre uv, 3 cm proud of the face
  // below, as the skin is), the top and the inner face (stone). Pieces in a gate keep only the wall over the opening.
  let s = 0;
  for (let i = 0; i < n; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % n], len = Math.hypot(bx - ax, bz - az);
    const dx = (bx - ax) / len, dz = (bz - az) / len, ox = dz, oz = -dx; // outward
    const steps = Math.max(1, Math.ceil(len / 4));
    for (let k = 0; k < steps; k++) {
      const t0 = k / steps, t1 = (k + 1) / steps, p0 = [ax + (bx - ax) * t0, az + (bz - az) * t0], p1 = [ax + (bx - ax) * t1, az + (bz - az) * t1];
      const mid = (p0[1] + p1[1]) / 2, west = p0[0] < -90 && Math.abs(dx) < 0.3;
      const gate = west && GATES.find(([v, w]) => Math.abs(mid - v) < w / 2);
      const foot = gate ? gate[2] : 0;
      const at = (p, o, y) => [p[0] + ox * o, y, p[1] + oz * o];
      quad(face, at(p0, 0.03, foot), at(p0, 0.03, HIGH), at(p1, 0.03, HIGH), at(p1, 0.03, foot), s + len * t0, s + len * t1);
      quad(back, at(p1, -THICK, foot), at(p1, -THICK, HIGH), at(p0, -THICK, HIGH), at(p0, -THICK, foot));
      quad(back, at(p0, 0.03, HIGH), at(p0, -THICK, HIGH), at(p1, -THICK, HIGH), at(p1, 0.03, HIGH));
      if (gate) quad(back, at(p0, 0.03, foot), at(p1, 0.03, foot), at(p1, -THICK, foot), at(p0, -THICK, foot)); // the soffit
    }
    // Pilasters every BAY metres of the whole run, with a capital block, and the cornice along the segment.
    const angle = Math.atan2(-dz, dx);
    for (let p = Math.ceil(s / BAY) * BAY; p < s + len - PW / 2; p += BAY) {
      const t = p - s;
      if (t < PW / 2) continue;
      const x = ax + dx * t + ox * PP / 2, z = az + dz * t + oz * PP / 2;
      if (ax < -90 && GATES.some(([v, w]) => Math.abs(z - v) < w / 2 + PW)) continue;
      stone.push(finish(new THREE.BoxGeometry(PW, HIGH - CORNICE - SOCLE - 0.4, PP + 0.03).translate(0, SOCLE + (HIGH - CORNICE - SOCLE - 0.4) / 2, 0).rotateY(angle).translate(x, 0, z)));
      stone.push(finish(new THREE.BoxGeometry(PW + 0.3, 0.4, PP + 0.2).translate(0, HIGH - CORNICE - 0.2, -0.1).rotateY(angle).translate(x, 0, z)));
    }
    if (len > 0.3) stone.push(finish(new THREE.BoxGeometry(len + 0.6, CORNICE, THICK + 0.6).translate(0, HIGH - CORNICE / 2, (THICK - 0.6) / 2).rotateY(angle).translate(ax + dx * len / 2, 0, az + dz * len / 2))); // over the top, 0.6 m proud
    s += len;
  }
  // Corner towers, 10 m square inside each corner [est.].
  const T = 10, TH = 22;
  for (const [cx, cz, sx, sz] of [[...ring[2], 1, -1], [...ring[30], 1, 1], [...ring[48], -1, 1], [...ring[61], -1, -1]]) {
    stone.push(finish(new THREE.BoxGeometry(T, TH, T).translate(cx + sx * T / 2, TH / 2, cz + sz * T / 2)));
    stone.push(finish(new THREE.BoxGeometry(T + 1, CORNICE, T + 1).translate(cx + sx * T / 2, TH - CORNICE / 2, cz + sz * T / 2)));
  }

  // The porticoes: each side a polyline on the wall's outer face (simplified from the ring; the west one starts at the
// Royal Stoa's north edge), offset inward. Columns in
  // two rows at half and full depth, trimmed clear of the corners; the roof, beams and cedar ceilings run the whole side.
  const W = [[-103.9, 205.9], [-106, 5.2], [-113.4, -238]], N = [[-113.4, -238], [204, -222.7]];
  const E = [[204, -222.7], [190.2, 6.7], [177.8, 244.8]], S = [[177.8, 244.8], [79.7, 243.6]];
  const sides = [[W, 0, THICK + DEEP], [N, THICK + DEEP, THICK + DEEP], [E, THICK + DEEP, THICK + DEEP], [S, THICK + DEEP, 0]];
  const cedar = [], rows = [];
  for (const [line, trim0, trim1] of sides) {
    const at = [];
    for (const d of [DEEP / 2, DEEP]) at.push(...sample(line, THICK + d, trim0 + 1.5, trim1 + 1.5));
    rows.push(at);
    for (let i = 0; i < line.length - 1; i++) {
      const [ax, az] = line[i], [bx, bz] = line[i + 1], len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len;
      const angle = Math.atan2(-dz, dx), lift = Math.abs(dx) > 0.7 ? 0.02 : 0; // north and south roofs a hair higher: no fighting at the corners
      const put = (g, d) => g.rotateY(angle).translate((ax + bx) / 2 - dz * d, 0, (az + bz) / 2 + dx * d);
      const depth = DEEP + 0.8;
      stone.push(finish(put(new THREE.BoxGeometry(len, ROOF, depth).translate(0, COL + BEAM + ROOF / 2 + lift, 0), THICK + depth / 2)));
      for (const d of [DEEP / 2, DEEP]) stone.push(finish(put(new THREE.BoxGeometry(len, BEAM, 1.3).translate(0, COL + BEAM / 2, 0), THICK + d)));
      cedar.push(finish(put(new THREE.PlaneGeometry(len, DEEP).rotateX(Math.PI / 2).translate(0, COL + BEAM - 0.01 + lift, 0), THICK + DEEP / 2)));
    }
  }

  const group = new THREE.Group();
  const add = (mesh, name, shadow = true) => { mesh.name = name; mesh.userData.noShadow = !shadow; group.add(mesh); return mesh; };
  add(new THREE.Mesh(build3(face, true), kit.drafted()), 'face', false); // over the platform's own shadow-casting edge
  add(new THREE.Mesh(merge([build3(back, false), ...stone]), kit.stone(STONE)), 'wall');
  add(new THREE.Mesh(merge(cedar), kit.plain(CEDAR, 0, 0.8)), 'ceilings', false);
  const column = kit.column(COL, R, { segments: PHONE ? 6 : 12 }), white = kit.stone(WHITE);
  rows.forEach((at, i) => add(kit.colonnade(column, at, white), `columns-${'wnes'[i]}`, false));

  function build3(quads, uv) { // quads → a finished geometry; uv in metres along and up for the drafted face
    const geo = new THREE.BufferGeometry(), pos = [], uvs = [];
    for (const q of quads) for (const v of q) { pos.push(v[0], v[1], v[2]); uvs.push(v[3] ?? 0, v[4] ?? 0); }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return finish(geo);
  }
  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop };
}

// Two triangles a b c, a c d (counter-clockwise seen from the side they face), with u along the wall from s0 to s1.
function quad(out, a, b, c, d, s0 = 0, s1 = 0) {
  const v = (p, u) => [...p, u, p[1]];
  out.push([v(a, s0), v(b, s0), v(c, s1)], [v(a, s0), v(c, s1), v(d, s1)]);
}

// Points every SPACE metres along a polyline offset `d` inward (to the right of its run, seen from above with +z
// south), from `from` metres after its start to `to` metres before its end: [x, 0, z] for kit.colonnade.
function sample(line, d, from, to) {
  const segs = [];
  let total = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], len = Math.hypot(bx - ax, bz - az);
    segs.push({ ax, az, dx: (bx - ax) / len, dz: (bz - az) / len, s: total, len });
    total += len;
  }
  const out = [];
  for (let p = from; p <= total - to; p += SPACE) {
    const g = segs.find(q => p <= q.s + q.len) ?? segs[segs.length - 1], t = p - g.s;
    out.push([g.ax + g.dx * t - g.dz * d, 0, g.az + g.dz * t + g.dx * d]);
  }
  return out;
}
