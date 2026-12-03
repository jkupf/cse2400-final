// Christ Church, the Anglican church by Jaffa Gate consecrated in 1849, after docs/research/ottoman.md §5: "simple
// Gothic", built by Maltese masons with "tall ceilings and thin walls", and no tower recorded. The brief's model: a low
// gabled nave with lancet windows and buttresses, about 25 × 12 m and 12 m to the ridge [est.]. Details from Commons
// "Christ Church (Jerusalem).jpg" (the brief found no photo): a low-pitched gable whose parapet stands over the roof,
// pointed two-light windows, an oculus in the gable, stepped buttresses at the corners and a porch at the gable's foot.
// Walls 9.5 m [est.]; the roof's colour, the porch's side and which gable is the front are not in the brief [est.].
// Model frame: heading 2, the axis along the OSM footprint's long side (way/126755060, smallest box 27.4 × 18.8 m),
// x to the east end; y = 0 at the west door's threshold. The footprint's octagonal bulges outside the nave stay empty.
import * as THREE from 'three';

const PHONE = matchMedia('(pointer: coarse)').matches;
const ANCHOR = [35.22921823502928, 31.77602557513065]; // the footprint's box centre, scene (-585.0, 229.3)
const HL = 12.5, HW = 6, WALL = 9.5, RIDGE = 12, HEADING = 2;

export function build(kit) {
  const { finish, merge } = kit;
  const [ax, az] = kit.project(...ANCHOR), t = HEADING * Math.PI / 180;
  const hat = (x, z) => kit.heightAt(ax + x * Math.cos(t) - z * Math.sin(t), az + x * Math.sin(t) + z * Math.cos(t));
  const base = hat(-HL - 1, 0) + 0.1;
  let low = Infinity;
  for (let x = -HL; x <= HL; x += 3) for (let z = -HW; z <= HW; z += 3) low = Math.min(low, hat(x, z));
  const LOW = Math.min(low - base, 0) - 1; // one ground for every piece, so the rise is a uniform scale

  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const steps = PHONE ? 3 : 5;
  const win = (w, h, rise = w * 0.8) => finish(new THREE.ShapeGeometry(new THREE.Shape(kit.archPoints(w, h - rise, rise, steps))));
  const side = (g, s, x, y) => g.rotateY(s > 0 ? 0 : Math.PI).translate(x, y, s * (HW + 0.03)); // a panel on the south (s 1) or north wall
  const end = (g, s, y, z = 0, out = 0.03) => g.rotateY(s * Math.PI / 2).translate(s * (HL + out), y, z); // on the east (s 1) or west wall
  const stone = [box(-HL, HL, LOW, WALL, -HW, HW)], roof = [], dark = [];
  // The roof, a low pitch from the eaves to the ridge, and the two gables standing 0.4 m proud of it.
  const pitch = new THREE.Shape([new THREE.Vector2(-HW - 0.3, WALL - 0.1), new THREE.Vector2(HW + 0.3, WALL - 0.1), new THREE.Vector2(0, RIDGE)]);
  roof.push(finish(new THREE.ExtrudeGeometry(pitch, { depth: 2 * HL, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-HL, 0, 0)));
  const gable = new THREE.Shape([[-HW - 0.2, WALL - 0.5], [HW + 0.2, WALL - 0.5], [HW + 0.2, WALL + 0.4], [0, RIDGE + 0.4], [-HW - 0.2, WALL + 0.4]].map(([z, y]) => new THREE.Vector2(z, y)));
  for (const s of [-1, 1]) stone.push(finish(new THREE.ExtrudeGeometry(gable, { depth: 0.5, bevelEnabled: false }).rotateY(Math.PI / 2).translate(s * HL - 0.25, 0, 0)));
  // Buttresses on both long walls (four bays) and at the corners, each stepped back once [est. sizes].
  for (const x of [-HL + 0.45, -HL / 2, 0, HL / 2, HL - 0.45]) for (const s of [-1, 1]) {
    stone.push(box(x - 0.45, x + 0.45, LOW, 3.5, s * HW - 0.6, s * HW + 0.6), box(x - 0.4, x + 0.4, 3, 7.8, s * HW - 0.4, s * HW + 0.4));
  }
  for (const s of [-1, 1]) for (const zs of [-1, 1]) stone.push(box(s * HL - 0.6, s * HL + 0.6, LOW, 7.8, zs * (HW - 0.45) - 0.45, zs * (HW - 0.45) + 0.45));
  // Two-light lancets in each bay [est. 1.6 × 4.6 m], a tall east window, and the west front's pair and oculus.
  for (const s of [-1, 1]) for (const x of [-3 * HL / 4, -HL / 4, HL / 4, 3 * HL / 4]) dark.push(side(win(1.6, 4.6), s, x, 3.6));
  dark.push(end(win(2.8, 6), 1, 2.4));
  for (const z of [-1.8, 1.8]) dark.push(end(win(1.6, 4.6), -1, 3.6, z));
  dark.push(end(finish(new THREE.CircleGeometry(0.75, PHONE ? 8 : 14)), -1, 9.6, 0, 0.28)); // on the gable's face
  // The porch at the west gable's foot, on its south side [est.]: a low block with its pointed door.
  stone.push(box(-HL - 3, -HL, LOW, 4.2, 1.2, 5.2));
  dark.push(win(1.6, 3).rotateY(-Math.PI / 2).translate(-HL - 3.03, 0, 3.2));

  const group = new THREE.Group();
  const mats = { stone: kit.stone('#d8cdb4'), roof: kit.plain('#a59f95', 0, 0.9), dark: kit.plain('#2a2620', 0, 1) };
  for (const [name, geos] of Object.entries({ stone, roof, dark })) {
    const geo = merge(geos);
    geo.attributes.ground.array.fill(LOW);
    const m = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name === 'dark';
    group.add(m);
  }
  return { group, anchor: ANCHOR, heading: HEADING, base };
}
