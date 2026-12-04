// Wilson's Arch and the Great Causeway (docs/research/herodian.md §5), which survive: the easternmost arch, 13 m span,
// of a bridge about 100 m long that carried a road (and the end of the aqueduct from Solomon's Pools) west from a gate
// level with the platform. The bridge was 7.5 m wide, doubled to 15 m in the 1st century CE; the chapter ends in 70 CE,
// so it is 15 m here. It stands on the OSM prayer hall's line (v 82–97 in the Haram frame) [est.].
// Heights: the roadway is the court (y = 0). The scene's ground here is about 13 m under it, so the crown stands about
// 11 m over the ground, not the brief's 16 m over the Herodian street, which lies deeper than today's ground [est.].
// The rest of the causeway is six smaller arches stepping down to the west, 9 m spans on 3 m piers [est.].
// Model frame: the Haram's (geo.js), y = 0 the court.
import * as THREE from 'three';
import { HARAM_RING, HARAM_ANCHOR, haramModel, haramScene, along } from '../geo.js';

const STONE = '#e6dcc6';
const NORTH = 82, WIDE = 15, SPAN = 13, CROWN = -2; // the main arch's soffit crown, under 2 m of fill and paving [est.]
const PIER = 4, SPANS = [9, 9, 9, 9, 9, 9], PIERS = 3; // [est.]

export function build(kit) {
  const { finish, merge } = kit;
  const ring = HARAM_RING.map(p => haramModel(...p)), west = ring.slice(2, 30);
  const ground = (x, z) => kit.heightAt(...haramScene(x, z)) - kit.platformTop;
  const mid = NORTH + WIDE / 2, [wx] = along(west, mid);
  const g = x => Math.min(ground(x, NORTH), ground(x, NORTH + WIDE)); // the lower of the two sides

  const openings = [[wx, wx - SPAN]];
  let x = wx - SPAN - PIER;
  for (const s of SPANS) { openings.push([x, x - s]); x -= s + PIERS; }
  const end = x + PIERS - 4; // a 4 m abutment past the last pier [est.]
  // Two profiles: the main arch to the middle of its western pier, then the causeway, which lies under Chain Street
  // and its buildings today, so it is hidden from the Mamluk stop on (setEra) [est. the cut-off].
  const cut = wx - SPAN - PIER / 2;
  const profile = (from, to, arches) => {
    const shape = new THREE.Shape();
    shape.moveTo(from, g(from));
    for (const [a, b] of arches) {
      const r = (a - b) / 2, spring = CROWN - r;
      if (spring - Math.max(g(a), g(b)) < 0.5) continue; // the ground has risen over the springing: no opening
      shape.lineTo(a, g(a));
      for (let k = 0; k <= 14; k++) shape.lineTo(a - r + r * Math.cos(Math.PI * k / 14), spring + r * Math.sin(Math.PI * k / 14));
      shape.lineTo(b, g(b));
    }
    for (let s = Math.min(from, arches.length ? arches.at(-1)[1] : from) - 3; s > to; s -= 3) shape.lineTo(s, g(s));
    shape.lineTo(to, g(to)).lineTo(to, 0).lineTo(from, 0);
    const pieces = [
      finish(new THREE.ExtrudeGeometry(shape, { depth: WIDE, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, NORTH)),
      ...[NORTH, NORTH + WIDE].map(z => finish(new THREE.BoxGeometry(from - to, 1.1, 0.5).translate((from + to) / 2, 0.55, z + (z === NORTH ? 0.25 : -0.25)))), // parapets [est.]
    ];
    const low = Math.min(g(from), g(to), ...arches.flat().map(g));
    for (const p of pieces) p.attributes.ground.array.fill(low);
    return merge(pieces);
  };
  const material = kit.stone(STONE);
  const arch = new THREE.Mesh(profile(wx, cut, openings.slice(0, 1)), material);
  arch.name = 'arch';
  const causeway = new THREE.Mesh(profile(cut, end, openings.slice(1)), material);
  causeway.name = 'causeway';
  const group = new THREE.Group();
  group.add(arch, causeway);
  function setEra(era) { causeway.visible = !['mamluk', 'ottoman', 'today'].includes(era); }
  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop, setEra };
}
