// The Haram's western portico (riwaq) and the Iron Gate (Bab al-Hadid), after docs/research/mamluk.md §4, §5: pointed
// arches on square piers, about 4 m bays, crowns about 5.5 m, a flat roof about 7 m (all [est.] from photo A), set
// in the 8 m strip the OSM "wall" footprints trace inside the west face, from the Council Gate south to the
// Ashrafiyya, broken by the gates. Where madrasas stand over it (the brief names the Tankiziyya and the madrasa over
// Bab al-Hadid; photos A and B show a second storey along the south half) an upper storey rises to 12 m [est.]: from
// the Iron Gate south. Bab al-Hadid (Arghun al-Kamili's renovation, 1354–57) is a modest recessed portal under it.
// Model frame: the Haram's skew (heading 351) from the Dome of the Rock's centre, x along azimuth 81°, z along 171°;
// y = 0 is the court.
import * as THREE from 'three';
import { HARAM_ANCHOR, HARAM_RING, haramModel, along } from '../geo.js';

const DEPTH = 8, BAY = 4, CROWN = 5.5, ROOF = 7, UPPER = 12; // [est.], brief §5
// The runs, [north z, south z, two storeys?], from the OSM footprints they replace (north to south): way/620130981,
// way/291836712, way/291836727, way/291836708, way/291836720, way/291836726 and the Ashrafiyya's north bay
// (way/291836736, the rest of which is ashrafiyya.js). The gaps are the gates OSM keeps.
const RUNS = [[-211.5, -181.2, false], [-181.5, -144.4, false], [-138.3, -62.6, false], [-57.5, -21.2, true],
  [-5.4, 3, true], [6.7, 26.7, true], [50.2, 57.5, true]];
const IRON = [-62.6, -57.1]; // Bab al-Hadid's footprint, way/291836690

export function build(kit) {
  const { finish, merge, archWall } = kit;
  const west = HARAM_RING.map(p => haramModel(...p)).slice(2, 30);
  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const G = -2; // one ground for every piece, under the court: the rise is a uniform scale
  const stone = [], dark = [];
  // A piece built along +x from 0 to len (its face at z = 0, its back to -z), laid on the run from z0 (south) to z1
  // (north): x goes north, +z east, its face DEPTH in from the west face.
  const lay = (geo, z1, z0) => {
    const [xa] = along(west, z0), [xb] = along(west, z1), len = Math.hypot(xb - xa, z1 - z0), ux = (xb - xa) / len, uz = (z1 - z0) / len;
    return geo.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(ux, 0, uz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-uz, 0, ux)).setPosition(xa + DEPTH, 0, z0));
  };
  for (const [z1, z0, two] of RUNS) { // z0 the south end, z1 the north: pieces run north from z0
    const [xa] = along(west, z0), [xb] = along(west, z1), len = Math.hypot(xb - xa, z1 - z0), n = Math.max(1, Math.round(len / BAY));
    const piece = [
      kit.arcade(n, len / n, CROWN - 1.9, 1.9, { pier: 0.9, height: ROOF, depth: 0.9 }).translate(len / 2, 0, -0.45),
      box(0, len, ROOF - 0.5, ROOF, -DEPTH, 0), // the roof
      box(0, len, G, 0, -DEPTH, 0),
      box(0, 0.6, 0, ROOF, -DEPTH, -0.9), box(len - 0.6, len, 0, ROOF, -DEPTH, -0.9), // closed ends
    ];
    if (two) {
      const k = Math.max(1, Math.round(len / 4.5)); // windows of the upper storey, about 4.5 m apart [est.]
      piece.push(archWall(len, UPPER - ROOF, 0.9, Array.from({ length: k }, (_, i) => ({ x: (i + 0.5) * len / k - len / 2, w: 1.2, spring: 1.8, rise: 0.8, sill: 1.2 }))).translate(len / 2, ROOF, -0.45));
      piece.push(box(0, len, ROOF, UPPER - 0.3, -DEPTH, -1.3));
      for (let i = 0; i < k; i++) dark.push(lay(box((i + 0.5) * len / k - 0.6, (i + 0.5) * len / k + 0.6, ROOF + 1.2, ROOF + 3.8, -1.3, -1.1), z1, z0));
    }
    dark.push(lay(box(0, len, 0, CROWN, -DEPTH + 1, -DEPTH + 1.2), z1, z0)); // the shadowed back wall behind the arches
    for (const g of piece) stone.push(lay(g, z1, z0));
  }
  // The Watchman and Ablution Gates, which OSM keeps as 15 m blocks drawn only from the Ottoman stop on: a closed bay
  // with a 3.5 m door (the Ablution Gate's height, brief §4) so the portico doesn't open onto the void before then.
  for (const [z1, z0, two] of [[-144.4, -138.3, false], [3, 6.7, true]]) {
    const [xa] = along(west, z0), [xb] = along(west, z1), len = Math.hypot(xb - xa, z1 - z0);
    stone.push(lay(box(0, len, G, two ? UPPER - 0.3 : ROOF, -DEPTH, 0), z1, z0));
    dark.push(lay(box(len / 2 - 1, len / 2 + 1, 0, 3.5, 0, 0.05), z1, z0));
  }
  // Bab al-Hadid: a block the strip's depth, to the upper storey's 12 m, its east face pierced by a pointed recess
  // 3.2 m wide and 6 m tall [est.] over a 3.5 m door (the Ablution Gate's height, brief §4), dark within.
  const [z1, z0] = IRON, [xa] = along(west, z0), [xb] = along(west, z1), len = Math.hypot(xb - xa, z1 - z0);
  stone.push(lay(archWall(len, UPPER, 1.2, [{ x: 0, w: 3.2, spring: 4.4, rise: 1.8 }]).translate(len / 2, 0, -0.6), z1, z0));
  stone.push(lay(box(0, len, 0, UPPER, -DEPTH, -2.6), z1, z0), lay(box(0, len, G, 0, -DEPTH, 0), z1, z0));
  for (const g of [box(0, len / 2 - 1.6, 0, UPPER, -2.6, -1.2), box(len / 2 + 1.6, len, 0, UPPER, -2.6, -1.2), box(len / 2 - 1.6, len / 2 + 1.6, 6.2, UPPER, -2.6, -1.2)]) stone.push(lay(g, z1, z0)); // round the recess, 2.6 m deep
  dark.push(lay(box(len / 2 - 1.1, len / 2 + 1.1, 0, 3.5, -2.65, -2.55), z1, z0));

  const group = new THREE.Group(), mats = { stone: kit.stone('#c9b79c'), dark: kit.plain('#2b2620', 0, 1) };
  for (const [name, geos] of Object.entries({ stone, dark })) {
    const geo = merge(geos);
    geo.attributes.ground.array.fill(G);
    const m = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name === 'dark';
    group.add(m);
  }
  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop };
}
