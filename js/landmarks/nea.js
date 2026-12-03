// The Nea, the New Church of the Theotokos, dedicated 543 (docs/research/byzantine.md §2): the atrium on the Cardo, the
// narthex, and a broad basilica facing east, its tile roof on cedar beams (Procopius V.6), raised on a vaulted
// substructure where the ground falls ~30 m to the south-east. 146.5 × 57.8 m with atrium and narthex (Corps CMHL 2564):
// a forecourt with Procopius's two great columns, the atrium 28 × 52 m with three doors (8, 5, 5 m), the narthex 10.5 m,
// the body 108 m with its polygonal apse (chord 10, depth 7.5 m). The OSM fragment (way/292083145) is its east end.
// Until early-islamic: damaged or destroyed in the Persian conquest of 614 (the Capture of Jerusalem, via Taylor, BAR
// 34:1, 2008); "the church of St. Mary, which the earthquake ruined and sank into the earth", yet still served by 12
// clergy, in the Commemoratorium de casis Dei of c. 808 (ll. 50–52, ed. McCormick 2011, via Corps CMHL 2564); Bernard
// the Monk lodged in a hospice beside it in 870, and Eutychius saw its ruins in the 10th century (Wikipedia, "Nea
// Church", after Taylor). The earthquake is likely that of 746 [unsure in the sources]. So at the early-islamic stop
// (c. 691) it may still have stood, damaged; it sinks there as the plan sets.
// Model frame: heading 0 (x east, z south), y = 0 the church floor, level with the Cardo at the doors.

import * as THREE from 'three';

const PHONE = matchMedia('(pointer: coarse)').matches;

const ANCHOR = [35.2314056, 31.7737676]; // the narthex's west face on the axis, scene (-378, 478.9)
const W = -416.5 + 378, E = -277.5 + 378, HALF = 28.9; // the atrium's west face and the east wall's outer face; half the width
const NARTHEX = -10.5, FORE = -430 + 378; // the narthex's west face; the forecourt's west edge (the Cardo's shop wall)
const ATR_HALF = 26, POR = 5, POR_COL = 6, POR_BAY = 4; // atrium 52 m wide; its peristyle porticoes [est.]
const SIDE = 2.75, AISLE_H = 14, CLERE = 25, NAVE = 20; // wall thickness (north wall, Corps), heights and nave [est.]

