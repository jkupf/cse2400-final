// The Citadel (relation/136164), after docs/research/mamluk.md §6: the Mamluk rebuilding of 1310 on the Herodian
// north-east tower, whose base, about 22 × 18 m, still stands about 20 m in 16 courses of Herodian ashlar, raised
// further in smaller masonry (whether it was Phasael or Hippicus is disputed: Warren and Conder argued Phasael, Geva
// favours Hippicus). The curtain follows the OSM outline; the east entrance is a gatehouse and a bridge; the early
// Islamic round tower (10 m across) stands in the court as a low ruin. Heights, the towers' sites and the ruin's
// height are [est.], from the Commons photos (0790, 2019). The moat isn't modelled (the terrain is one mesh). The
// Ottoman minaret is citadel-minaret.js, an ottoman-era piece on this module's south-west tower.
// Where the outline runs with the city wall (way/511655207, built by walls.js in the ottoman group, 2.5 m thick on that
// line), the curtain stands 1.5 m inside it, so the two never share a face.
// Model frame: x east, z south (heading 0), from ANCHOR, y = 0 at the terrain there (the court).
import * as THREE from 'three';

export const ANCHOR = [35.2281192, 31.7760374]; // scene (-689, 228)
const AX = -689, AZ = 228;
export const SW_TOWER = { x: -722 - AX, z: 266 - AZ, half: 5.5, top: 16 }; // [est.], under the Ottoman minaret
const PHONE = matchMedia('(pointer: coarse)').matches;

// The OSM outline (scene metres), without its closing point and the vertices within 2 m of the last kept one.
const OUTLINE = [[-664.5, 233.3], [-675.6, 233.3], [-676.4, 246.3], [-677.2, 252.7], [-679.5, 252.7], [-680.4, 255.6],
  [-685.4, 258.4], [-686.6, 263.9], [-688.7, 263.7], [-690.7, 267.1], [-706.5, 263.7], [-707.7, 269.5], [-708.1, 272.0],
  [-711.7, 278.8], [-713.8, 283.0], [-720.1, 276.9], [-736.4, 273.7], [-734.1, 245.1], [-723.7, 245.9], [-716.9, 200.2],
  [-732.6, 188.6], [-724.2, 176.0], [-713.0, 182.1], [-694.0, 173.8], [-675.7, 165.8], [-669.0, 181.8], [-665.0, 180.0],
  [-664.1, 182.5], [-654.6, 177.5], [-649.4, 188.3], [-648.8, 195.0], [-661.9, 199.9], [-663.0, 222.4]];

const CURTAIN = 12, TOWER = 16, INSET = 1.5, THICK = 3; // [est.]

// The ring offset inward by d, mitred (clamped at 3 d so short edges don't spike).
function offset(ring, d) {
  const n = ring.length, area = ring.reduce((t, [x, z], i) => t + x * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * z, 0);
  const s = area > 0 ? 1 : -1; // inward is to the left of travel for a clockwise ring in x-east, z-south
  const nrm = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return [-dz / l * s, dx / l * s]; };
  return ring.map((p, i) => {
    const n1 = nrm(ring[(i + n - 1) % n], p), n2 = nrm(p, ring[(i + 1) % n]);
    let mx = n1[0] + n2[0], mz = n1[1] + n2[1];
    const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const k = Math.min(3 * d, d / Math.max(0.2, mx * n1[0] + mz * n1[1]));
    return [p[0] + mx * k, p[1] + mz * k];
  });
}

