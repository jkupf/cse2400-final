// Constantine's Holy Sepulchre, 326–335 (docs/research/byzantine.md §1), burnt in 614, restored, razed in 1009: from
// the Cardo westward, the propylaea on its steps, the atrium, the Martyrium basilica (40 × 58 m after Corbo, five
// aisles, a 22 m nave, lead roofs, three doors east, its apse inside the west wall), the Triportico with the rock of
// Golgotha in its south-east corner, and the Anastasis rotunda (33.7 m across, a ~21 m dome over the tomb). Placed
// on today's holy places: the rotunda's centre 2 m east of the Edicule (OSM way/529720482; the tomb sat west of the
// centre, Corps 13204), Golgotha by today's Calvary (node/2710872421), the propylaea's steps on the Cardo. The
// rotunda's 18 inner supports and the basilica's colonnades and apse are inside closed walls and roofs, so not built.
// Model frame: heading 0, model x east and z south, y = 0 at the rotunda's floor; the axis is the Edicule's z.

import * as THREE from 'three';

const PHONE = matchMedia('(pointer: coarse)').matches;

const ANCHOR = [35.2295564, 31.7784646]; // the rotunda's centre, scene (-554, -40.3)
const HALF = 20; // the complex's half-width, the basilica's 40 m
// East edges of each part, model x; the steps end at the Cardo's roadway, scene x -429.2. Triportico depth [est.] from
// the rock's place; the atrium is what is left before the Cardo (the brief's 25–30 m is [est.] too; it doesn't fit
// with a 58 m basilica between the Edicule and the Cardo).
const ROT = 16.85, TRI = 40, BAS = 98, ATR = 113, PROP = 119, STEPS = 124.8;
const DRUM = 10.75, DRUM_TOP = 22, WALL = 11; // drum radius for the 21 m dome; drum top and outer wall [est.; the wall survives to 11 m]
const NAVE = 7.5, CLERE = 22, RIDGE = 3.5, AISLE_TOP = 13, BAS_WALL = 11; // half-nave; nave ceiling 22 m (Coüasnon); the rest [est.]
const POR = 3.5, POR_COL = 5, POR_BAY = 3.5; // court porticoes: depth, column height, spacing [est.]

