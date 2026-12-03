// Herod's Temple and its courts, after docs/research/herodian.md §2, lost in 70 CE. This is a reconstruction, and one
// among several: the brief follows Leen Ritmeyer, who sets the Holy of Holies on the Rock (es-Sakhra); Asher Kaufman
// puts the Temple about 100 m north-west, and David Jacobson argues from the geometry of the whole platform. No
// position can be proved. Sizes follow the Mishnah's tractate Middot (in cubits of 0.525 m) and Josephus (War 5.5).
// Placement: the Holy of Holies' centre on the Dome of the Rock's centre (the model's origin), the axis along the model's
// +x. The brief has the axis due east; here it follows the Haram's 9° skew (azimuth 81°), like every Haram module.
// Along the axis (brief's table, metres from the Holy of Holies' centre): inner court west wall -20, the Temple's rear
// face -14.2, its front +38.3, the altar +49.9 to +66.7, the Nicanor Gate +78.2, the Court of Women to +149.1;
// the inner courts 135 cubits (70.9 m) across.
// Levels [est.]: the outer court 0; the chel terrace and Court of Women +3 (12 steps); the Courts of Israel and the
// Priests +7 (15 steps of half a cubit); the Temple, 100 cubits from the court, foundation (6 cubits) included.
// Model frame: the Haram's (geo.js), y = 0 the court.
import * as THREE from 'three';
import { HARAM_ANCHOR } from '../geo.js';
import { rand } from './kit.js';

const C = 0.525; // the cubit
const WOMEN = 3, ISRAEL = 7; // floor levels [est.]
const HALF = 135 * C / 2; // the inner courts' half width, 35.4 m
const WALL = 2.6, TOP = 20.5, WOMEN_TOP = 16; // court walls: 5 cubits thick [est.]; 40 cubits outside (Josephus)
const REAR = -14.2, BODY = 70 * C / 2, PORCH = 100 * C / 2, FRONT = 38.3, NECK = FRONT - 11 * C; // the T
const HIGH = 100 * C; // 52.5 m
const W0 = -20, W1 = 78.2, W2 = 149.1; // inner court west wall, Nicanor Gate, Court of Women east wall

