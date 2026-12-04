// The Dome of the Chain (Qubbat al-Silsila, 691–92), after docs/research/early-islamic.md §2: an open pavilion of 11
// outer and 6 inner columns, 14 m across, under a tiled fascia, a lead roof, a hexagonal tiled drum and a ribbed lead
// dome; the mihrab on the south. Heights from the brief's photo-derived elevation table [derived].
// Model frame: the Haram's skew (heading 351); centred on the pavilion; y = 0 the lower court, UP the platform top.
import * as THREE from 'three';
import { UPPER_PLATFORM } from '../geo.js';

const UP = UPPER_PLATFORM.height;
const R = 7, N = 11, HEX = 3.75; // outer ring radius, sides; the drum's circumradius (7.5 m across)
const COL = 4.1, EAVE = 5.7, ROOF = 7, DRUM = 8.3, APEX = 11.3, TIP = 12.5;

export function build(kit) {
  const { finish, merge, archWall } = kit;
  const side = 2 * R * Math.sin(Math.PI / N), apo = R * Math.cos(Math.PI / N);
  // A piece built facing +z, turned to face azimuth a (radians, model frame: 0 north, -z) at d from the centre. The
  // outer ring's sides face 2πk/11 from south (the mihrab's side), so a column stands at each corner.
  const face = k => Math.PI + 2 * Math.PI * k / N;
  const put = (geo, a, d) => geo.rotateY(Math.PI - a).translate(d * Math.sin(a), UP, -d * Math.cos(a));
  const fascia = [], beam = [], lead = [], marble = [], cols = [];
  for (let k = 0; k < N; k++) {
    const a = face(k), mihrab = k === 0;
    // The tiled fascia over each bay, its arch springing from the column tops; the bay over the mihrab closed.
    fascia.push(put(archWall(side + 0.15, EAVE - COL, 0.4, mihrab ? [] : [{ x: 0, w: side - 0.45, spring: 0, rise: 1.1 }]).translate(0, COL, 0), a, apo));
    const c = face(k) + Math.PI / N; // a corner
    cols.push([R * Math.sin(c), UP, -R * Math.cos(c)]);
  }
  for (let k = 0; k < 6; k++) { const c = Math.PI * k / 3; cols.push([3.3 * Math.sin(c), UP, -3.3 * Math.cos(c)]); } // inner hexagon [est. radius]
  // The painted beam over the columns (yellow), as one ring.
  beam.push(finish(new THREE.CylinderGeometry(R + 0.25, R + 0.25, 0.3, N, 1, true, Math.PI / N).translate(0, UP + COL + 0.15, 0)));
  // The lead roof over the ring, from the eave up to the drum's foot.
  lead.push(finish(new THREE.CylinderGeometry(HEX + 0.2, R + 0.45, ROOF - EAVE, N, 1, true, Math.PI / N).translate(0, UP + (EAVE + ROOF) / 2, 0)));
  // The hexagonal tiled drum (its 6 windows blocked), six archWall faces so the tile's metre uv holds.
  const hs = HEX, ha = HEX * Math.cos(Math.PI / 6);
  for (let k = 0; k < 6; k++) fascia.push(put(archWall(hs + 0.05, DRUM - ROOF + 0.3, 0.3).translate(0, ROOF - 0.3, 0), Math.PI * k / 3 + Math.PI / 6, ha));
  lead.push(finish(new THREE.CylinderGeometry(HEX + 0.25, HEX + 0.25, 0.25, 6).translate(0, UP + DRUM, 0)));
  // The ribbed dome: 24 gores, each bulging between its ribs, 5.7 m across, apex 3 m over the drum.
  const r = 2.85, rows = 10, gores = 24, pos = [];
  const pt = (i, t) => {
    const e = i / rows * Math.PI / 2, g = t / gores * 2 * Math.PI, bulge = 1 + 0.04 * Math.sin(Math.PI * (t % 1 || 0));
    return [Math.cos(e) * r * bulge * Math.sin(g), DRUM + 0.1 + Math.sin(e) * (APEX - DRUM - 0.1), -Math.cos(e) * r * bulge * Math.cos(g)];
  };
  for (let i = 0; i < rows; i++) for (let j = 0; j < gores; j++) for (const [a, b] of [[0, 0.5], [0.5, 1]]) {
    const q = [pt(i, j + a), pt(i, j + b), pt(i + 1, j + b), pt(i + 1, j + a)];
    pos.push(...q[0], ...q[2], ...q[1], ...q[0], ...q[3], ...q[2]);
  }
  const ribbed = new THREE.BufferGeometry();
  ribbed.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  ribbed.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  ribbed.computeVertexNormals();
  lead.push(finish(ribbed).translate(0, UP, 0));
  // The finial (bulbs and a crescent) to 12.5 m.
  const stem = [[0.18, 0], [0.3, 0.25], [0.12, 0.45], [0.22, 0.65], [0.08, 0.85], [0.05, 1], [0, 1.02]].map(([x, y]) => new THREE.Vector2(x, y));
  const tip = [finish(new THREE.LatheGeometry(stem, 8).translate(0, UP + APEX - 0.05, 0)),
    finish(new THREE.TorusGeometry(0.2, 0.05, 4, 12, 1.6 * Math.PI).rotateZ(0.7 * Math.PI).translate(0, UP + TIP - 0.25, 0))];
  // The mihrab: a white marble half-cylinder 3.4 m wide with a half-dome, its back to the south.
  marble.push(finish(new THREE.CylinderGeometry(1.7, 1.7, 3.2, 12, 1, false, -Math.PI / 2, Math.PI).translate(0, UP + 1.6, R - 0.6)),
    finish(new THREE.SphereGeometry(1.7, 12, 6, -Math.PI / 2, Math.PI, 0, Math.PI / 2).translate(0, UP + 3.2, R - 0.6)));

  const group = new THREE.Group();
  const tiles = kit.glaze(), plainFascia = kit.stone('#e3d6c2');
  const meshes = { fascia: [merge(fascia), tiles], beam: [merge(beam), kit.plain('#d9c14a', 0, 0.6)], lead: [merge(lead), kit.lead('#8c8b8e')],
    finial: [merge(tip), kit.gold()], mihrab: [merge(marble), kit.plain('#e6e2d8', 0, 0.4)] };
  const mesh = {};
  for (const [name, [geo, mat]] of Object.entries(meshes)) group.add(mesh[name] = Object.assign(new THREE.Mesh(geo, mat), { name }));
  mesh.beam.userData.noShadow = mesh.finial.userData.noShadow = true;
  const columns = kit.colonnade(kit.column(COL, 0.2), cols, kit.plain('#9fa69a', 0, 0.35)); // grey-green veined marble
  columns.name = 'columns';
  columns.userData.noShadow = true;
  group.add(columns);

  // Era states: Suleiman's tiles (1561) at Ottoman; before them the fascia and drum are plain stone [est.: the brief
  // gives the tiles' date, not the earlier finish].
  function setEra(era) { mesh.fascia.material = era === 'ottoman' || era === 'today' ? tiles : plainFascia; }
  setEra('early-islamic');
  return { group, anchor: [35.235736036882535, 31.77807919305229], heading: 351, base: kit.platformTop, setEra }; // scene (31.8, 2.3)
}
