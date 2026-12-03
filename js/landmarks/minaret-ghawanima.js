// The Ghawanima minaret (about 1297–99, under Lajin), after docs/research/mamluk.md §4: 38.5 m and six storeys (a
// figure Wikipedia flags as unreliably sourced), the first two wider as a podium with an external stair, four more on
// a square shaft divided by mouldings and stalactite galleries, a balcony under a timber canopy, then an octagonal
// lantern, a cylindrical drum and a bulbous dome. Its base, about 6 m square, is [est.]; the minaret isn't in the
// geojson, so it stands at the Haram's north-west corner just south of the Ghawanima Gate (way/291836716) [est.].
// minaret() is shared with minaret-silsila.js.
// Model frame: the Haram's skew (heading 351) from the Dome of the Rock's centre, x along azimuth 81°, z along 171°;
// y = 0 is the court.
import * as THREE from 'three';
import { HARAM_ANCHOR } from '../geo.js';

const PHONE = matchMedia('(pointer: coarse)').matches;

// A Mamluk minaret at the origin, y up from the court, from the ground G: square `stages` [{ w, top }] each with a
// moulding at its top, corbelled galleries at `galleries` heights, a balcony at `balcony.y` (`closed`: walled and
// carried on stone columns; else an open parapet under a `canopy` of timber), an octagonal lantern, a drum and a
// bulbous lead dome to `tip`. Returns { stone, lead, timber, dark } geometry lists.
export function minaret(kit, { G, stages, galleries = [], balcony, lantern, drum, dome, tip }) {
  const { finish } = kit, seg = PHONE ? 12 : 20;
  const box = (w, d, y0, y1, x = 0, z = 0) => finish(new THREE.BoxGeometry(w, y1 - y0, d).translate(x, (y0 + y1) / 2, z));
  const parts = { stone: [], lead: [], timber: [], dark: [] };
  let y = G;
  for (const { w, top } of stages) {
    parts.stone.push(box(w, w, y, top), box(w + 0.3, w + 0.3, top - 0.35, top)); // the stage and its moulding
    for (let k = 0; k < 4; k++) parts.dark.push(box(0.7, 0.06, top - 3.2, top - 1.4, 0, w / 2 + 0.01).rotateY(k * Math.PI / 2)); // a slit window each side
    y = top;
  }
  const w = stages.at(-1).w;
  for (const g of galleries) parts.stone.push(box(w + 0.5, w + 0.5, g - 0.25, g), box(w + 0.8, w + 0.8, g, g + 0.3)); // stalactite corbelling, stepped
  const b = balcony;
  parts.stone.push(box(b.w, b.w, b.y - 0.3, b.y)); // the balcony floor
  if (b.closed) {
    parts.stone.push(box(b.w, b.w, b.y + 2.7, b.y + 3.1)); // its cornice, carried on columns at the corners and between
    for (const sx of [-1, 0, 1]) for (const sz of [-1, 0, 1]) if (sx || sz) parts.stone.push(finish(new THREE.CylinderGeometry(0.16, 0.16, 2.7, 6).translate(sx * (b.w / 2 - 0.25), b.y + 1.35, sz * (b.w / 2 - 0.25))));
    parts.dark.push(box(b.w - 1.2, b.w - 1.2, b.y, b.y + 2.7));
    parts.stone.push(box(b.w - 0.3, b.w - 0.3, b.y, b.y + 1)); // the closing parapet
  } else {
    for (let k = 0; k < 4; k++) parts.stone.push(box(b.w, 0.2, b.y, b.y + 1, 0, b.w / 2 - 0.1).rotateY(k * Math.PI / 2)); // the parapet
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.timber.push(box(0.2, 0.2, b.y, b.canopy, sx * (b.w / 2 - 0.2), sz * (b.w / 2 - 0.2)));
    parts.timber.push(finish(new THREE.CylinderGeometry((b.w + 1.6) / 2 * Math.SQRT1_2, (b.w + 2.6) / 2, 0.8, 4, 1, true, Math.PI / 4).translate(0, b.canopy + 0.4, 0))); // the canopy's sloping eave
    parts.timber.push(box(b.w + 1.4, b.w + 1.4, b.canopy + 0.6, b.canopy + 0.8));
  }
  const L = lantern, Ro = L.r / Math.cos(Math.PI / 8);
  parts.stone.push(finish(new THREE.CylinderGeometry(Ro, Ro, L.top - b.y, 8, 1, false, Math.PI / 8).translate(0, (b.y + L.top) / 2, 0)));
  parts.stone.push(finish(new THREE.CylinderGeometry(Ro + 0.15, Ro + 0.15, 0.3, 8, 1, false, Math.PI / 8).translate(0, L.top - 0.15, 0)));
  const arch = new THREE.Shape(kit.archPoints(0.8, 1.4, 0.45, 4));
  for (let k = 0; k < 8; k++) parts.dark.push(finish(new THREE.ExtrudeGeometry(arch, { depth: 0.08, bevelEnabled: false, curveSegments: 1 }).translate(0, L.top - 2.6, L.r - 0.03).rotateY(k * Math.PI / 4)));
  parts.stone.push(finish(new THREE.CylinderGeometry(drum.r, drum.r, drum.top - L.top, seg).translate(0, (L.top + drum.top) / 2, 0)));
  const bulb = [[0, 1], [0.3, 1.12], [0.62, 1.06], [0.92, 0.84], [1.18, 0.52], [1.36, 0.2], [1.42, 0]];
  parts.lead.push(kit.dome(bulb, dome.r, { segments: seg }).translate(0, drum.top, 0));
  const apex = drum.top + 1.42 * dome.r;
  parts.lead.push(finish(new THREE.CylinderGeometry(0.03, 0.05, tip - apex, 4).translate(0, (apex + tip) / 2, 0)));
  parts.lead.push(finish(new THREE.SphereGeometry(0.14, 6, 4).translate(0, apex + 0.35, 0)));
  return parts;
}

