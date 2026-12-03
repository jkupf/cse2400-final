// The Cardo (docs/research/byzantine.md §3), after Avigad's section: a 12 m roadway open to the sky between two
// porticoes 5 m deep, 22.5 m in all; 5 m columns (base and capital included) at 5.77 m; lean-to portico roofs of red
// tile (the Madaba Map's red), backed by the shop walls. It runs from the oval plaza inside the north gate, with its
// single column (Bab el-'Amud), along Suq Khan ez-Zeit and HaCardo, then Habad Street on to the Nea. The Holy
// Sepulchre's steps break the west colonnade; the Nea's three doors open the east portico's back wall.
// Until crusader: "in the twelfth century, the Crusaders built a covered bazaar over a section of the Cardo", its
// columns found broken into later structures (JVL, https://jewishvirtuallibrary.org/israel-wing/archaeology/
// religious-and-cultural-sites/the-nea-church-and-the-cardo); an early Muslim tradition already has its market taken
// over after the conquest (HUJI, "The markets of Jerusalem after the Arab conquest").
// Model frame: heading 0, so model x is east and z south; y = 0 at the anchor's ground. Every piece follows the
// terrain, and its `ground` is the terrain under it, so it rises from its own foot.

import * as THREE from 'three';

const PHONE = matchMedia('(pointer: coarse)').matches;

const ANCHOR = [35.2309301, 31.7784646]; // the Cardo at the Holy Sepulchre's axis, scene (-423, -40.3)
// The centreline, scene metres, simplified from the OSM ways the brief names (Suq Khan ez-Zeit way/256298879, Beit
// HaBad way/362057744, HaKardo way/123231486, Habad way/44376195); it starts at the plaza's south edge.
const LINE = [[-438, -340], [-437, -280], [-431, -165], [-425, -90], [-423, -40], [-417, 26], [-412, 150], [-416, 220],
  [-431, 263], [-434, 320], [-439, 400], [-440, 460], [-444, 490], [-447, 540]];
const ROAD = 6, BACK = 11.25, WALL = 0.8, BAY = 5.77, COL = 5, R = 0.3, BEAM = 0.6, PITCH = 1.6; // PITCH, R [est.]
const PLAZA = [-445, -352], PLAZA_R = [13, 15], PILLAR = 16; // the plaza, clear of Damascus Gate's later block, and its column [est.]
const GAPS = { // z ranges, scene metres: the Holy Sepulchre's propylaea (west), the Nea's doors (east) [est. from those models]
  west: [[-60.8, -19.8]],
  east: [[464, 494]],
};

