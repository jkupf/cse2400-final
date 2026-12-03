// The Royal Stoa along the south wall (docs/research/herodian.md §3), after Peleg-Barkat (BAR 45:4), as the brief
// recommends: 38 m deep, three free rows of columns 3.2 m apart (with a fourth row engaged in the south wall, after
// Josephus's four), columns 0.9 m across and 8.2 m tall under a 2 m entablature with a Doric triglyph frieze, a
// clerestory over the nave to 14.3 m, and a flat roof. The nave is 14.8 m between its rows (Josephus via the brief), so
// each aisle is 11.6 m [derived]. It runs 181.5 m from the west wall to an end wall at the start of the south portico
// (porticoes.js), within the brief's ~180 m of aisle. Destroyed in 70 CE.
// Clerestory windows, roof and end wall thicknesses [est.]; the apse is left out (only "possibly" in the brief).
// Model frame: the Haram's (geo.js), y = 0 the court.
import * as THREE from 'three';
import { HARAM_ANCHOR } from '../geo.js';

const PHONE = matchMedia('(pointer: coarse)').matches;
const STONE = '#e6dcc6', WHITE = '#e8e0cc', CEDAR = '#7a4a2a';
const O = [-101.5, 244.5], E = [80, 241.6]; // the south wall's inner face from the west wall's to the end wall [est. from the ring]
const ROWS = [11.6, 26.4, 38], SPACE = 3.2, COL = 8.2, R = 0.45, ENT = 1.8, ORDER = COL + ENT, NAVE = 14.3, ROOF = 1;

export function build(kit) {
  const { finish, merge } = kit;
  const L = Math.hypot(E[0] - O[0], E[1] - O[1]), dx = (E[0] - O[0]) / L, dz = (E[1] - O[1]) / L, angle = Math.atan2(-dz, dx);
  const box = (w, h, d, x, y, z) => finish(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
  const stone = [], cedar = [], at = [];

  // Columns: three rows, plus engaged half-piers on the south wall.
  const n = 54, first = (L - (n - 1) * SPACE) / 2; // 54 a row (Peleg-Barkat), centred in the hall
  for (let k = 0; k < n; k++) {
    const x = first + SPACE * k;
    for (const d of ROWS) at.push([x, -d]);
    stone.push(box(1.1, ORDER, 0.4, x, ORDER / 2, -0.2));
  }
  // Entablatures over each row and along the wall; the aisle roofs, the clerestory walls with their windows and the
  // nave roof; the ceilings in cedar, as in the other porticoes (War 5.5) [est. for this building].
  for (const d of ROWS) stone.push(box(L, ENT, 1.3, L / 2, COL + ENT / 2, -d));
  const aisles = [[0, ROWS[0]], [ROWS[1], ROWS[2]]];
  for (const [a, b] of aisles) {
    stone.push(box(L, ROOF, b - a + 1.2, L / 2, ORDER + ROOF / 2, -(a + b) / 2));
    cedar.push(finish(new THREE.PlaneGeometry(L, b - a).rotateX(Math.PI / 2).translate(L / 2, ORDER - 0.01, -(a + b) / 2)));
  }
  const windows = Array.from({ length: Math.floor(L / (2 * SPACE)) }, (_, k) => ({ x: -L / 2 + 2 * SPACE * (k + 0.75), w: 1.6, spring: 1.6, sill: 1.6 }));
  for (const d of ROWS.slice(0, 2)) stone.push(kit.archWall(L, NAVE - ORDER, 0.9, windows).translate(L / 2, ORDER, -d));
  stone.push(box(L, ROOF, ROWS[1] - ROWS[0] + 0.9, L / 2, NAVE + ROOF / 2, -(ROWS[0] + ROWS[1]) / 2));
  cedar.push(finish(new THREE.PlaneGeometry(L, ROWS[1] - ROWS[0]).rotateX(Math.PI / 2).translate(L / 2, NAVE - 0.01, -(ROWS[0] + ROWS[1]) / 2)));
  stone.push(box(2, ORDER + ROOF, ROWS[2] + 0.7, L + 1, (ORDER + ROOF) / 2, -ROWS[2] / 2)); // the east end wall
  stone.push(box(2, NAVE + ROOF - ORDER - ROOF, ROWS[1] - ROWS[0], L + 1, ORDER + ROOF + (NAVE - ORDER) / 2, -(ROWS[0] + ROWS[1]) / 2));

  // The Doric frieze on the court side: triglyphs over each column and between them, in the entablature's upper half.
  const frieze = kit.painted(paintFrieze, { w: 256, h: 64, color: STONE, roughness: 0.9 });
  frieze.map.repeat.set(L / SPACE * 2, 1);
  const band = finish(new THREE.PlaneGeometry(L, 0.9).rotateY(Math.PI).translate(L / 2, ORDER - 0.6, -ROWS[2] - 0.66)); // facing north

  const group = new THREE.Group();
  const add = (mesh, name, shadow = true) => { // built along local x from O, -z north into the court
    mesh.name = name;
    mesh.userData.noShadow = !shadow;
    mesh.rotation.y = angle;
    mesh.position.set(O[0], 0, O[1]);
    group.add(mesh);
  };
  add(new THREE.Mesh(merge(stone), kit.stone(STONE)), 'stoa');
  add(new THREE.Mesh(merge(cedar), kit.plain(CEDAR, 0, 0.8)), 'ceilings', false);
  add(new THREE.Mesh(band, frieze), 'frieze', false);
  const column = merge([
    kit.column(COL, R, { segments: PHONE ? 6 : 12 }),
    finish(new THREE.CylinderGeometry(R * 1.35, R * 0.95, 0.6, PHONE ? 6 : 12).translate(0, COL - 0.75, 0)), // the Corinthian bell [est.]
  ]);
  add(kit.colonnade(column, at.map(([x, z]) => [x, 0, z]), kit.stone(WHITE)), 'columns', false);
  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop };
}

// One triglyph and one metope per canvas: three vertical bars with two grooves and half-grooves at the edges, a plain
// metope beside it with a faint rosette; guttae under the triglyph [the order per Peleg-Barkat; the drawing est.].
function paintFrieze(g, w, h) {
  g.fillStyle = '#efe6d2';
  g.fillRect(0, 0, w, h);
  const t = w * 0.4;
  g.fillStyle = '#d6cab0';
  g.fillRect(0, 0, t, h * 0.86);
  g.fillStyle = '#8e8170';
  for (const x of [t * 0.25, t * 0.58]) g.fillRect(x, 0, t * 0.12, h * 0.86);
  g.fillRect(0, 0, t * 0.05, h * 0.86);
  g.fillRect(t * 0.95, 0, t * 0.05, h * 0.86);
  for (let k = 0; k < 6; k++) g.fillRect(t * (k + 0.5) / 6 - 2, h * 0.88, 4, h * 0.08);
  g.strokeStyle = 'rgba(110,99,82,0.45)';
  g.lineWidth = 2;
  const cx = t + (w - t) / 2, cy = h * 0.45;
  for (let k = 0; k < 6; k++) {
    g.beginPath();
    g.ellipse(cx, cy, h * 0.28, h * 0.1, Math.PI * k / 6, 0, Math.PI * 2);
    g.stroke();
  }
  g.fillStyle = 'rgba(110,99,82,0.35)';
  g.fillRect(0, 0, w, 2);
}
