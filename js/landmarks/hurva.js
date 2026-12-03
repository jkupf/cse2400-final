// The Hurva Synagogue (Beit Yaakov) as dedicated in 1864, after docs/research/ottoman.md §3: 24 m to the top of the
// dome, about 16 m to its base, four massive corner piers with a big arch on each face between them, a drum of 12
// windows ringed by a veranda, and in 1864 only one corner tower finished, with an upper level and a small dome. It
// was destroyed in 1948; the standing building is the 2010 reconstruction of this design, so modern photos (brief §3)
// give the massing and the pre-1948 ones (Commons "Hurvah pre-1948.jpg", "Hurva Synagogue (before 1899).jpg") the
// 1864 state: the rose window on the face to the square, the finished tower at that face's north corner, the
// dome grey [est.; the brief has no colour for it].
// Figures from the brief's modelling note [est.]: the domed block about 20 × 20 m, the drum about 14 m across, the
// dome about 8 m tall. The OSM footprint (way/45081545) is 35.4 × 22.2 m, its long side east–west; the domed block
// stands at its east end, on Hurva Square, and the rest is a plain low block of 8 m [est.; nothing in the brief says
// what filled it]. Model frame: heading 1.8 (the footprint's skew), x east; y = 0 at the east door's threshold.
import * as THREE from 'three';

const PHONE = matchMedia('(pointer: coarse)').matches;
const ANCHOR = [35.231340295104225, 31.775330410726575]; // the footprint's box centre, scene (-384.2, 306.2)
const HL = 17.7, HW = 11.1, S = 10, CX = HL - S; // the footprint's half-sizes; the domed block's half-side, its centre
const WALL = 12, CROWN = 16, PIER = 3.6, P_TOP = 16.6; // walls, the face arches' crown, the corner piers [est.]
const DRUM_R = 7, DRUM1 = 16, DOME = 8, TOWER = 20.5; // the drum to the dome's base; the finished tower's upper level

