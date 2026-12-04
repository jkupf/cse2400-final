// The southern approach (docs/research/herodian.md §1): the monumental stair, 64 m wide and centred on the Double
// Gate (Ritmeyer, BAR 15:6), of 30 steps alternating short treads with landings (risers 0.21 m, treads 0.35 m and
// 0.9 m, within the brief's 18–25 cm and 0.3–0.9 m), up to a terrace before the gates, with a paved plaza at its foot.
// The Double Gate (12 m overall, two openings) and the Triple Gate (15 m overall, three openings of 4.03 m, 70 m east
// of it), with plain Herodian fronts: a lintel under a relieving arch, no pediment; Ritmeyer's barred windows either side
// of the Triple Gate. The Double Gate sits 100 m from the south-west corner.
// [est.]: opening heights (Double 7 m, Triple 6 m), the terrace (5 m deep) and plaza (15 m), the windows' size, and the
// Triple Gate's threshold on the ground there (the brief gives it no stair). Parts of the stair survive, so no `until`.
// Model frame: the Haram's (geo.js), y = 0 the court, below it negative.
import * as THREE from 'three';
import { HARAM_RING, HARAM_ANCHOR, haramModel, haramScene, along } from '../geo.js';

const STONE = '#e6dcc6', DARK = '#1e1a16';
const DOUBLE = -3.5, TRIPLE = 66.5, WIDE = 64, RISE = 0.21, TREADS = [0.35, 0.9], TERRACE = 5, PLAZA = 15;

export function build(kit) {
  const { finish, merge } = kit;
  const ring = HARAM_RING.map(p => haramModel(...p));
  const south = [ring[2], ring[1], ring[0], ring[64], ring[63]].map(([x, z]) => [z, x]); // along() reads x as z here
  const wallZ = x => along(south, x)[0];
  const ground = (x, z) => kit.heightAt(...haramScene(x, z)) - kit.platformTop;
  const stone = [], dark = [];
  // Built square to the wall at the Double Gate, then turned to its run (about 0.9°).
  const z0 = wallZ(DOUBLE), slope = (wallZ(DOUBLE + 30) - wallZ(DOUBLE - 30)) / 60, turn = Math.atan(slope);
  const run = 15 * (TREADS[0] + TREADS[1]), foot = z0 + TERRACE + run;
  const base = Math.max(...[-WIDE / 2, -WIDE / 4, 0, WIDE / 4, WIDE / 2].flatMap(dx => [foot, foot + PLAZA / 2].map(z => ground(DOUBLE + dx, z)))) + 0.2; // the plaza, clear of the ground
  const top = base + 30 * RISE, LOW = Math.min(...[-WIDE / 2 - 10, 0, WIDE / 2 + 10].flatMap(dx => [z0 + 1, foot + PLAZA].map(z => ground(DOUBLE + dx, z)))) - 2;
  const slab = (w, z1, z2, y) => finish(new THREE.BoxGeometry(w, y - LOW, z2 - z1).translate(0, (y + LOW) / 2, (z1 + z2) / 2));
  const stair = [slab(WIDE, 0, TERRACE, top)];
  let z = TERRACE, y = top;
  for (let k = 0; k < 30; k++) { // from the top down: each riser, then its tread
    const t = TREADS[k % 2];
    y -= RISE;
    stair.push(slab(WIDE, z, z + t, y));
    z += t;
  }
  stair.push(slab(WIDE + 20, z, z + PLAZA, base)); // the plaza, wider than the stair
  stone.push(merge(stair).rotateY(-turn).translate(DOUBLE, 0, z0));

  // A gate front on the wall: dark openings, a lintel over each and a relieving arch over that.
  const gate = (cx, openings, w, h, floor) => {
    const pitch = openings === 2 ? 6 : 5.3;
    for (let k = 0; k < openings; k++) {
      const x = cx + (k - (openings - 1) / 2) * pitch, z = wallZ(x) + 0.06;
      dark.push(finish(new THREE.PlaneGeometry(w, h).translate(x, floor + h / 2, z)));
      stone.push(finish(new THREE.BoxGeometry(w + 1.6, 1.2, 0.5).translate(x, floor + h + 0.6, z + 0.2)));
      stone.push(finish(new THREE.TorusGeometry(w / 2 + 0.5, 0.35, 4, 10, Math.PI).translate(x, floor + h + 1.2, z + 0.1)));
    }
  };
  gate(DOUBLE, 2, 5, 7, top);
  const tFloor = ground(TRIPLE, wallZ(TRIPLE) + 4) + 0.2;
  gate(TRIPLE, 3, 4.03, 6, tFloor);
  for (const dx of [-12, -9.5, 9.5, 12]) { // the barred windows [est.]
    const x = TRIPLE + dx;
    dark.push(finish(new THREE.PlaneGeometry(1.2, 1.8).translate(x, tFloor + 4, wallZ(x) + 0.06)));
  }
  stone.push(slab(24, 0, 6, tFloor).translate(TRIPLE, 0, wallZ(TRIPLE))); // a paved landing before it [est.]

  const group = new THREE.Group();
  const mesh = new THREE.Mesh(merge(stone), kit.stone(STONE));
  mesh.geometry.attributes.ground.array.fill(LOW);
  mesh.name = 'stair';
  mesh.userData.noShadow = true; // treads and the gate trims: flush or small
  const black = kit.plain(DARK, 0, 1);
  black.polygonOffset = true; // over the wall's skin, itself offset
  black.polygonOffsetFactor = black.polygonOffsetUnits = -8;
  const doors = new THREE.Mesh(merge(dark), black);
  doors.geometry.attributes.ground.array.fill(LOW);
  doors.name = 'openings';
  doors.userData.noShadow = true;
  group.add(mesh, doors);
  // The stair and plaza lie under later fill, crossed by Suleiman's wall (walls.js) along this face, from 1537: hidden
  // at the Ottoman stop, which leaves the gates [est. the cut-off; parts are excavated today].
  // Today the stairs lie excavated and partly restored, so only the Ottoman state buries them.
  function setEra(era) { mesh.visible = era !== 'ottoman'; }
  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop, setEra };
}