// Merge each part into one mesh on the kit's materials, every piece from the ground G.
export function meshes(kit, parts, G) {
  const mats = { stone: kit.stone('#c8b89e'), lead: kit.lead('#8c8b8e'), timber: kit.plain('#5a4632', 0, 0.85), dark: kit.plain('#2b2620', 0, 1) };
  const group = new THREE.Group();
  for (const [name, geos] of Object.entries(parts)) {
    if (!geos.length) continue;
    const geo = kit.merge(geos);
    geo.attributes.ground.array.fill(G);
    const m = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name !== 'stone';
    group.add(m);
  }
  return group;
}

export function build(kit) {
  const G = -1, AT = [-109.5, -228.5]; // [est.]
  const parts = minaret(kit, {
    G,
    stages: [{ w: 7, top: 5.5 }, { w: 7, top: 11 }, { w: 6, top: 15.5 }, { w: 6, top: 20 }, { w: 6, top: 24.5 }, { w: 6, top: 28.5 }], // six storeys [est. heights]
    galleries: [20, 28.5], // the stalactite galleries [est.]
    balcony: { y: 28.8, w: 6.6, canopy: 31.6 },
    lantern: { r: 1.7, top: 33.2 },
    drum: { r: 1.45, top: 34.2 },
    dome: { r: 1.6 },
    tip: 38.5,
  });
  // The external stair up the podium's south side, to the first storey [est.].
  const ramp = new THREE.Shape([new THREE.Vector2(-3.5, G), new THREE.Vector2(3.5, G), new THREE.Vector2(3.5, 5.5)]);
  parts.stone.push(kit.finish(new THREE.ExtrudeGeometry(ramp, { depth: 1.2, bevelEnabled: false }).translate(0, 0, 3.5)));
  const group = meshes(kit, parts, G);
  for (const m of group.children) m.geometry.translate(AT[0], 0, AT[1]);
  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop };
}