export function build(kit) {
  const { finish, merge } = kit;
  const [ax, az] = kit.project(...ANCHOR);
  const hat = (x, z) => kit.heightAt(x + ax, z + az);
  // The floor stands on the highest ground under the atrium's west edge (766.1 m, by the Cardo) plus 0.1 m.
  let top = -Infinity;
  for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) top = Math.max(top, hat(FORE + (E - FORE) * i / 20, -HALF + 2 * HALF * j / 20));
  const base = top + 0.1;
  let low = Infinity;
  for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) low = Math.min(low, hat(FORE + (E - FORE) * i / 20, -HALF + 2 * HALF * j / 20));
  const foot = low - base - 1; // the substructure's foot, under the lowest ground
  const footed = geo => { geo.attributes.ground.array.fill(foot); return geo; };
  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const gable = (x0, x1, zc, w, y, h) => finish(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0),
    new THREE.Vector2(0, h)]), { depth: x1 - x0, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x0, y, zc));
  const shed = (x0, x1, z0, y0, z1, y1) => {
    const s = new THREE.Shape([new THREE.Vector2(z0, y0 - 0.3), new THREE.Vector2(z1, y1 - 0.3), new THREE.Vector2(z1, y1), new THREE.Vector2(z0, y0)]);
    return finish(new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(x1, 0, 0));
  };
  const stone = [], tiles = [], dark = [], columns = [];

  // The substructure under the whole church, its foot below the lowest ground; on the falling south and east faces,
  // the vaults' arched mouths (six on the south, two on the east [est.: the brief's six vaults under the south-east]).
  stone.push(footed(box(FORE, E, foot, 0, -HALF, HALF)));
  const vault = (w, h) => new THREE.ShapeGeometry(new THREE.Shape(kit.archPoints(w, h - w / 2)));
  for (let k = 0; k < 6; k++) {
    const x = E - 8 - k * 10, g = hat(x, HALF) - base; // the ground under this bay's mouth
    if (g < -6) dark.push(footed(finish(vault(6, Math.min(-g - 1, 12)).translate(x, g, HALF + 0.05))));
  }
  for (const z of [10, 20]) {
    const g = hat(E, z) - base;
    if (g < -6) dark.push(footed(finish(vault(6, Math.min(-g - 1, 12)).rotateY(Math.PI / 2).translate(E + 0.05, g, z))));
  }

  // The forecourt between the Cardo and the atrium, with the two great columns before the doors (Procopius V.6;
  // 12 m and 1.5 m across [est.]).
  for (const z of [-7, 7]) stone.push(finish(new THREE.CylinderGeometry(0.75, 0.8, 12, PHONE ? 8 : 14).translate(FORE + 7, 6, z)),
    box(FORE + 5.8, FORE + 8.2, 0, 0.8, z - 1.2, z + 1.2), box(FORE + 5.9, FORE + 8.1, 12, 12.7, z - 1.1, z + 1.1));

  // The atrium: its west wall pierced by the three doors from the Cardo (centre 8 m, sides 5 m; Corps), a paved court
  // (red limestone and marble, #a88a74 [est.]) and peristyle porticoes on all four sides.
  const AW = 8.5; // the atrium's outer walls [est.]
  stone.push(kit.archWall(2 * ATR_HALF, AW + 2.5, 1, [{ x: -11, w: 5, spring: 4.5 }, { x: 0, w: 8, spring: 5 }, { x: 11, w: 5, spring: 4.5 }])
    .rotateY(Math.PI / 2).translate(W + 0.5, 0, 0));
  for (const s of [-1, 1]) stone.push(box(W, NARTHEX, 0, AW, s * ATR_HALF - 0.5, s * ATR_HALF + 0.5));
  const court = box(W + POR, NARTHEX - POR, -0.4, 0.03, -ATR_HALF + POR, ATR_HALF - POR);
  const pave = kit.stone('#a88a74');
  for (const [x0, x1, z0, z1, along] of [[W + 1, NARTHEX, -ATR_HALF + 0.5, -ATR_HALF + POR, 'x'], [W + 1, NARTHEX, ATR_HALF - POR, ATR_HALF - 0.5, 'x'],
    [W + 1, W + POR, -ATR_HALF + POR, ATR_HALF - POR, 'z'], [NARTHEX - POR, NARTHEX, -ATR_HALF + POR, ATR_HALF - POR, 'z']]) {
    // A lean-to from the outer wall down to the colonnade.
    if (along === 'x') {
      const outer = z0 < 0 ? z0 : z1, inner = z0 < 0 ? z1 : z0;
      tiles.push(shed(x0, x1, outer, POR_COL + 2, inner, POR_COL + 0.6));
      const n = Math.round((x1 - x0 - POR) / POR_BAY);
      for (let k = 0; k <= n; k++) columns.push([x0 + POR - 1 + k * (x1 - x0 - 2 * POR + 2) / n, 0, inner]);
    } else {
      const outer = x0 < W + POR ? x0 : x1, inner = x0 < W + POR ? x1 : x0;
      const s = new THREE.Shape([new THREE.Vector2(outer, POR_COL + 2 - 0.3), new THREE.Vector2(inner, POR_COL + 0.6 - 0.3), new THREE.Vector2(inner, POR_COL + 0.6), new THREE.Vector2(outer, POR_COL + 2)]);
      tiles.push(finish(new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }).translate(0, 0, z0)));
      const n = Math.round((z1 - z0) / POR_BAY);
      for (let k = 1; k < n; k++) columns.push([inner, 0, z0 + k * (z1 - z0) / n]);
    }
  }
  const col = kit.column(POR_COL, 0.3, { segments: PHONE ? 6 : 10 });

  // The narthex: 10.5 m deep, the width of the atrium, a lean-to against the church's west front.
  stone.push(box(NARTHEX, 0, 0, 10, -ATR_HALF, ATR_HALF));
  tiles.push(shed(NARTHEX - 0.4, 0, -ATR_HALF - 0.4, 10, ATR_HALF + 0.4, 10).translate(0, 0.3, 0));
  for (const z of [-11, 0, 11]) dark.push(box(NARTHEX - 0.05, NARTHEX + 0.3, 0, z ? 4 : 5.5, z - (z ? 1.5 : 2.2), z + (z ? 1.5 : 2.2)));

  // The body: aisle walls 14 m with galleries behind their windows, a clerestory to 25 m, a gabled tile roof on the
  // nave and lean-to roofs on the aisles; the east wall 6.5 m thick (JVL) with the polygonal apse beyond it.
  const AISLE = (2 * HALF - 2 * SIDE - NAVE) / 2;
  for (const s of [-1, 1]) {
    stone.push(box(0, E, 0, AISLE_H, s * HALF - (s > 0 ? SIDE : 0), s * HALF + (s < 0 ? SIDE : 0)));
    stone.push(box(0, E, AISLE_H - 0.5, CLERE, s * NAVE / 2 - (s > 0 ? 0 : 1), s * NAVE / 2 + (s > 0 ? 1 : 0)));
    tiles.push(shed(-0.4, E + 0.4, s * (HALF + 0.6), AISLE_H, s * NAVE / 2, AISLE_H + 2.2));
    for (let k = 0; k < 15; k++) {
      const x = 4 + k * (E - 8) / 14;
      for (const y of [3, 8.5]) dark.push(box(x - 0.8, x + 0.8, y, y + 3, s * (HALF + 0.03) - 0.1, s * (HALF + 0.03) + 0.1)); // two storeys: aisle and gallery
      dark.push(box(x - 0.9, x + 0.9, AISLE_H + 4, AISLE_H + 8.5, s * (NAVE / 2 + 1.03) - 0.1, s * (NAVE / 2 + 1.03) + 0.1)); // clerestory
    }
  }
  stone.push(box(0, 1, AISLE_H, CLERE, -NAVE / 2, NAVE / 2)); // the west gable wall
  stone.push(box(E - 6.5, E, 0, AISLE_H, -HALF, HALF), box(E - 1, E, AISLE_H, CLERE, -NAVE / 2, NAVE / 2));
  tiles.push(gable(-0.4, E + 0.4, 0, NAVE + 2.4, CLERE, 5));
  // The apse: half a decagon, chord 10 m, 7.5 m deep, to 14 m, with a half-cone of tile [est.: the brief gives no height].
  const apse = new THREE.CylinderGeometry(5.6, 5.6, AISLE_H, 5, 1, false, 0, Math.PI).scale(7.5 / 5.6, 1, 1).translate(E, AISLE_H / 2, 0);
  stone.push(finish(apse));
  tiles.push(finish(new THREE.ConeGeometry(5.9, 3.5, 5, 1, false, 0, Math.PI).scale(7.8 / 5.9, 1, 1).translate(E, AISLE_H + 1.75, 0)));

  const group = new THREE.Group();
  // One ground for the whole module, its lowest foot, so the rise is a uniform vertical scale and no part separates
  // from the podium under it.
  const LOW = foot;
  const mesh = (name, geos, material) => { const geo = merge(geos); geo.attributes.ground.array.fill(LOW); const m = new THREE.Mesh(geo, material); m.name = name; m.castShadow = m.receiveShadow = true; group.add(m); return m; };
  mesh('stone', stone, kit.stone('#e6dccb'));
  mesh('court', [court], pave).userData.noShadow = true;
  mesh('tiles', tiles, kit.plain('#a44a2f', 0, 0.85));
  mesh('dark', dark, kit.plain('#2a241e', 0, 1)).userData.noShadow = true;
  const colonnade = kit.colonnade(col, columns, kit.stone('#d9a58f')); // the "flame-coloured" columns (Procopius) [est. hue]
  columns.forEach(([, y], i) => { colonnade.geometry.attributes.ground.array[i] = LOW - y; }); // instance space
  colonnade.name = 'columns'; colonnade.userData.noShadow = true;
  group.add(colonnade);
  return { group, anchor: ANCHOR, heading: 0, base };
}
