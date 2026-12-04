// Al-Aqsa (al-Qibli) Mosque, after docs/research/early-islamic.md §3: the 11th-century outline, seven aisles with a
// gabled lead nave twice the others' width, a grey lead dome over the nave's south end, and the Ayyubid north porch of
// seven pointed arches (1217–18). Fitted to its OSM footprint (way/280309331): the hall is the footprint's 55.4 m
// main rectangle, north edge to the south wall, 80 m (Madain's 80 × 55; Wikipedia gives 83 × 56).
// Model frame: the Haram's skew (heading 351) from the Dome of the Rock's centre, x along azimuth 81°, z along 171°.
import * as THREE from 'three';
const ANCHOR = [35.23529538474411, 31.778017676859054]; // the Dome of the Rock's centre, scene (-9.9, 9.1): the Haram frame's origin

const W0 = -29.5, W1 = 25.9, N0 = 164.5, S = 244.5, PORCH = 5; // the hall's sides, its north edge, the south wall
const AISLE = (W1 - W0) / 8, MID = (W0 + W1) / 2; // seven aisles, the nave counting double
// [est.] heights: aisle walls 10 m, nave clerestory 14 m, its ridge 17 m (OSM gives 20 m overall); aisle ridges 1.2 m
// over their walls; the porch 9 m; the dome 11.5 m across over a 2.5 m drum (the brief: 11–12 m, unverified).
const WALL = 10, CLERE = 14, RIDGE = 17, PORCH_H = 9, DOME_R = 5.75, DOME_V = S - 9;

export function build(kit) {
  const { finish, merge, archWall } = kit;
  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  // A gable along z from z0 to z1, w wide, its eaves at y and its ridge h above.
  const gable = (x, w, y, h, z0, z1) => finish(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0),
    new THREE.Vector2(0, h)]), { depth: z1 - z0, bevelEnabled: false }).translate(x, y, z0));
  const hall = N0 + PORCH;
  const stone = [
    box(W0, W1, 0, WALL, hall, S), // the hall
    box(MID - AISLE, MID + AISLE, WALL, CLERE, hall, S), // the nave's clerestory
    // The annexes the footprint also covers, west and east of the hall's south end, as plain blocks 9 m tall [est.].
    box(-67.6, W0, 0, 9, 226.2, 246.3), box(W1, 52, 0, 9, 219.1, 244.2),
  ];
  const lead = [gable(MID, 2 * AISLE + 0.4, CLERE, RIDGE - CLERE, hall - 0.2, S)];
  for (const k of [0, 1, 2, 5, 6, 7]) lead.push(gable(W0 + (k + 0.5) * AISLE, AISLE + 0.1, WALL, 1.2, hall - 0.2, S)); // aisle k of 8 widths; 3 and 4 the nave
  // The dome over the nave's south end: a drum and a lathed, slightly pointed lead dome.
  lead.push(finish(new THREE.CylinderGeometry(DOME_R + 0.3, DOME_R + 0.3, 2.5, 24).translate(MID, CLERE + 1.25, DOME_V)));
  const profile = Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI / 2; return [Math.sin(a) * 1.05, Math.cos(a)]; });
  lead.push(kit.dome(profile, DOME_R, { segments: 24 }).translate(MID, CLERE + 2.5, DOME_V));
  // The north porch: seven pointed arches, one before each aisle's door, the nave's widest; flat-roofed, pale limestone.
  const porch = archWall(W1 - W0, PORCH_H, PORCH, Array.from({ length: 7 }, (_, k) => {
    const x = (k < 3 ? (k + 0.5) * AISLE : k === 3 ? 4 * AISLE : (k + 1.5) * AISLE) - (W1 - W0) / 2;
    const w = k === 3 ? 6.2 : 4;
    return { x, w, spring: k === 3 ? 4.6 : 4, rise: w * 0.65 };
  })).translate(MID, 0, N0 + PORCH / 2);

  // The Templars' annexes (docs/research/crusader.md §5: "long vaulted rooms" alongside the mosque, grain stores): one
  // barrel-vaulted range down each flank, north of the annex blocks; 7 m wide, walls 5 m, vault crown 8.5 m [est.].
  const vault = (x, z0, z1) => [box(x - 3.5, x + 3.5, 0, 5, z0, z1),
    finish(new THREE.CylinderGeometry(3.5, 3.5, z1 - z0, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(x, 5, (z0 + z1) / 2))];
  const templar = [...vault(W0 - 3.5, hall + 2, 226.2), ...vault(W1 + 3.5, hall + 2, 219.1)];

  const group = new THREE.Group();
  const mesh = {
    hall: new THREE.Mesh(merge(stone), kit.stone('#e3d6c2')),
    roofs: new THREE.Mesh(merge(lead), kit.lead('#8c8b8e')), // the brief's lit lead, Dome of the Chain sample
    porch: new THREE.Mesh(merge([porch]), kit.stone('#e8dccb')),
    templar: new THREE.Mesh(merge(templar), kit.stone('#d9ccb6')),
  };
  for (const [name, m] of Object.entries(mesh)) group.add(Object.assign(m, { name }));
  // Era states: the porch is al-Mu'azzam 'Isa's (1217–18), so it stands from the Mamluk chapter on. The Templars'
  // annexes show at the Crusader stop only, as the brief asks (Saladin cleared their additions in 1187), though it also
  // says some vaulted rooms stood until 1938–42.
  function setEra(era) {
    mesh.porch.visible = ['mamluk', 'ottoman', 'today'].includes(era);
    mesh.templar.visible = era === 'crusader';
  }
  setEra('early-islamic');
  return { group, anchor: ANCHOR, heading: 351, base: kit.platformTop, setEra };
}
