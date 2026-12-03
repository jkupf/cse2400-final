// Robinson's Arch and its stair (docs/research/herodian.md §4), lost in 70 CE: the arch, 13 m span (Geva) and 15.2 m
// wide, its south edge 12 m north of the south-west corner, from the springer (herodian-walls.js, which stays) to a
// pier 3.6 m thick with four small shops in its base; and the L-shaped stair that turned south at the top and came down
// over six vaults about 5 m across, each lower than the last.
// Heights: the roadway over the arch is the court (y = 0), as is the Royal Stoa's gate it led to. The scene's ground
// here is about 30 m under the court, not the 17.5 m the brief gives for the street, so the pier is taller than the
// real one and the stair is steeper (about 38° over 39 m, against the brief's ~35 m) [est.].
// Model frame: the Haram's (geo.js), y = 0 the court.
import * as THREE from 'three';
import { HARAM_RING, HARAM_ANCHOR, haramModel, haramScene, along } from '../geo.js';

const STONE = '#e6dcc6'; // fresh meleke (§1)
const SPAN = 13, WIDE = 15.2, PIER = 3.6, R = SPAN / 2, SPRING = -8.8; // SPRING matches the springer
const BAY = 6.5, BAYS = 6, VAULT = 2.5, STAIR = 5; // [est.] bay and stair width; vault radius from "about 5 m"

export function build(kit) {
  const { finish, merge } = kit;
  const ring = HARAM_RING.map(p => haramModel(...p)), west = ring.slice(2, 30);
  const ground = (x, z) => kit.heightAt(...haramScene(x, z)) - kit.platformTop;
  const south = ring[2][1] - 12, north = south - WIDE, mid = (south + north) / 2;
  const [wx] = along(west, mid), px = wx - SPAN; // the wall's face and the pier's east face
  const foot = Math.min(ground(px - PIER / 2, mid), ground(wx - 3, mid));

  // The arch and pier as one profile in (x, y), extruded north–south, 5 cm inside the springer's faces.
  const arch = new THREE.Shape();
  arch.moveTo(px - PIER, foot).lineTo(px - PIER, 0).lineTo(wx, 0).lineTo(wx, SPRING);
  for (let k = 0; k <= 16; k++) arch.lineTo(wx - R + R * Math.cos(Math.PI * k / 16), SPRING + R * Math.sin(Math.PI * k / 16));
  arch.lineTo(px, foot);
  const pieces = [
    finish(new THREE.ExtrudeGeometry(arch, { depth: WIDE - 0.1, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, north + 0.05)),
    ...[north, south].map(z => finish(new THREE.BoxGeometry(SPAN + PIER, 1.1, 0.5).translate(wx - (SPAN + PIER) / 2, 0.55, z + Math.sign(mid - z) * 0.3))), // parapets [est.]
  ];

  // The stair: from the arch's south edge down to the south over BAYS vaults, on the pier's line, STAIR wide.
  const top = south, end = south + BAY * BAYS, low = ground(px - STAIR / 2, end), drop = -low;
  const yAt = v => -drop * (v - top) / (end - top); // the stair's pitch line
  const steps = Math.round(drop / 0.25), run = (end - top) / steps, rise = drop / steps;
  const flight = new THREE.Shape(); // in (v, y): the treads on top, the soffit 0.8 m under the pitch line
  flight.moveTo(top, 0);
  for (let k = 0; k < steps; k++) flight.lineTo(top + run * (k + 1), -rise * k).lineTo(top + run * (k + 1), -rise * (k + 1));
  flight.lineTo(end, yAt(end) - 0.8).lineTo(top, -0.8);
  // The vaults under it: solid from the ground to the soffit, each bay's arch cut from the foot, lower as it descends.
  const vaults = new THREE.Shape(), sx = px - STAIR / 2;
  vaults.moveTo(top, ground(sx, top));
  for (let b = 0; b < BAYS; b++) {
    const a = top + b * BAY + 0.75, c = a + BAY - 1.5, crown = yAt(c) - 1.6, g = Math.max(ground(sx, a), ground(sx, c));
    if (crown - VAULT - g > 0.5) { // room for an opening: jamb, half circle, jamb
      vaults.lineTo(a, ground(sx, a));
      for (let k = 0; k <= 10; k++) vaults.lineTo(a + VAULT - VAULT * Math.cos(Math.PI * k / 10), crown - VAULT + VAULT * Math.sin(Math.PI * k / 10));
      vaults.lineTo(c, ground(sx, c));
    }
  }
  vaults.lineTo(end, ground(sx, end)).lineTo(end, yAt(end) - 0.7).lineTo(top, -0.7);
  // Both drawn in (v, y), turned so v runs along the model's z and the extrusion westward from the pier's east face.
  const turn = g => g.rotateY(-Math.PI / 2).translate(px, 0, 0);
  pieces.push(
    finish(turn(new THREE.ExtrudeGeometry(flight, { depth: STAIR, bevelEnabled: false }))),
    finish(turn(new THREE.ExtrudeGeometry(vaults, { depth: STAIR - 0.4, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, 0.2))),
  );
  for (const g of pieces) g.attributes.ground.array.fill(foot); // rise and sink from the street
  const stone = new THREE.Mesh(merge(pieces), kit.stone(STONE));
  stone.name = 'arch';

  // The four shops in the pier's base, as dark doorways on its east face, over the street [est. 2.2 × 3 m].
  const dark = new THREE.Mesh(merge([-5.7, -1.9, 1.9, 5.7].map(dz => {
    const g = finish(new THREE.BoxGeometry(0.1, 3, 2.2).translate(px + 0.03, ground(px, mid + dz) + 1.5, mid + dz));
    g.attributes.ground.array.fill(foot);
    return g;
  })), kit.plain('#2a241d', 0, 1));
  dark.name = 'shops';
  dark.userData.noShadow = true;

  const group = new THREE.Group();
  group.add(stone, dark);
  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop };
}