export function build(kit) {
  const { finish, merge } = kit;
  const box = (w, h, d, x, y, z) => finish(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z));
  const stone = [], gold = [], dark = [], bronze = [];

  // Terraces: the chel, 10 cubits round the courts, in three steps; the inner courts raised to ISRAEL over it.
  const chel = 10 * C;
  for (let k = 0; k < 3; k++) {
    const o = chel + 1.5 * (2 - k);
    stone.push(box(W2 - W0 + 2 * WALL + 2 * o, WOMEN / 3 * (k + 1), 2 * (HALF + WALL + o), (W0 + W2) / 2, 0, 0));
  }
  stone.push(box(W1 - W0, ISRAEL - WOMEN, 2 * HALF, (W0 + W1) / 2, WOMEN, 0));

  // The court walls with their gatehouses. Openings are 10 × 20 cubits (Middot 2:3), the doors closed and plated in
  // gold (Josephus); gatehouses 8 × 12 m [est.], rising to 40 cubits over their court [est.].
  const wall = (x0, x1, z, top) => stone.push(box(x1 - x0, top, WALL, (x0 + x1) / 2, 0, z));
  const side = (z0, z1, x, top) => stone.push(box(WALL, top, z1 - z0, x, 0, (z0 + z1) / 2));
  for (const s of [-1, 1]) {
    wall(W0 - WALL / 2, W1, s * (HALF + WALL / 2), TOP);
    wall(W1, W2 + WALL / 2, s * (HALF + WALL / 2), WOMEN_TOP);
  }
  side(-HALF, HALF, W0 - WALL / 2, TOP);
  side(-HALF, HALF, W2 + WALL / 2, WOMEN_TOP);
  side(-HALF, HALF, W1, TOP); // the wall between the courts, through which the Nicanor Gate opens
  const gate = (x, z, face, floor, top, metal = gold) => { // face: the outward direction, [fx, fz]
    const [fx, fz] = face, along = fx === 0, w = 12, d = 8;
    stone.push(box(along ? w : d, top, along ? d : w, x + fx * (d / 2 - WALL), 0, z + fz * (d / 2 - WALL)));
    const ox = x + fx * (d - WALL + 0.03), oz = z + fz * (d - WALL + 0.03), dw = 10 * C, dh = 20 * C;
    metal.push(box(along ? dw : 0.1, dh, along ? 0.1 : dw, ox, floor, oz));
    stone.push(box(along ? dw + 1.2 : 0.3, 0.9, along ? 0.3 : dw + 1.2, ox + fx * 0.15, floor + dh, oz + fz * 0.15)); // the lintel
  };
  for (const s of [-1, 1]) {
    for (const x of [2, 28, 54]) gate(x, s * (HALF + WALL), [0, s], WOMEN, ISRAEL + 21); // inner court: 3 a side [est. spacing]
    gate((W1 + W2) / 2, s * (HALF + WALL), [0, s], WOMEN, WOMEN + 18); // Court of Women: 1 a side
  }
  gate(W2 + WALL, 0, [1, 0], WOMEN, WOMEN + 18); // the east gate of the Court of Women
  // The Nicanor Gate (taken to be Josephus's Corinthian-bronze gate): 50 cubits high, its doors 40 [est. width 10 m].
  stone.push(box(6, WOMEN + 50 * C, 22, W1 + 1.2, 0, 0));
  bronze.push(box(0.1, 40 * C, 10, W1 + 4.25, ISRAEL, 0));
  // 15 semicircular steps from the Court of Women up to it (Middot 2:5), half a cubit each [est. treads 0.5 m].
  for (let k = 0; k < 15; k++) {
    const r = 9.5 - 0.5 * k, h = WOMEN + (ISRAEL - WOMEN) * (k + 1) / 15;
    stone.push(finish(new THREE.CylinderGeometry(r, r, h, 14, 1, false, 0, Math.PI).translate(W1 + 4.2, h / 2, 0)));
  }
  // The Court of Women's four open-roofed corner chambers, 40 cubits square, walled to 10 m [est.].
  const room = 40 * C;
  for (const sx of [W1 + room, W2 - room]) for (const sz of [-1, 1]) {
    stone.push(box(WALL / 2, WOMEN + 7, room, sx, 0, sz * (HALF - room / 2)));
    stone.push(box(room, WOMEN + 7, WALL / 2, sx + (sx < (W1 + W2) / 2 ? -room / 2 : room / 2), 0, sz * (HALF - room)));
  }

  // The soreg: the low barrier round the sacred courts, 3 cubits (Josephus; Middot has 10 handbreadths), 6 m outside
  // the chel's foot [est.], open at the gates.
  const so = chel + 4.5 + 6, sx0 = W0 - WALL - so, sx1 = W2 + WALL + so, sz = HALF + WALL + so, sh = 3 * C;
  const gaps = [2, 28, 54, (W1 + W2) / 2];
  let x = sx0;
  for (const gx of [...gaps, sx1 + 6]) {
    const a = x, b = Math.min(gx - 6, sx1);
    if (b > a) for (const s of [-1, 1]) stone.push(box(b - a, sh, 0.45, (a + b) / 2, 0, s * sz));
    x = gx + 6;
  }
  stone.push(box(0.45, sh, 2 * sz, sx0, 0, 0));
  for (const s of [-1, 1]) stone.push(box(0.45, sh, sz - 6, sx1, 0, s * (sz + 6) / 2));

  // The altar (Middot 3:1): 32 cubits square stepping in to 30 and 28, 10 cubits high [Middot; Josephus has 15], four
  // horns, and the ramp on its south side, 32 × 16 cubits.
  const ax = 49.9 + 16 * C;
  stone.push(box(32 * C, C, 32 * C, ax, ISRAEL, 0), box(30 * C, 6 * C, 30 * C, ax, ISRAEL + C, 0), box(28 * C, 3 * C, 28 * C, ax, ISRAEL + 7 * C, 0));
  for (const hx of [-1, 1]) for (const hz of [-1, 1]) stone.push(box(C, C, C, ax + hx * 13.5 * C, ISRAEL + 10 * C, hz * 13.5 * C));
  const ramp = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(32 * C, 0), new THREE.Vector2(0, 9 * C)]);
  stone.push(finish(new THREE.ExtrudeGeometry(ramp, { depth: 16 * C, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(ax + 8 * C, ISRAEL, 14 * C)));

  // The sanctuary, a T in plan: the body 70 cubits wide from the rear face to the porch, the porch 100 cubits wide and
  // 11 deep, all 100 cubits high on a 6-cubit foundation (Middot 4:6–7), with two storeys under cornice bands and a
  // 3-cubit parapet crowned with gilded spikes against birds (the gold strip).
  const base = ISRAEL, F = 6 * C;
  stone.push(box(FRONT - REAR + 2, F, 2 * PORCH + 2, (REAR + FRONT) / 2, base, 0)); // the foundation, 1 m proud [est.]
  stone.push(box(NECK - REAR, HIGH, 2 * BODY, (REAR + NECK) / 2, base, 0));
  // The porch around its opening, 70 × 25 cubits (Josephus): piers, lintel block and the back wall with the doorway.
  const OW = 25 * C / 2, OH = 70 * C;
  for (const s of [-1, 1]) stone.push(box(FRONT - NECK, HIGH, PORCH - OW, (NECK + FRONT) / 2, base, s * (PORCH + OW) / 2));
  stone.push(box(FRONT - NECK, HIGH - F - OH, 2 * OW, (NECK + FRONT) / 2, base + F + OH, 0));
  for (const y of [base + 40 * C, base + 80 * C]) { // cornice bands [est. 1 m]
    stone.push(box(NECK - REAR + 0.8, 1, 2 * BODY + 0.8, (REAR + NECK) / 2, y, 0));
    for (const s of [-1, 1]) stone.push(box(FRONT - NECK + 0.8, 1, PORCH - BODY + 0.4, (NECK + FRONT) / 2 + 0.4, y, s * (PORCH + BODY) / 2));
  }
  // The front is plated in gold (War 5.5): the porch's face round the opening and its side returns [est. extent].
  for (const s of [-1, 1]) gold.push(box(0.12, HIGH - F, PORCH - OW, FRONT + 0.06, base + F, s * (PORCH + OW) / 2));
  gold.push(box(0.12, HIGH - F - OH, 2 * OW, FRONT + 0.06, base + F + OH, 0));
  gold.push(box(0.6, 0.6, 2 * PORCH + 1.2, FRONT + 0.4, base + F + OH, 0)); // a moulding over the opening [est.]
  gold.push(box(FRONT - REAR + 0.2, 0.6, 2 * BODY + 0.2, (REAR + FRONT) / 2, base + HIGH, 0)); // the spikes
  for (const s of [-1, 1]) gold.push(box(FRONT - NECK + 0.2, 0.6, PORCH - BODY, (NECK + FRONT) / 2, base + HIGH, s * (PORCH + BODY) / 2));
  // Inside the porch: the Hekhal's doorway, 20 × 10 cubits with gold doors and the Babylonian curtain, the golden vine
  // over it (Middot 3:8), and the porch's shadowed depth.
  dark.push(box(0.1, OH, 2 * OW, NECK + 0.05, base + F, 0));
  gold.push(box(0.12, 20 * C, 10 * C, NECK + 0.15, base + F, 0));
  gold.push(box(0.4, 1.2, 14 * C, NECK + 0.3, base + F + 20 * C + 0.5, 0));
  // Windows high on the body's flanks [est. 8 a side, 1.2 × 4 m].
  for (const s of [-1, 1]) for (let k = 0; k < 8; k++) dark.push(box(1.2, 4, 0.1, REAR + 4 + k * 5.6, base + 34, s * (BODY + 0.05)));
  // 12 steps of half a cubit up to the porch, 22 cubits wide [est.].
  for (let k = 0; k < 12; k++) stone.push(box(0.5, (k + 1) * C / 2, 22 * C, FRONT + 1 + 0.5 * (11 - k) + 0.25, base, 0));

  const curtain = kit.painted(paintCurtain, { w: 128, h: 256, roughness: 0.9 });
  const veil = new THREE.Mesh(finish(new THREE.PlaneGeometry(10 * C - 0.6, 20 * C - 0.6).rotateY(Math.PI / 2).translate(NECK + 0.3, base + F + 10 * C, 0)), curtain);
  veil.name = 'curtain';
  veil.userData.noShadow = true;

  const group = new THREE.Group();
  const mesh = (geos, material, name, shadow = true) => {
    const m = new THREE.Mesh(merge(geos), material);
    m.name = name;
    m.userData.noShadow = !shadow;
    group.add(m);
  };
  mesh(stone, kit.stone('#eee8da'), 'stone');
  mesh(gold, kit.gold(), 'gold');
  mesh(dark, kit.plain('#2b2620', 0, 1), 'dark', false);
  mesh(bronze, kit.lead('#b4864a'), 'bronze', false);
  group.add(veil);
  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop };
}

// The curtain (Middot, War 5.5): Babylonian weave in blue (#2b3a67) and scarlet (#9e2a2b), with bands of purple.
function paintCurtain(g, w, h) {
  const r = rand(5);
  g.fillStyle = '#2b3a67';
  g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) {
    g.fillStyle = r() < 0.5 ? '#9e2a2b' : '#5a2a55';
    g.fillRect(0, y + 6, w, 4 + r() * 3);
  }
  for (let x = 0; x < w; x += 3) { // folds
    g.fillStyle = `rgba(0,0,0,${(0.15 + 0.15 * Math.sin(x / 9)).toFixed(2)})`;
    g.fillRect(x, 0, 2, h);
  }
}
