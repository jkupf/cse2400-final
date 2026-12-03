// The Lutheran Church of the Redeemer on the Muristan, built 1893–98 by Adler and Groth, after
// docs/research/ottoman.md §5: neo-Romanesque, a white square bell tower of 40 m (the brief's choice; BibleWalks gives
// 48 m over 7 floors), a crossing dome on a drum of 8 windows, the dome grey. de.wikipedia (via the brief): a
// three-aisled basilica, the nave higher than the aisles, apses at the east, the main portal in the west.
// The plan follows the OSM footprint (way/29268902): a west body 25.7 × 13.3 m and an east block 9 × 24 m with a round
// apse. de.wikipedia says the transept doesn't project beyond the aisles, which the footprint's wide east block
// contradicts; the footprint wins here, and its east block is modelled as a transept [est.]. The tower stands where OSM
// maps the bell tower (way/375040918, building:part, man_made=tower) in the west body's south-west corner.
// The tower's stages are from Commons "Bell tower of Lutheran Church of the Redeemer in Jerusalem.jpg" (the brief found
// no description of its top): a plain shaft with a blind arch, a belfry of paired round arches, an arcaded gallery
// under a corbel table, and a stone pyramid with a cross. Stage heights are read off that photo [est.]; the roofs' red
// tile is from the photos and the brief's "Christian Quarter: red roof tiles" (§6) [est.].
// Model frame: heading 0 (the footprint's long side runs east–west), x east from the footprint's box centre;
// y = 0 at the west door's threshold.
import * as THREE from 'three';

const PHONE = matchMedia('(pointer: coarse)').matches;
const ANCHOR = [35.23055945067245, 31.777891244922444]; // the footprint's box centre, scene (-458.1, 23.1)
const W0 = -20.6, W1 = 5.1, Z0 = -6.8, Z1 = 6.5; // the west body (OSM)
const E1 = 14.1, EZ = 12; // the east block, to E1, ±EZ (OSM: 5.1–14.1, -12.1–11.9)
const AISLE = 9, NAVE = 14, RIDGE = 17, NW = 3.6; // [est.] eaves and ridge heights, the nave's half-width
const CX = 9.6, DRUM_R = 4.2, DRUM0 = 15.5, DRUM1 = 19.5, DOME_R = 4.6; // the crossing dome [est.]
const T = 6.4, TX = -17, TZ = 3.4, TOP = 31, TIP = 40; // the tower: side, centre (OSM part), cornice, cross top