export function build(kit) {
  const { finish, merge } = kit;
  const [ax, az] = kit.project(...ANCHOR);
  const hat = (x, z) => kit.heightAt(x + ax, z + az);
  const over = (x0, x1, f) => { // f of the terrain over a footprint (x0..x1 by the full width), sampled every 2 m
    const v = [];
    for (let x = x0; x <= x1; x += 2) for (let z = -HALF; z <= HALF; z += 2) v.push(hat(x, z));
    return f(...v);
  };
  // Each part's floor stands 0.3 m over the highest ground under it, so no terrain shows through; the base is the rotunda's.
  const base = over(-ROT - 6, ROT, Math.max) + 0.3;
  const floor = { rot: 0, tri: over(ROT, TRI, Math.max) + 0.3 - base, bas: over(TRI, BAS, Math.max) + 0.3 - base, atr: over(BAS, PROP, Math.max) + 0.3 - base };
  const foot = (x0, x1) => over(x0, x1, Math.min) - base - 1; // a podium's foot, under the lowest ground
  const footed = (geo, g) => { geo.attributes.ground.array.fill(g); return geo; };
  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  // A gabled prism, ridge along x from x0 to x1, width w across z centred on zc, eaves at y, ridge h higher.
  const gable = (x0, x1, zc, w, y, h) => finish(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0),
    new THREE.Vector2(0, h)]), { depth: x1 - x0, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x0, y, zc));
  // A lean-to, x0..x1, from height y0 at z0 to y1 at z1 (a closed 0.3 m slab).
  const shed = (x0, x1, z0, y0, z1, y1) => {
    const s = new THREE.Shape([new THREE.Vector2(z0, y0 - 0.3), new THREE.Vector2(z1, y1 - 0.3), new THREE.Vector2(z1, y1), new THREE.Vector2(z0, y0)]);
    return finish(new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(x1, 0, 0));
  };
  const stone = [], lead = [], dark = [], columns = [];

  // The Anastasis: a round wall 1.2 m thick, three apses (west semicircular, north and south in square projections),
  // a lean-to ambulatory roof up to the drum, the drum with its clerestory, and a hemispherical dome. Its east face
  // opens on the Triportico. Dome material: lead, as on the Martyrium; the Madaba Map's gold is a map convention [est.].
  const ring = new THREE.Shape().absarc(0, 0, ROT, 0, Math.PI * 2);
  ring.holes.push(new THREE.Path().absarc(0, 0, ROT - 1.2, 0, Math.PI * 2, true));
  const rotFoot = foot(-ROT, ROT);
  stone.push(footed(finish(new THREE.ExtrudeGeometry(ring, { depth: WALL - rotFoot, bevelEnabled: false, curveSegments: 9 }).rotateX(-Math.PI / 2).translate(0, rotFoot, 0)), rotFoot));
  stone.push(footed(finish(new THREE.CylinderGeometry(ROT - 1.1, ROT - 1.1, -rotFoot, 18).translate(0, rotFoot / 2, 0)), rotFoot)); // the floor's podium
  stone.push(footed(finish(new THREE.CylinderGeometry(5, 5, 9.5 - rotFoot, 12, 1, false, Math.PI, Math.PI).translate(-ROT + 0.5, (9.5 + rotFoot) / 2, 0)), rotFoot)); // west apse
  for (const s of [-1, 1]) stone.push(footed(box(-5, 5, rotFoot, 9.5, s > 0 ? ROT - 1 : -ROT - 4, s > 0 ? ROT + 4 : -ROT + 1), rotFoot)); // north and south
  lead.push(finish(new THREE.CylinderGeometry(DRUM, ROT + 0.6, 15 - WALL, 24, 1, true).translate(0, (WALL + 15) / 2, 0)));
  stone.push(finish(new THREE.CylinderGeometry(DRUM, DRUM, DRUM_TOP - 14, 24, 1, true).translate(0, (DRUM_TOP + 14) / 2, 0)));
  const profile = Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI / 2; return [Math.sin(a), Math.cos(a)]; });
  lead.push(kit.dome(profile, DRUM + 0.2, { segments: 24 }).translate(0, DRUM_TOP, 0));
  for (let k = 0; k < 12; k++) { // drum clerestory, 12 windows [est.]
    const a = (k + 0.5) / 12 * Math.PI * 2;
    dark.push(box(-0.7, 0.7, 16.5, 19.5, -0.15, 0.15).rotateY(Math.PI / 2 + a).translate(Math.cos(a) * DRUM, 0, -Math.sin(a) * DRUM));
  }
  dark.push(box(ROT - 0.2, ROT + 0.2, 0, 7, -2.5, 2.5)); // the entrance from the Triportico [est.]
  for (let k = 0; k < 18; k++) { // the outer wall's windows, 1.4 m wide (Corps 13204), skipping the east entrance
    const a = (k + 0.5) / 18 * Math.PI * 2;
    if (Math.cos(a) > 0.9) continue; // the east entrance
    dark.push(box(-0.7, 0.7, 5.5, 8.5, -0.15, 0.15).rotateY(Math.PI / 2 + a).translate(Math.cos(a) * ROT, 0, -Math.sin(a) * ROT));
  }

  // The Triportico: an open court paved in light stone, porticoes on the north, east and south, Golgotha's rock in the
  // south-east corner (about 5 m high, unsourced, with a cross on it).
  const tf = floor.tri, triFoot = foot(ROT, TRI);
  stone.push(footed(box(ROT - 1.2, TRI, triFoot, tf, -HALF, HALF), triFoot));
  porticoes(ROT, TRI - 0.5, tf, ['north', 'south', 'east']);
  const rock = [finish(new THREE.DodecahedronGeometry(1, 0).scale(2.6, 2.6, 2.2).translate(33, tf + 2, 10.5))];
  rock.push(box(32.85, 33.15, tf + 4, tf + 7, 10.35, 10.65), box(32.85, 33.15, tf + 6, tf + 6.3, 9.6, 11.4)); // the cross [est.]

  // The Martyrium: outer walls over the aisles, the clerestory, lead roofs, three east doors, clerestory and aisle windows.
  const bf = floor.bas, basFoot = foot(TRI, BAS);
  stone.push(footed(box(TRI, BAS, basFoot, bf + BAS_WALL, -HALF, HALF), basFoot));
  stone.push(box(TRI, BAS, bf + BAS_WALL - 0.5, bf + CLERE + 0.5, -NAVE - 1, NAVE + 1));
  lead.push(gable(TRI - 0.3, BAS + 0.3, 0, 2 * NAVE + 3, bf + CLERE + 0.5, RIDGE));
  for (const s of [-1, 1]) lead.push(shed(TRI - 0.3, BAS + 0.3, s * (NAVE + 1), bf + AISLE_TOP, s * (HALF + 0.4), bf + BAS_WALL + 0.2));
  const bays = 14; // after Coüasnon's 14 columns a row
  for (let k = 0; k < bays; k++) {
    const x = TRI + (k + 0.5) * (BAS - TRI) / bays;
    for (const s of [-1, 1]) {
      dark.push(box(x - 0.7, x + 0.7, bf + 16.5, bf + 20, s * (NAVE + 1) - 0.15, s * (NAVE + 1) + 0.15));
      dark.push(box(x - 0.7, x + 0.7, bf + 6, bf + 9, s * HALF - 0.15, s * HALF + 0.15));
    }
  }
  for (const [z, w, h] of [[0, 4, 7], [-9, 2.6, 5], [9, 2.6, 5]]) dark.push(box(BAS - 0.15, BAS + 0.15, bf, bf + h, z - w / 2, z + w / 2)); // "three gates, placed exactly east"

  // The atrium, a court with porticoes north and south (Eus. 3.39).
  const af = floor.atr, atrFoot = foot(BAS, PROP);
  stone.push(footed(box(BAS, PROP, atrFoot, af, -HALF, HALF), atrFoot));
  porticoes(BAS, ATR, af, ['north', 'south']);
  // The propylaea: a back wall with three doors, a colonnaded front and a pediment facing the Cardo (Madaba Map).
  stone.push(box(PROP - 6, PROP - 5, af, af + 8, -HALF, HALF), box(ATR - 0.5, PROP - 5, af, af + 8, -HALF, -HALF + 0.8), box(ATR - 0.5, PROP - 5, af, af + 8, HALF - 0.8, HALF));
  for (const [z, w] of [[0, 4], [-10, 3], [10, 3]]) dark.push(box(PROP - 5, PROP - 4.85, af, af + 5.5, z - w / 2, z + w / 2));
  stone.push(box(PROP - 6, PROP, af + 7, af + 8, -HALF, HALF)); // the architrave
  stone.push(gable(PROP - 6, PROP, 0, 2 * HALF, af + 8, 4.5)); // the pediment and its roof (up-facing stone takes the tile texture)
  for (let k = 0; k <= 10; k++) columns.push([PROP - 0.6, af, -HALF + 0.6 + k * (2 * HALF - 1.2) / 10]);
  // The steps down to the Cardo's roadway, about 2 m in six risers [est.; the brief has 4–8].
  const road = kit.heightAt(STEPS + ax, az) + 0.15 - base, n = 6;
  for (let k = 0; k < n; k++) stone.push(footed(box(PROP + k * (STEPS - PROP) / n, STEPS, atrFoot, af - (k + 1) * (af - road) / (n + 1), -HALF, HALF), atrFoot));

  function porticoes(x0, x1, y, sides) { // court porticoes: a row of columns and a flat lead roof against each side
    const roof = y + POR_COL;
    if (sides.includes('east')) {
      lead.push(box(x1 - POR, x1, roof, roof + 0.4, -HALF, HALF));
      for (let z = -HALF + POR + POR_BAY; z < HALF - POR - 1; z += POR_BAY) columns.push([x1 - POR, y, z]);
    }
    for (const s of [-1, 1]) if (sides.includes(s < 0 ? 'north' : 'south')) {
      const z = s * (HALF - POR);
      lead.push(box(x0, x1, roof, roof + 0.4, Math.min(z, s * HALF), Math.max(z, s * HALF)));
      stone.push(box(x0, x1, y, roof, s * HALF - 0.4, s * HALF + 0.4)); // the court's outer wall
      for (let x = x0 + POR_BAY; x < x1 - 1; x += POR_BAY) columns.push([x, y, z]);
    }
  }

  const group = new THREE.Group();
  // One ground for the whole module, its lowest foot, so the rise is a uniform vertical scale and no part separates
  // from the podium under it.
  const LOW = foot(-ROT - 5, STEPS);
  const mesh = (name, geos, material) => { const geo = merge(geos); geo.attributes.ground.array.fill(LOW); const m = new THREE.Mesh(geo, material); m.name = name; m.castShadow = m.receiveShadow = true; group.add(m); return m; };
  mesh('stone', stone, kit.stone('#e6dbc3'));
  mesh('lead', lead, kit.lead('#8c9196'));
  mesh('rock', rock, kit.stone('#c2b08e')).userData.noShadow = true;
  mesh('dark', dark, kit.plain('#2a241e', 0, 1)).userData.noShadow = true;
  const colonnade = kit.colonnade(kit.column(POR_COL, 0.3, { segments: PHONE ? 6 : 10 }), columns, kit.stone('#e9e6df'));
  columns.forEach(([, y], i) => { colonnade.geometry.attributes.ground.array[i] = LOW - y; }); // instance space
  colonnade.name = 'columns'; colonnade.userData.noShadow = true;
  group.add(colonnade);
  return { group, anchor: ANCHOR, heading: 0, base };
}