export function build(kit) {
  const { finish, merge, archWall } = kit;
  const ring = OUTLINE.map(([x, z]) => [x - AX, z - AZ]);
  let low = Infinity;
  for (const [x, z] of [...ring, [29, -17], [43, -17]]) low = Math.min(low, kit.heightAt(x + AX, z + AZ)); // the outline, the gatehouse and bridge
  const G = low - kit.heightAt(AX, AZ) - 1; // one ground for every piece: the rise is a uniform scale
  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const parts = { stone: [], herod: [], dark: [] };

  // The curtain: outer and inner faces and the wall-walk, as quads between the two offset rings.
  const outer = offset(ring, INSET), inner = offset(ring, INSET + THICK), pos = [];
  const area = ring.reduce((t, [x, z], i) => t + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * z, 0);
  const quad = (a, b, c, d) => pos.push(...(area > 0 ? [...a, ...c, ...b, ...a, ...d, ...c] : [...a, ...b, ...c, ...a, ...c, ...d])); // faces outward either way round
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length, [o0, o1, i0, i1] = [outer[i], outer[j], inner[i], inner[j]];
    quad([o0[0], G, o0[1]], [o1[0], G, o1[1]], [o1[0], CURTAIN, o1[1]], [o0[0], CURTAIN, o0[1]]);
    quad([i1[0], G, i1[1]], [i0[0], G, i0[1]], [i0[0], CURTAIN, i0[1]], [i1[0], CURTAIN, i1[1]]);
    quad([o0[0], CURTAIN, o0[1]], [o1[0], CURTAIN, o1[1]], [i1[0], CURTAIN, i1[1]], [i0[0], CURTAIN, i0[1]]);
    // Merlons on the outer edge, about 1.1 m wide every 2 m [est.].
    const len = Math.hypot(o1[0] - o0[0], o1[1] - o0[1]), dx = (o1[0] - o0[0]) / len, dz = (o1[1] - o0[1]) / len, s = area > 0 ? 1 : -1;
    for (let t = 1; t < len - 0.6; t += 2) {
      parts.stone.push(finish(new THREE.BoxGeometry(1.1, 1.2, 0.6)).rotateY(Math.atan2(-dz, dx)).translate(o0[0] + dx * t - dz * s * 0.3, CURTAIN + 0.6, o0[1] + dz * t + dx * s * 0.3));
    }
  }
  const curtain = new THREE.BufferGeometry();
  curtain.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  curtain.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  curtain.computeVertexNormals();
  parts.stone.push(finish(curtain));

  // Towers: the north-west bastion as OSM draws it, pulled in toward its centre, and the south-west tower.
  const bastion = [[-716.9, 200.2], [-732.6, 188.6], [-724.2, 176.0], [-713.0, 182.1]].map(([x, z]) => [x - AX, z - AZ]);
  const [cx, cz] = bastion.reduce(([a, b], [x, z]) => [a + x / 4, b + z / 4], [0, 0]);
  const shape = new THREE.Shape(bastion.map(([x, z]) => new THREE.Vector2(cx + (x - cx) * 0.78, -(cz + (z - cz) * 0.78))));
  parts.stone.push(finish(new THREE.ExtrudeGeometry(shape, { depth: TOWER - G, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, G, 0)));
  const T = SW_TOWER;
  parts.stone.push(box(T.x - T.half, T.x + T.half, G, T.top, T.z - T.half, T.z + T.half));
  for (const [x, z, w, d] of [[T.x, T.z - T.half, 2 * T.half, 0.6], [T.x, T.z + T.half, 2 * T.half, 0.6], [T.x - T.half, T.z, 0.6, 2 * T.half], [T.x + T.half, T.z, 0.6, 2 * T.half]]) {
    parts.stone.push(box(x - w / 2 - 0.2, x + w / 2 + 0.2, T.top - 2.4, T.top, z - d / 2 - 0.2, z + d / 2 + 0.2)); // a corbelled parapet band
  }

  // The Herodian tower: 18 m east–west by 22 m north–south over the OSM bump at the north-east corner [est. site],
  // 20 m of drafted ashlar from its foot, then 6 m of later masonry with box machicolations and merlons.
  const [px, pz, W, D] = [-657 - AX, 189 - AZ, 18, 22], foot = kit.heightAt(-657, 189) - kit.heightAt(AX, AZ), H = foot + 20;
  for (const [w, turn, off] of [[W, 0, D / 2], [W, Math.PI, D / 2], [D, Math.PI / 2, W / 2], [D, -Math.PI / 2, W / 2]]) {
    parts.herod.push(archWall(w, H - G, 1.2).translate(0, G, off - 0.6).rotateY(turn).translate(px, 0, pz));
  }
  parts.stone.push(box(px - W / 2 + 0.4, px + W / 2 - 0.4, G, H + 6, pz - D / 2 + 0.4, pz + D / 2 - 0.4)); // the later masonry, set in from the ashlar
  for (const [x, z, w, d] of [[px, pz - D / 2 + 0.2, 6, 1.6], [px, pz + D / 2 - 0.2, 6, 1.6], [px - W / 2 + 0.2, pz, 1.6, 6], [px + W / 2 - 0.2, pz, 1.6, 6]]) {
    parts.stone.push(box(x - w / 2, x + w / 2, H + 2, H + 4.5, z - d / 2, z + d / 2)); // machicolations
    parts.dark.push(box(x - w / 2 + 0.6, x + w / 2 - 0.6, H + 1.7, H + 2.05, z - d / 2 + 0.3, z + d / 2 - 0.3));
  }
  for (let k = 0; k < (W - 1) / 2; k++) for (const z of [pz - D / 2 + 0.7, pz + D / 2 - 0.7]) parts.stone.push(box(px - W / 2 + 1 + 2 * k, px - W / 2 + 2.1 + 2 * k, H + 6, H + 7.2, z - 0.3, z + 0.3));
  for (let k = 0; k < (D - 1) / 2; k++) for (const x of [px - W / 2 + 0.7, px + W / 2 - 0.7]) parts.stone.push(box(x - 0.3, x + 0.3, H + 6, H + 7.2, pz - D / 2 + 1 + 2 * k, pz - D / 2 + 2.1 + 2 * k));

  // The east entrance: a gatehouse standing out from the curtain, its pointed archway, and the bridge in front.
  const [gx, gz] = [-660 - AX, 211 - AZ];
  parts.stone.push(box(gx - 4, gx + 4, G, 13, gz - 5, gz + 5));
  parts.dark.push(finish(new THREE.ExtrudeGeometry(new THREE.Shape(kit.archPoints(3, 3, 1.8, 6)), { depth: 0.1, bevelEnabled: false, curveSegments: 1 }).rotateY(Math.PI / 2).translate(gx + 4.02, 0, gz)));
  parts.stone.push(box(gx + 4, gx + 14, G, 0.4, gz - 2, gz + 2));

  // The early Islamic round tower (way/1392276721), 10 m across with 4 m walls: a low ring of ruin [est. 3 m].
  const rt = new THREE.Shape(), [rx, rz] = [-680.2 - AX, 204.4 - AZ];
  rt.absarc(0, 0, 5, 0, Math.PI * 2, false);
  rt.holes.push(new THREE.Path().absarc(0, 0, 1, 0, Math.PI * 2, true));
  parts.stone.push(finish(new THREE.ExtrudeGeometry(rt, { depth: 3 - G, bevelEnabled: false, curveSegments: PHONE ? 6 : 12 }).rotateX(-Math.PI / 2).translate(rx, G, rz)));

  const mats = { stone: kit.stone('#bba88a'), herod: kit.drafted(), dark: kit.plain('#2b2620', 0, 1) }; // [est.] tan from the 2019 photo
  const group = new THREE.Group();
  for (const [name, geos] of Object.entries(parts)) {
    const geo = merge(geos);
    geo.attributes.ground.array.fill(G);
    const m = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name === 'dark';
    group.add(m);
  }
  return { group, anchor: ANCHOR, heading: 0 };
}