export function build(kit) {
  const { finish, merge } = kit;
  const [ax, az] = kit.project(...ANCHOR);
  const hat = (x, z) => kit.heightAt(ax + x, az + z);
  const base = hat(W0 - 1, 0) + 0.1;
  let low = Infinity;
  for (let x = W0; x <= E1 + 6; x += 3) for (let z = -EZ; z <= EZ; z += 3) low = Math.min(low, hat(x, z));
  const LOW = Math.min(low - base, 0) - 1; // one ground for every piece, so the rise is a uniform scale

  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const steps = PHONE ? 3 : 5, seg = PHONE ? 12 : 20;
  const win = (w, h) => finish(new THREE.ShapeGeometry(new THREE.Shape(kit.archPoints(w, h - w / 2, w / 2, steps))));
  // A gabled roof along x (or z when `across`), eaves y0, ridge y1, over [a0, a1] × ±hw.
  const gable = (a0, a1, hw, y0, y1, across = false) => {
    const g = finish(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-hw, y0), new THREE.Vector2(hw, y0), new THREE.Vector2(0, y1)]), { depth: a1 - a0, bevelEnabled: false }));
    return across ? g.translate(0, 0, a0) : g.rotateY(Math.PI / 2).translate(a0, 0, 0);
  };
  const end = (y0, y1, hw) => new THREE.Shape([new THREE.Vector2(-hw, y0), new THREE.Vector2(hw, y0), new THREE.Vector2(0, y1)]); // a gable's wall

  const stone = [], tile = [], lead = [], dark = [];
  // The west body: aisles to AISLE under lean-to roofs, the nave walls to NAVE, a red-tiled gable to RIDGE.
  stone.push(box(W0, W1, LOW, AISLE, Z0, Z1), box(W0, W1, AISLE - 0.5, NAVE, -NW, NW));
  for (const s of [-1, 1]) {
    const zin = s * NW, zout = s > 0 ? Z1 + 0.2 : Z0 - 0.2; // shape x is −z once turned
    const lean = new THREE.Shape([new THREE.Vector2(-zin, AISLE + 1.6), new THREE.Vector2(-zin, AISLE - 0.1), new THREE.Vector2(-zout, AISLE - 0.1)]);
    tile.push(finish(new THREE.ExtrudeGeometry(lean, { depth: W1 - W0, bevelEnabled: false })).rotateY(Math.PI / 2).translate(W0, 0, 0));
  }
  tile.push(gable(W0 - 0.2, W1, NW + 0.3, NAVE - 0.1, RIDGE));
  stone.push(finish(new THREE.ExtrudeGeometry(end(NAVE - 0.1, RIDGE + 0.2, NW + 0.2), { depth: 0.5, bevelEnabled: false })).rotateY(Math.PI / 2).translate(W0 - 0.1, 0, 0));
  // The east block as a transept: walls to NAVE, a cross gable along z, and the crossing tower's square base.
  stone.push(box(W1, E1, LOW, NAVE, -EZ, EZ), box(CX - DRUM_R, CX + DRUM_R, NAVE, DRUM0, -DRUM_R, DRUM_R));
  tile.push(gable(-EZ - 0.2, EZ + 0.2, (E1 - W1) / 2 + 0.3, NAVE - 0.1, RIDGE, true).translate((W1 + E1) / 2, 0, 0));
  // The apse, a half-cylinder to 10 m under a half dome of tile, its centre on the axis at the east wall.
  stone.push(finish(new THREE.CylinderGeometry(4.6, 4.6, 10 - LOW, seg, 1, false, 0, Math.PI).translate(E1, (10 + LOW) / 2, 0)));
  tile.push(kit.dome([[0, 1], [0.7, 0.7], [1, 0]], 4.7, { segments: seg }).rotateY(0).translate(E1, 10, 0));
  // The crossing: an octagonal drum with 8 windows, a grey dome over it [est. proportions].
  stone.push(finish(new THREE.CylinderGeometry(DRUM_R, DRUM_R, DRUM1 - DRUM0, 8).translate(CX, (DRUM0 + DRUM1) / 2, 0)));
  const n = PHONE ? 6 : 9;
  lead.push(kit.dome(Array.from({ length: n }, (_, i) => { const a = i / (n - 1) * Math.PI / 2; return [Math.sin(a) * 0.85, Math.cos(a)]; }), DOME_R, { segments: seg }).translate(CX, DRUM1 - 0.1, 0));
  const apo = DRUM_R * Math.cos(Math.PI / 8);
  for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; dark.push(win(0.9, 2.2).rotateY(a).translate(CX + Math.sin(a) * (apo + 0.03), DRUM0 + 0.9, Math.cos(a) * (apo + 0.03))); }
  // Windows: round-arched aisle and clerestory lights, the west portal and its rose, small lights on the transept ends.
  for (const s of [-1, 1]) for (let x = W0 + 4.5; x < W1 - 1; x += 5) {
    if (s > 0 && x < TX + T / 2 + 1) continue; // the tower covers the south aisle's west bay
    dark.push(win(1.1, 2.8).rotateY(s > 0 ? 0 : Math.PI).translate(x, 4.5, s > 0 ? Z1 + 0.03 : Z0 - 0.03));
    dark.push(win(1, 2.4).rotateY(s > 0 ? 0 : Math.PI).translate(x, AISLE + 1.6, s * (NW + 0.03)));
  }
  const west = g => g.rotateY(-Math.PI / 2).translate(W0 - 0.03, 0, 0);
  dark.push(west(win(2.4, 4.4)).translate(0, 0, -1.2), west(finish(new THREE.CircleGeometry(1.4, PHONE ? 10 : 16))).translate(0, 8.4, -1.2));
  for (const s of [-1, 1]) for (const x of [W1 + 2.2, E1 - 2.2]) dark.push(win(1.2, 3.2).rotateY(s > 0 ? 0 : Math.PI).translate(x, 7, s * (EZ + 0.03)));

  // The tower: a shaft to 18 m with a blind arch on each face, a string course; the belfry to 25.5 with two paired
  // round arches a face; a string course; the gallery to TOP with a row of small arches under a corbel table; the
  // stone pyramid to 39.2 and a cross to TIP.
  const t0 = TX - T / 2, t1 = TX + T / 2, z0 = TZ - T / 2, z1 = TZ + T / 2;
  stone.push(box(t0, t1, LOW, TOP, z0, z1));
  for (const y of [18, 25.5]) stone.push(box(t0 - 0.2, t1 + 0.2, y - 0.35, y, z0 - 0.2, z1 + 0.2));
  stone.push(box(t0 - 0.35, t1 + 0.35, TOP - 0.6, TOP + 0.2, z0 - 0.35, z1 + 0.35));
  const spire = finish(new THREE.ConeGeometry(T / 2 * Math.SQRT2 + 0.2, 8.2, 4, 1, true).rotateY(Math.PI / 4).translate(TX, TOP + 0.2 + 4.1, TZ));
  spire.computeVertexNormals(); // flat faces: a pyramid, not a cone
  stone.push(spire);
  const face = (g, k) => { const a = k * Math.PI / 2; return g.rotateY(a).translate(TX + Math.sin(a) * (T / 2 + 0.03), 0, TZ + Math.cos(a) * (T / 2 + 0.03)); };
  const gal = PHONE ? 3 : 5;
  for (let k = 0; k < 4; k++) {
    dark.push(face(win(1, 4).translate(0, 11, 0), k));
    for (const u of [-1.3, 1.3]) dark.push(face(win(1.6, 4.6).translate(u, 19.6, 0), k));
    for (let i = 0; i < gal; i++) dark.push(face(win(0.55, 2.2).translate((i - (gal - 1) / 2) * (T - 1.4) / (gal - 1), 27, 0), k));
  }
  const cross = [box(TX - 0.08, TX + 0.08, TOP + 8.2, TIP, TZ - 0.08, TZ + 0.08), box(TX - 0.08, TX + 0.08, TIP - 0.55, TIP - 0.35, TZ - 0.4, TZ + 0.4)];

  const group = new THREE.Group();
  const mats = {
    stone: kit.stone('#e2d8c2'), tile: kit.plain('#a65a3e', 0, 0.85), lead: kit.lead('#7b8087'),
    dark: kit.plain('#2a2620', 0, 1), cross: kit.plain('#3a3630', 0.6, 0.5),
  };
  for (const [name, geos] of Object.entries({ stone, tile, lead, dark, cross })) {
    const geo = merge(geos);
    geo.attributes.ground.array.fill(LOW);
    const m = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name === 'dark' || name === 'cross';
    group.add(m);
  }
  return { group, anchor: ANCHOR, heading: 0, base };
}
