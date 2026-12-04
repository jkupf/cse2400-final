// The Madrasa al-Ashrafiyya (1480–82), after docs/research/mamluk.md §2: its 25 m facade projects in front of the
// western portico (the OSM footprint way/291836736: x -106 to -91, z 25.3 to 50.2 in this frame), two storeys with a
// triple-arched loggia looking onto the Dome of the Rock, and a portal after Bab al-Qattanin's at about 10–11 m (brief:
// unsourced) under a groin-vaulted porch, at the south end of the facade (photo J45v). The 1496 earthquake destroyed
// much of the upper floor: setEra shows both storeys up to the Mamluk stop (1482), and from the Ottoman stop the
// truncated upper storey, a jagged parapet, with the loggia standing. Children: stone, upper (the 1482 upper storey),
// ruin (what stands of it), ablaq, hood, dark.
// Model frame: the Haram's skew (heading 351) from the Dome of the Rock's centre, x along azimuth 81°, z along 171°;
// y = 0 is the court.
import * as THREE from 'three';
import { HARAM_ANCHOR } from '../geo.js';
import { rand as seeded } from './kit.js';
import { portal, courses, CREAM } from './bab-al-qattanin.js';

const X0 = -106, X1 = -91, Z0 = 25.3, Z1 = 50.2; // the block, from the footprint
const LOWER = 11, UPPER = 17, RUIN = [11.6, 13.8]; // [est.] from photo J45v: the lower storey to 11 m, the upper to 17 m
const PORTAL_Z = 44.5, LOGGIA_Z = 31; // [est.] from photo J45v

export function build(kit) {
  const { finish, merge, archWall } = kit, rand = seeded(482);
  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const G = -1; // one ground for every piece
  const parts = { stone: [], upper: [], ruin: [], ablaq: [], hood: [], dark: [] };

  // The portal: 7 m wide and 10.5 m tall, a 4.4 m recess, the semi-dome springing at 6.8 m on 2 m of muqarnas; set in
  // a porch 2.5 m proud of the facade, as the groin vault stands in front of it [est.].
  const P = portal(kit, {
    W: 7, H: 10.5, span: 4.4, ys: 6.8, rise: 3, mh: 2, deep: 3.1, ring: 0.6, back: (g, sx, sy, W) => {
      const h = g.canvas.height, c = W / 2, X = x => (c + x) * sx, Y = y => h - y * sy;
      courses(g, sx, sy, c - 2.2, c + 2.2, 0, 6.8, 0.36, [CREAM, '#cf9d8c']); // ablaq courses round the door (photo TM)
      g.fillStyle = '#2f5a3a'; g.fillRect(X(-0.8), Y(3.2), 1.6 * sx, 3.2 * sy); // the green door
      g.fillStyle = '#6e6a66'; g.fillRect(X(-1.3), Y(3.9), 2.6 * sx, 0.6 * sy); // its lintel
      g.fillStyle = '#2b2620'; g.fillRect(X(-0.45), Y(6.3), 0.9 * sx, 1 * sy); // the grilled window over it
      for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? CREAM : '#4a4e5e'; g.fillRect(X(-1.4 + k * 0.31), Y(5), 0.31 * sx, 0.5 * sy); } // the joggled panel
    },
  });
  const turn = geo => geo.rotateY(Math.PI / 2).translate(X1 + 2.5, 0, PORTAL_Z); // the portal faces east (+x)
  parts.stone.push(...P.stone.map(turn));
  parts.ablaq.push(...P.ablaq.map(turn));
  parts.hood.push(...P.hood.map(turn));
  parts.stone.push(box(X1 - 0.6, X1 + 2.5, LOWER - 0.6, LOWER, PORTAL_Z - 3.5, PORTAL_Z + 3.5)); // the porch's roof

  // The lower storey: a block, its east facade with two rows of windows, green-grilled below [est.], a cornice.
  parts.stone.push(box(X0, X1, G, LOWER, Z0, Z1), box(X1 - 0.1, X1 + 0.3, LOWER - 0.5, LOWER - 0.1, Z0, Z1));
  for (const z of [27.5, 31, 34.5, 38]) {
    parts.dark.push(box(X1, X1 + 0.05, 1.6, 3.6, z - 0.6, z + 0.6)); // ground-floor windows
    parts.dark.push(box(X1, X1 + 0.05, 6.4, 8.4, z - 0.5, z + 0.5)); // the upper row of the lower storey
  }

  // The upper storey (1482): a block set 1 m back, with the loggia's three pointed arches over the facade's north end;
  // and the ruin that stands today: the loggia, and broken walls 0.6–2.8 m high round the rest.
  const loggia = archWall(9, UPPER - LOWER, 0.8, [-3, 0, 3].map(x => ({ x, w: 2.4, spring: 2.6, rise: 1.4 }))).rotateY(Math.PI / 2).translate(X1 - 1, LOWER, LOGGIA_Z);
  parts.stone.push(loggia, box(X1 - 5, X1 - 1.4, LOWER, UPPER, LOGGIA_Z - 4.5, LOGGIA_Z + 4.5)); // its back, the courtyard side
  parts.dark.push(box(X1 - 1.5, X1 - 1.4, LOWER, LOWER + 4, LOGGIA_Z - 4.4, LOGGIA_Z + 4.4));
  const z2 = LOGGIA_Z + 4.5;
  parts.upper.push(box(X0, X1 - 1, LOWER, UPPER, z2, Z1), box(X0, X1 - 5, LOWER, UPPER, Z0, z2 - 9));
  for (let z = z2; z < Z1 - 0.1; z += 1.6) { // the ruin's broken parapet along the facade and over the courtyard
    const top = RUIN[0] + (RUIN[1] - RUIN[0]) * rand();
    parts.ruin.push(box(X1 - 2, X1 - 1, LOWER, top, z, Math.min(Z1, z + 1.6)));
    parts.ruin.push(box(X0, X0 + 1, LOWER, RUIN[0] + 0.8 * rand(), z, Math.min(Z1, z + 1.6)));
  }

  const stone = kit.stone('#cdbb9f');
  const mats = { stone, upper: stone, ruin: stone, ablaq: P.ablaqM, hood: P.hoodM, dark: kit.plain('#2b2620', 0, 1) };
  const group = new THREE.Group(), mesh = {};
  for (const [name, geos] of Object.entries(parts)) {
    const geo = merge(geos);
    geo.attributes.ground.array.fill(G);
    const m = mesh[name] = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name === 'dark' || name === 'hood';
    group.add(m);
  }
  mesh.ruin.visible = false;
  function setEra(era) {
    const ruined = era === 'ottoman' || era === 'today'; // the 1496 ruin still stands over the restored ground floor
    mesh.upper.visible = !ruined;
    mesh.ruin.visible = ruined;
  }
  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop, setEra };
}