export function build(kit) {
  const { finish, merge } = kit;
  const [ax, az] = kit.project(...ANCHOR), t = 1.8 * Math.PI / 180;
  const hat = (x, z) => kit.heightAt(ax + x * Math.cos(t) - z * Math.sin(t), az + x * Math.sin(t) + z * Math.cos(t));
  const base = hat(HL + 1.5, 0) + 0.1;
  let low = Infinity;
  for (let x = -HL; x <= HL; x += 3) for (let z = -HW; z <= HW; z += 3) low = Math.min(low, hat(x, z));
  const LOW = Math.min(low - base, 0) - 1; // one ground for every piece, so the rise is a uniform scale

  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const steps = PHONE ? 3 : 5, seg = PHONE ? 16 : 28;
  const win = (w, h) => finish(new THREE.ShapeGeometry(new THREE.Shape(kit.archPoints(w, h - w / 2, w / 2, steps))));
  // A panel on face k of the domed block (0 east, 1 north, 2 west, 3 south), u along the face, at height y.
  const face = (g, k, u, y, out = S + 0.03) => { const a = Math.PI / 2 - k * Math.PI / 2; return g.translate(u, y, 0).rotateY(a).translate(CX + Math.sin(a) * out, 0, Math.cos(a) * out); };

  const stone = [box(CX - S, CX + S, LOW, WALL, -S, S), box(-HL, CX - S + 0.1, LOW, 8, -S, S)], dome = [], dark = [], rail = [];
  // Each face between the piers: a segmental arch, its tympanum rising to CROWN, framed by a ring standing 0.3 m proud.
  const span = 2 * (S - PIER), rise = CROWN - WALL;
  // A segmental arc of span w and height h, left foot to right foot (kit.archPoints is round or pointed only).
  const segArc = (w, h, n = PHONE ? 6 : 12) => {
    const R = (h * h + w * w / 4) / (2 * h), a0 = Math.asin(w / 2 / R);
    return Array.from({ length: n + 1 }, (_, i) => { const a = -a0 + 2 * a0 * i / n; return new THREE.Vector2(R * Math.sin(a), h - R + R * Math.cos(a)); });
  };
  const arc = segArc(span, rise);
  const tymp = new THREE.Shape(arc);
  const ring = new THREE.Shape(segArc(span + 1.2, rise + 0.6).map(p => p.clone().setY(p.y - 0.6)));
  ring.holes.push(new THREE.Path([...arc].reverse()));
  for (let k = 0; k < 4; k++) {
    stone.push(face(finish(new THREE.ExtrudeGeometry(tymp, { depth: 0.8, bevelEnabled: false })).translate(0, 0, -0.8), k, 0, WALL, S));
    stone.push(face(finish(new THREE.ExtrudeGeometry(ring, { depth: 0.3, bevelEnabled: false })), k, 0, WALL, S));
    // Two rows of three round-arched windows under the arch [as in the reconstruction's photos; est. sizes].
    for (const u of [-3.6, 0, 3.6]) for (const [y, h] of [[1.5, 3.6], [6.5, 4.4]]) if (!(k === 0 && u === 0 && y < 2)) dark.push(face(win(1.6, h), k, u, y));
  }
  dark.push(face(win(1.8, 3.2), 0, 0, 0)); // the east door
  dark.push(face(finish(new THREE.CircleGeometry(1.5, PHONE ? 10 : 16)), 0, 0, 13.6, S + 0.33)); // the rose window, to the square
  // The four corner piers, rising past the walls, each capped; the north-east one carries the finished tower.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x0 = sx > 0 ? CX + S - PIER : CX - S, z0 = sz > 0 ? S - PIER : -S;
    stone.push(box(x0 - 0.2, x0 + PIER + 0.2, LOW, P_TOP, z0 - 0.2, z0 + PIER + 0.2), box(x0 - 0.4, x0 + PIER + 0.4, P_TOP, P_TOP + 0.4, z0 - 0.4, z0 + PIER + 0.4));
  }
  const tx = CX + S - PIER / 2, tz = -S + PIER / 2; // the finished tower, at the rose window's north corner
  stone.push(box(tx - 1.6, tx + 1.6, P_TOP + 0.4, TOWER, tz - 1.6, tz + 1.6));
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; dark.push(win(0.9, 2).rotateY(a).translate(tx + Math.sin(a) * 1.63, P_TOP + 1.2, tz + Math.cos(a) * 1.63)); }
  const half = (n, h) => Array.from({ length: n }, (_, i) => { const e = i / (n - 1) * Math.PI / 2; return [Math.sin(e) * h, Math.cos(e)]; });
  dome.push(kit.dome(half(PHONE ? 4 : 6, 1), 1.7, { segments: PHONE ? 10 : 16 }).translate(tx, TOWER, tz));
  // The roof at WALL, the drum of 12 windows to DRUM1 with the veranda round its foot, and the dome.
  stone.push(finish(new THREE.CylinderGeometry(DRUM_R, DRUM_R, DRUM1 - WALL, 12).translate(CX, (WALL + DRUM1) / 2, 0)));
  stone.push(finish(new THREE.CylinderGeometry(DRUM_R + 1.3, DRUM_R + 1.3, 0.35, seg).translate(CX, WALL + 0.6, 0)));
  rail.push(finish(new THREE.CylinderGeometry(DRUM_R + 1.25, DRUM_R + 1.25, 1, seg, 1, true).translate(CX, WALL + 1.3, 0)));
  const apo = DRUM_R * Math.cos(Math.PI / 12);
  for (let k = 0; k < 12; k++) { const a = (k + 0.5) * Math.PI / 6; dark.push(win(1, 2.4).rotateY(a).translate(CX + Math.sin(a) * (apo + 0.03), WALL + 1.2, Math.cos(a) * (apo + 0.03))); }
  dome.push(kit.dome(half(PHONE ? 6 : 10, DOME / DRUM_R), DRUM_R + 0.15, { segments: seg }).translate(CX, DRUM1 - 0.05, 0));
  dome.push(finish(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 4).translate(CX, DRUM1 + DOME + 0.7, 0))); // the finial rod [est.]

  const group = new THREE.Group();
  const mats = { stone: kit.stone('#ddd3bd'), dome: kit.lead('#9c9d99'), dark: kit.plain('#2a2620', 0, 1), rail: kit.plain('#2e2b28', 0.4, 0.7) };
  for (const [name, geos] of Object.entries({ stone, dome, dark, rail })) {
    const geo = merge(geos);
    geo.attributes.ground.array.fill(LOW);
    const m = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name === 'dark' || name === 'rail';
    if (name === 'rail') mats.rail.side = THREE.DoubleSide;
    group.add(m);
  }
  return { group, anchor: ANCHOR, heading: 1.8, base };
}