export function build(kit) {
  const { finish, merge } = kit;
  const [ax, az] = kit.project(...ANCHOR), base = kit.heightAt(ax, az);
  const ground = (x, z) => kit.heightAt(x + ax, z + az) - base;

  // Stations every BAY metres along the line, each with its point and its left-hand normal (west, for a line going south).
  const line = LINE.map(([x, z]) => [x - ax, z - az]);
  const stations = [];
  for (let k = 0, carry = 0; k < line.length - 1; k++) {
    const [x0, z0] = line[k], [x1, z1] = line[k + 1], len = Math.hypot(x1 - x0, z1 - z0);
    for (let s = carry; s < len; s += BAY) stations.push({ x: x0 + (x1 - x0) * s / len, z: z0 + (z1 - z0) * s / len, k });
    carry = (BAY - (len - carry) % BAY) % BAY;
  }
  stations.push({ x: line.at(-1)[0], z: line.at(-1)[1], k: line.length - 2 });
  for (const st of stations) {
    const seg = (k) => { const [x0, z0] = line[k], [x1, z1] = line[k + 1], l = Math.hypot(x1 - x0, z1 - z0); return [(x1 - x0) / l, (z1 - z0) / l]; };
    const [tx, tz] = seg(st.k);
    st.nx = tz; st.nz = -tx; // tangent turned to its right in scene terms (+x east, +z south): for a line going south, east
  }
  const side = { east: 1, west: -1 };
  const open = (name, i) => !GAPS[name].some(([a, b]) => { const z = (stations[i].z + stations[i + 1].z) / 2 + az; return z > a && z < b; });

  // Sweep a cross-section (pairs [offset from the centreline, height over the ground there]) along the stations,
  // skipping bays that fail keep(i). Quads join each pair of section points between neighbouring stations.
  function sweep(section, keep = () => true) {
    const pos = [], gr = [], uv = [];
    const at = (st, [d, h]) => { const x = st.x + st.nx * d, z = st.z + st.nz * d, g = ground(x, z); return [x, g + h, z, g]; };
    for (let i = 0; i < stations.length - 1; i++) {
      if (!keep(i)) continue;
      for (let k = 0; k < section.length - 1; k++) {
        const a = at(stations[i], section[k]), b = at(stations[i], section[k + 1]), c = at(stations[i + 1], section[k + 1]), d = at(stations[i + 1], section[k]);
        for (const [p, u, v] of [[a, 0, 0], [c, 1, 1], [b, 0, 1], [a, 0, 0], [d, 1, 0], [c, 1, 1]]) { // outward for a section traced west side up, across, east side down
          pos.push(p[0], p[1], p[2]); gr.push(p[3]); uv.push(u * BAY, v * Math.hypot(section[k + 1][0] - section[k][0], section[k + 1][1] - section[k][1]));
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    const out = finish(geo);
    out.attributes.ground.array.set(gr);
    return out;
  }
  const mirror = (section, s) => section.map(([d, h]) => [d * s, h]);
  // A section's points must run the same way round on both sides (west edge up, across, east edge down), so the west copy is reversed.
  const sided = (section, s) => s > 0 ? section : mirror(section, s).reverse();

  // The roadway and the porticoes' raised floors, with a skirt at each edge down into the ground.
  const stone = [sweep([[-BACK, -1.5], [-BACK, 0.4], [-ROAD - 0.2, 0.4], [-ROAD - 0.2, 0.15], [ROAD + 0.2, 0.15], [ROAD + 0.2, 0.4], [BACK, 0.4], [BACK, -1.5]])];
  const tiles = [], columns = [];
  const H = COL + 0.4; // the colonnade's top over the ground
  for (const [name, s] of Object.entries(side)) {
    const keep = i => open(name, i);
    // The architrave over the columns, and the shop wall behind the portico (both broken at the west gap; the east
    // gap opens only the wall).
    stone.push(sweep(sided([[ROAD - BEAM / 2, H], [ROAD - BEAM / 2, H + BEAM], [ROAD + BEAM / 2, H + BEAM], [ROAD + BEAM / 2, H]], s), name === 'west' ? keep : undefined));
    stone.push(sweep(sided([[BACK, -1], [BACK, H + BEAM + PITCH + 0.3], [BACK + WALL, H + BEAM + PITCH + 0.3], [BACK + WALL, -1]], s), keep));
    // The lean-to tile roof, from the architrave up to the shop wall, closed underneath.
    const roof = sided([[ROAD - 0.5, H + BEAM - 0.15], [ROAD - 0.5, H + BEAM], [BACK + WALL, H + BEAM + PITCH], [BACK + WALL, H + BEAM + PITCH - 0.15], [ROAD - 0.5, H + BEAM - 0.15]], s);
    tiles.push(sweep(roof, name === 'west' ? keep : undefined));
    stations.forEach((st, i) => {
      if (name === 'west' && GAPS.west.some(([a, b]) => st.z + az > a - 1 && st.z + az < b + 1)) return;
      const x = st.x + st.nx * ROAD * s, z = st.z + st.nz * ROAD * s;
      columns.push([x, ground(x, z) + 0.4, z]);
    });
  }

  // The plaza inside the north gate: an oval paved court with its one tall column on a pedestal.
  const [px, pz] = [PLAZA[0] - ax, PLAZA[1] - az], pg = ground(px, pz);
  const oval = new THREE.Shape().absellipse(0, 0, PLAZA_R[0], PLAZA_R[1], 0, Math.PI * 2);
  const pave = finish(new THREE.ExtrudeGeometry(oval, { depth: 2, bevelEnabled: false, curveSegments: 12 }).rotateX(Math.PI / 2).translate(px, pg + 0.4, pz));
  const pillar = merge([
    finish(new THREE.BoxGeometry(3, 2.5, 3).translate(px, pg + 0.4 + 1.25, pz)),
    kit.column(PILLAR, 0.8, { segments: PHONE ? 8 : 16 }).translate(px, pg + 2.9, pz),
  ]);
  for (const g of [pave, pillar]) g.attributes.ground.array.fill(pg);
  stone.push(pave, pillar);

  const group = new THREE.Group();
  const street = new THREE.Mesh(merge(stone), kit.stone('#d9cbae'));
  const roofs = new THREE.Mesh(merge(tiles), kit.plain('#a44a2f', 0, 0.85));
  for (const m of [street, roofs]) m.castShadow = m.receiveShadow = true;
  // On phones, a five-sided shaft and a flared capital without the plinth and abacus boxes (26 triangles, not 64).
  const column = PHONE ? merge([new THREE.CylinderGeometry(R * 0.9, R, COL - 0.5, 5, 1, true).translate(0, (COL - 0.5) / 2, 0),
    new THREE.CylinderGeometry(R * 1.6, R * 0.9, 0.5, 4, 1).rotateY(Math.PI / 4).translate(0, COL - 0.25, 0)].map(g => finish(g)))
    : kit.column(COL, R, { segments: 10 });
  const colonnade = kit.colonnade(column, columns, kit.stone('#e9e6df'));
  colonnade.geometry.attributes.ground.array.fill(0); // each column rises from its own foot, not the anchor's
  colonnade.userData.noShadow = true;
  group.add(Object.assign(street, { name: 'street' }), Object.assign(roofs, { name: 'roofs' }), Object.assign(colonnade, { name: 'columns' }));
  return { group, anchor: ANCHOR, heading: 0, base };
}
