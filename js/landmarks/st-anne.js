// The Church of St Anne, about 1131–38, after docs/research/crusader.md §2: a severe stone box 36.6 × 20.1 m
// [Boase p.94], nave and two aisles three bays long, the nave lit by a clerestory over the aisles' flat roofs, a
// crossing with a shallow saucer dome on a low square base and short drum ("a cupola on pendentives", Mauss's 19th-c.
// restoration [Boase p.93]), and an east end whose central apse shows outside as "an irregular three-sided
// projection" (the aisle apses are embedded in the end wall). No tower: only a squat block at the west corner [BW-SA].
// West facade [Boase p.94]: a central doorway, a straight cornice, a middle window, and above it the richest window
// (side colonnettes, a moulded arch). Small round-headed windows on both levels. Fitted to its OSM footprint
// (way/126864879, smallest box 37.8 × 21.4 m, long axis at azimuth 66°).
// Model frame: heading 336, so model x runs along the axis to the east end and -z to the north side; y = 0 at the
// west door's threshold. Heights [est.], scaled from Commons "Church of St Anne (Jerusalem) (05)": aisle walls 8.5 m,
// clerestory 13 m, the dome about 5 m over the nave roof with a rise of 0.3× its diameter. Pool of Bethesda not built.
import * as THREE from 'three';

const ANCHOR = [35.23643655118997, 31.781380711806296]; // the OSM footprint's box centre, scene (98.1, -362.6)
const L0 = -18.3, L1 = 14.7, APSE = 3.6, HW = 20.1 / 2, NAVE = 4.25; // body west → east, the apse's depth [est.], half-widths
const AISLE_H = 8.5, NAVE_H = 13, CROSS0 = 5.7, CROSS_H = 14.5, DRUM_R = 4, DRUM_H = 1.6, DOME_R = 4.2;
const BAYS = [-14.3, -6.3, 1.7]; // three nave bays of 8 m [est.]; the crossing bay 5.7–14.7

export function build(kit) {
  const { finish, merge } = kit;
  const [ax, az] = kit.project(...ANCHOR), t = -24 * Math.PI / 180; // model → scene: x along azimuth 66°
  const hat = (x, z) => kit.heightAt(ax + x * Math.cos(t) - z * Math.sin(t), az + x * Math.sin(t) + z * Math.cos(t));
  const base = hat(L0 - 1, 0) + 0.1;
  let low = Infinity;
  for (let x = L0; x <= L1 + APSE; x += 3) for (let z = -HW; z <= HW; z += 3) low = Math.min(low, hat(x, z));
  const LOW = low - base - 1; // one ground for every piece, so the rise is a uniform scale

  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const win = (w, h, rise = w / 2) => finish(new THREE.ShapeGeometry(new THREE.Shape(kit.archPoints(w, h - rise, rise, 4))));
  const stone = [], dark = [], dome = [];
  stone.push(box(L0, L1, LOW, AISLE_H, -HW, HW)); // aisles under their flat roofs
  stone.push(box(L0, CROSS0, AISLE_H - 0.1, NAVE_H, -NAVE, NAVE)); // the nave's clerestory
  stone.push(box(CROSS0, L1, AISLE_H - 0.1, CROSS_H, -NAVE - 0.3, NAVE + 0.3)); // the crossing's square base
  stone.push(box(L0 - 0.4, L1, AISLE_H - 0.3, AISLE_H, -HW - 0.4, HW + 0.4)); // eaves cornice
  // The apse: three sides of an octagon on the nave's width [est.].
  const apse = new THREE.Shape([[0, -NAVE], [APSE * 0.6, -NAVE * 0.55], [APSE, -NAVE * 0.2], [APSE, NAVE * 0.2], [APSE * 0.6, NAVE * 0.55], [0, NAVE]]
    .map(([x, z]) => new THREE.Vector2(x, -z)));
  stone.push(finish(new THREE.ExtrudeGeometry(apse, { depth: 10 - LOW, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(L1 - 0.1, LOW, 0)));
  for (const x of [L0 + 0.7, CROSS0, L1 - 0.7]) for (const s of [-1, 1]) stone.push(box(x - 0.7, x + 0.7, LOW, AISLE_H - 0.3, s * HW - 0.4, s * HW + 0.4)); // shallow buttresses
  stone.push(box(L0 - 0.6, L0 + 4, LOW, AISLE_H + 2.5, HW - 4.6, HW + 0.2)); // the squat block at the south-west corner (BW-SA's later belfry)
  // The saucer dome over the crossing, bare stone.
  dome.push(finish(new THREE.CylinderGeometry(DRUM_R, DRUM_R, DRUM_H, 20).translate((CROSS0 + L1) / 2, CROSS_H + DRUM_H / 2, 0)));
  dome.push(kit.dome(Array.from({ length: 7 }, (_, i) => { const a = i / 6 * Math.PI / 2; return [Math.sin(a) * 0.6, Math.cos(a)]; }), DOME_R, { segments: 24 })
    .translate((CROSS0 + L1) / 2, CROSS_H + DRUM_H, 0));
  // Windows as dark round-headed panels just proud of the wall [est. 1 × 2 m]: one per bay a side on both levels.
  for (const s of [-1, 1]) for (const x of BAYS) {
    dark.push(win(1, 2).rotateY(s > 0 ? 0 : Math.PI).translate(x, 4.5, s * (HW + 0.03)));
    dark.push(win(1, 2).rotateY(s > 0 ? 0 : Math.PI).translate(x, 10, s * (NAVE + 0.03)));
  }
  for (const s of [-1, 1]) dark.push(win(1, 1.8).rotateY(s > 0 ? 0 : Math.PI).translate((CROSS0 + L1) / 2, 10.5, s * (NAVE + 0.33)));
  dark.push(win(0.9, 1.8).rotateY(Math.PI / 2).translate(L1 + APSE + 0.03, 5, 0)); // the apse window
  // The west facade: the door under a pointed arch, the cornice, the middle window, the upper window in its moulding.
  const west = (g, out) => g.rotateY(-Math.PI / 2).translate(L0 - out, 0, 0); // a panel `out` metres proud of the west wall
  stone.push(west(finish(new THREE.ShapeGeometry(new THREE.Shape(kit.archPoints(3.6, 3.4, 2.2, 6)))), 0.03));
  dark.push(west(win(2.4, 4.6, 1.6), 0.06));
  stone.push(box(L0 - 0.5, L0, 6.6, 7.0, -NAVE - 0.5, NAVE + 0.5)); // the straight cornice
  dark.push(west(win(1, 1.6).translate(0, 7.3, 0), 0.03));
  stone.push(west(win(2.6, 3.4).translate(0, 9.1, 0), 0.03), box(L0 - 0.35, L0, 9.1, 11.3, -1.25, -1.05), box(L0 - 0.35, L0, 9.1, 11.3, 1.05, 1.25)); // moulding, colonnettes
  dark.push(west(win(1.6, 2.6).translate(0, 9.3, 0), 0.06));
  const group = new THREE.Group();
  const mats = { stone: kit.stone('#b6b3ab'), dark: kit.plain('#2a2620', 0, 1), dome: kit.plain('#a5a6a5', 0, 0.9) }; // the brief's samples
  for (const [name, geos] of Object.entries({ stone, dark, dome })) {
    const geo = merge(geos);
    geo.attributes.ground.array.fill(LOW);
    const m = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name === 'dark';
    group.add(m);
  }
  return { group, anchor: ANCHOR, heading: 336, base };
}
