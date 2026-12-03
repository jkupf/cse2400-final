// The Citadel's Ottoman minaret (1635–55, "Tower of David" since the 19th century), after docs/research/mamluk.md §6:
// cylindrical, in three storeys divided by moulded string courses, near the Citadel's south-west corner. Its height
// isn't published; the brief estimates 26–28 m over the court, so it tops out at 27 m [est.], rising out of the
// south-west tower that citadel.js builds (same anchor, so the same base). The balcony, its railing and the small
// domed top are [est.] from the 2019 Commons photo. Imports citadel.js for the shared frame, so it fails with it.
// Model frame: x east, z south (heading 0), from the Citadel's anchor, y = 0 at the court.
import * as THREE from 'three';
import { ANCHOR, SW_TOWER } from './citadel.js';

const PHONE = matchMedia('(pointer: coarse)').matches;

export function build(kit) {
  const { finish, merge } = kit, seg = PHONE ? 12 : 24, T = SW_TOWER, F = T.top - 0.5, TOP = 27;
  const cyl = (r0, r1, y0, y1) => finish(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg).translate(T.x, (y0 + y1) / 2, T.z));
  const stone = [
    cyl(2.2, 2.1, F, 23.2), // the shaft, three storeys
    ...[T.top + 2.2, T.top + 4.6].map(y => cyl(2.35, 2.35, y, y + 0.3)), // the string courses
    cyl(2.2, 2.9, 23.2, 23.6), cyl(2.9, 2.9, 23.6, 23.8), // the balcony, corbelled out
    cyl(1.55, 1.5, 23.8, 25.4), // the top storey
  ];
  const apex = 25.4 + 0.62 * 1.5;
  const top = [ // the small stone dome and its finial, to TOP (a plain material: stone() would pave its cap)
    kit.dome([[0, 1], [0.25, 0.95], [0.45, 0.75], [0.58, 0.4], [0.62, 0]], 1.5, { segments: seg }).translate(T.x, 25.4, T.z),
    finish(new THREE.CylinderGeometry(0.04, 0.06, TOP - apex, 4).translate(T.x, (apex + TOP) / 2, T.z)),
  ];
  const rail = [finish(new THREE.CylinderGeometry(2.75, 2.75, 0.9, seg, 1, true).translate(T.x, 24.25, T.z))];
  const mats = { stone: kit.stone('#c9b899'), top: kit.plain('#cdbd9f', 0, 0.85), rail: kit.plain('#2b2b2b', 0.5, 0.6) };
  const group = new THREE.Group();
  for (const [name, geos] of Object.entries({ stone, top, rail })) {
    const geo = merge(geos);
    geo.attributes.ground.array.fill(F); // it rises out of the tower: squashed, it sits inside it
    const m = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name !== 'stone';
    if (name === 'rail') m.material.side = THREE.DoubleSide;
    group.add(m);
  }
  return { group, era: 'ottoman', anchor: ANCHOR, heading: 0 };
}
