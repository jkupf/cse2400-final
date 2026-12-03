// The upper platform's free-standing arcades (qanatir / mawazin) at the heads of its stairs, and the cypresses of the
// lower court, after docs/research/early-islamic.md §4. This module builds the arcades the brief dates before 1100 and
// the cypresses; arcades-mamluk.js builds the Mamluk ones with the same code, so each rises with its own era.
// Model frame: the Haram's own skew (heading 351), from the Dome of the Rock's centre: x along azimuth 81°, z along
// 171°, the brief's (u, v). y = 0 is the lower court; the upper platform's top is UP.
import * as THREE from 'three';
import { UPPER_PLATFORM } from '../geo.js';

const UP = UPPER_PLATFORM.height;
export const ANCHOR = [35.23529538474411, 31.778017676859054]; // the Dome of the Rock's centre, scene (-9.9, 9.1)

// Each arcade, from the OSM footprints (the brief's table): centre [u, v], the axis it runs along, its length, columns
// (arches = columns + 1), height, steps, and the side its stair goes down (+1 or -1 along the other axis).
// Height [est.] for the west arcade, which the brief does not give: 7 m like its neighbours.
export const ARCADES = {
  east: { c: [81.3, 1.7], along: 'v', L: 18.2, cols: 4, H: 6.5, steps: 25, out: 1 }, // Abbasid, 10th c.
  west: { c: [-37, 6.5], along: 'v', L: 14.9, cols: 3, H: 7, steps: 24, out: -1 }, // 951
  south: { c: [3.7, 63.75], along: 'u', L: 14, cols: 3, H: 6.5, steps: 20, out: 1 }, // Umayyad?
  southEast: { c: [47.35, 63.35], along: 'u', L: 13.1, cols: 2, H: 6.75, steps: 19, out: 1 }, // 1021
  north: { c: [5.95, -100.8], along: 'u', L: 12.7, cols: 2, H: 7.5, steps: 9, out: -1 }, // 1321
  northEast: { c: [49, -99.4], along: 'u', L: 10, cols: 2, H: 7, steps: 11, out: -1 }, // 1325
  northWest: { c: [-44.5, -93], along: 'v', L: 16.7, cols: 3, H: 7, steps: 23, out: -1 }, // 1376
  southWest: { c: [-54.1, 55], along: 'v', L: 9.8, cols: 2, H: 7, steps: 24, out: -1 }, // 1472
};

// Cypress positions [u, v] in the lower court, mostly north and east as in the brief's photos: seeded points inside
// the Haram, 7 m in from its walls, 5 m clear of every OSM building and clear of the upper platform's stairs. [est.]
const CYPRESSES = [[-36.8, -198.7], [12.8, -178], [174.6, 80.2], [127.2, -151.2], [56.4, -129.3], [-56.5, -197.5],
  [147, 82.7], [138.1, -162.6], [116.9, 101.9], [162.8, -205.3], [46.8, -168.9], [36.8, -204.3], [59.8, -119.9],
  [171.7, -11.1], [163.5, 99.2], [18, -158.9], [86.1, -129.5], [170.3, -199.6], [127.2, 6.2], [167.7, 141.9],
  [117.8, 143.9], [-19, -163.4], [-96.1, -172.2], [133, -94.9], [-45.5, -216.3], [99.8, -180.1], [129.9, -76.3],
  [147.6, -40.6], [-34.9, -156.8], [-66.1, -219.5], [169.3, 21.6], [135.2, 57.9], [168.9, 129.8], [137.8, 17],
  [142.6, -28.8], [186.4, -210.2], [168.7, -188.9], [121.4, 131], [141.1, 73.2], [162.1, -19.8]];

// Round arches on marble columns between two end pilasters, under a spandrel wall, and the stair down from the
// platform's edge (1.2 m past the arcade) to the court. [est.]: 1 m pilasters, 0.5 m abaci, 0.9 m of wall over the
// crowns, 0.33 m treads.
export function buildArcades(kit, names, { cypresses = false } = {}) {
  const { finish, merge, archWall } = kit;
  const stone = [], cols = [];
  for (const name of names) {
    const a = ARCADES[name], n = a.cols + 1, bay = (a.L - 2) / n, w = bay - 0.5, colH = a.H - 0.9 - w / 2;
    const pieces = [
      archWall(a.L, a.H - colH, 1, Array.from({ length: n }, (_, k) => ({ x: (k + 0.5 - n / 2) * bay, w, spring: 0 }))).translate(0, colH, 0),
      ...[-1, 1].map(s => finish(new THREE.BoxGeometry(1, colH, 1).translate(s * (a.L / 2 - 0.5), colH / 2, 0))),
    ];
    const rise = UP / a.steps;
    for (let k = 0; k < a.steps; k++) { // step k's top is (k + 1) rises down; each step stands on the court
      const top = UP - (k + 1) * rise, d = 1.7 + (k + 0.5) * 0.33;
      if (top > 0.01) pieces.push(finish(new THREE.BoxGeometry(a.L, top, 0.33).translate(0, top / 2 - UP, a.out * d)));
    }
    // Built along x with the stair towards +z or -z; turned a quarter for the arcades that run along v.
    const turn = a.along === 'v' ? Math.PI / 2 : 0, at = new THREE.Vector3();
    for (const p of pieces) stone.push(p.rotateY(turn).translate(a.c[0], UP, a.c[1]));
    for (let k = 1; k < n; k++) {
      at.set((k - n / 2) * bay, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn);
      cols.push([a.c[0] + at.x, UP, a.c[1] + at.z, colH]);
    }
  }
  const group = new THREE.Group();
  const walls = new THREE.Mesh(merge(stone), kit.stone('#e3d6c2'));
  walls.name = 'arcades';
  group.add(walls);
  // One column instance per height: scale y by its own height over the unit column's.
  const marble = kit.plain('#dcd8ce', 0, 0.4), unit = kit.column(4, 0.25);
  const mesh = kit.colonnade(unit, cols.map(([x, y, z]) => [x, y, z]), marble);
  const m = new THREE.Matrix4();
  cols.forEach(([x, y, z, h], i) => mesh.setMatrixAt(i, m.makeScale(1, h / 4, 1).setPosition(x, y, z)));
  mesh.name = 'columns';
  mesh.userData.noShadow = true;
  group.add(mesh);
  if (cypresses) {
    // Italian cypress, about 13 m tall and 2.6 m across at a third of its height [est.].
    const profile = [[0, 0.25], [1, 0.3], [1.3, 0.9], [3, 1.25], [5, 1.3], [7.5, 1.1], [10, 0.7], [12, 0.3], [13, 0]];
    const tree = finish(new THREE.LatheGeometry(profile.map(([h, r]) => new THREE.Vector2(r, h)), 7), { mason: 0 });
    const trees = kit.colonnade(tree, CYPRESSES.map(([u, v], i) => [u, 0, v, i]), kit.plain('#34432b', 0, 0.95));
    trees.name = 'cypresses';
    group.add(trees);
  }
  return group;
}

export function build(kit) {
  const group = buildArcades(kit, ['east', 'west', 'south', 'southEast'], { cypresses: true });
  return { group, anchor: ANCHOR, heading: 351, base: kit.platformTop };
}
