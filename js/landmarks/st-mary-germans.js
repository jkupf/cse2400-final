// St Mary of the Germans, as the ruin it is, after docs/research/crusader.md §4: "a Romanesque church with a nave, two
// aisles and apses" (Ordines Militares 2016), founded 1126–28, damaged in 1187, rebuilt in 1229 and ruined after 1244;
// found in 1872, excavated from 1968 and kept as an archaeological garden. The ruin (Commons "Old Jerusalem Remnants
// of St. Mary's church"): roofless, three east apses standing about 6–8 m, the central one with one round-headed
// window and a side one with two, one above the other; pier stumps about 1 m high on a paved floor; pointed arches in
// the side walls. It shows as a ruin from the Crusader stop on (docs/phase-4-plan.md §4), though in the Crusader
// period it stood whole; the brief describes no intact form, so none is invented.
// Fitted to its OSM footprint (way/290733222, 25.3 × 15.4 m, the only dimensions found; its building:levels=5 is
// dropped). Every height is [est.] from that photo. Model frame: heading 0, model x east and z south, y = 0 at the
// floor, which is set at the ground under the footprint's middle (the slope falls about 5 m west to east).
import * as THREE from 'three';
import { rand } from './kit.js';

const ANCHOR = [35.23295263704417, 31.775574217477836]; // scene (-231.6, 279.2)
const X0 = -12, X1 = 10.5, HZ = 7.5, T = 0.9, NAVE = 3.2; // the floor west → east wall; half-width; wall thickness; nave half-width
const APSES = [[0, 3.2, 7.5], [-5.2, 1.6, 6], [5.2, 1.6, 6.5]]; // [z, radius, height] [est.]

export function build(kit) {
  const { finish, merge, archWall } = kit;
  const [ax, az] = kit.project(...ANCHOR);
  const hat = (x, z) => kit.heightAt(ax + x, az + z);
  const base = hat(0, 0);
  let lo = Infinity;
  for (let x = X0; x <= X1 + 4; x += 2) for (let z = -HZ; z <= HZ; z += 2) lo = Math.min(lo, hat(x, z));
  const LOW = lo - base - 1;
  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const stone = [], floor = [box(X0, X1 + 4, LOW, 0, -HZ, HZ)], dark = [];
  const r = rand(29);
  // The outer walls broken to uneven heights, 1–3.5 m, in 3 m lengths, the west wall lowest.
  for (let x = X0; x < X1 - 0.5; x += 3) for (const s of [-1, 1]) stone.push(box(x, Math.min(x + 3, X1), 0, 1 + r() * 2.5, s * HZ - T / 2, s * HZ + T / 2));
  stone.push(box(X0, X0 + T, 0, 1.2, -HZ, HZ));
  // Two bays of the south wall stand higher with their pointed arches (the photo's right side).
  stone.push(archWall(7, 5.5, T, [{ x: -1.75, w: 2.4, spring: 2.6, rise: 1.6 }, { x: 1.75, w: 2.4, spring: 2.6, rise: 1.6 }]).translate(X1 - 4.5, 0, HZ));
  // The east wall between the apses, and each apse as a half ring opening west, with its window(s).
  stone.push(box(X1 - T, X1, 0, 6.5, -HZ, HZ));
  for (const [z, rr, h] of APSES) {
    const s = new THREE.Shape(), out = rr + T;
    s.absarc(0, 0, out, -Math.PI / 2, Math.PI / 2, false);
    s.absarc(0, 0, rr, Math.PI / 2, -Math.PI / 2, true);
    stone.push(finish(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2).translate(X1 - T, 0, z)));
    const win = y => dark.push(finish(new THREE.ShapeGeometry(new THREE.Shape(kit.archPoints(0.7, 1.1, 0.35, 4)))).rotateY(-Math.PI / 2).translate(X1 - T + rr - 0.03, y, z));
    if (rr > 2) win(3); else if (z > 0) { win(2); win(4.2); }
  }
  // Pier stumps, two rows of three [est. spacing], 1.2 m square and about 1 m high.
  for (const x of [-7, -2.5, 2]) for (const s of [-1, 1]) stone.push(box(x - 0.6, x + 0.6, 0, 0.8 + r() * 0.4, s * NAVE - 0.6, s * NAVE + 0.6));

  const group = new THREE.Group();
  const mats = { stone: kit.stone('#bfae96'), floor: kit.stone('#c1b7a5'), dark: kit.plain('#2a2620', 0, 1) }; // the brief's paving; walls [est.] from its shade sample #877563
  for (const [name, geos] of Object.entries({ stone, floor, dark })) {
    const geo = merge(geos);
    geo.attributes.ground.array.fill(LOW);
    const m = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name === 'dark';
    group.add(m);
  }
  return { group, anchor: ANCHOR, heading: 0, base };
}
