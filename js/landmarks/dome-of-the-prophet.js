// The Dome of the Prophet (Qubbat al-Nabi), rebuilt in 1538–39 under Suleiman, after docs/research/ottoman.md §4: an
// open octagon of eight grey marble columns carrying pointed arches in red, black and white stone, under a hemispherical
// dome covered in sheet lead; no walls. Size [est. in the brief]: about 5 m across and 7 m tall. Heights within that
// [est.], scaled from Commons "Jerusalem-2013-Temple Mount-Dome of the Prophet": capitals at 3.1 m, the arches' crowns
// at 4.2, the eave at 4.75, a dome 4 m across rising to 7 m, and its finial to 7.8.
// Model frame: the Haram's skew (heading 351), centred on the pavilion; y = 0 the lower court, UP the upper platform's
// top. Anchored at its OSM footprint (way/291836680), scene (-34.6, -11.6), about 9 m from the brief's point.
import * as THREE from 'three';
import { UPPER_PLATFORM } from '../geo.js';

const PHONE = matchMedia('(pointer: coarse)').matches;
const UP = UPPER_PLATFORM.height;
const R = 2.5, N = 8, COL = 3.1, CROWN = 4.2, EAVE = 4.75, DOME_R = 2, TOP = 7;
const RED = '#C27A68', BLACK = '#2E2B28', CREAM = '#E3D3BC'; // the Mamluk brief's ablaq colours (as bab-al-qattanin.js)

export function build(kit) {
  const { finish, merge, archWall } = kit;
  const side = 2 * R * Math.sin(Math.PI / N), apo = R * Math.cos(Math.PI / N), W = side + 0.1, H = EAVE - COL;
  const span = side - 0.3, rise = CROWN - COL;
  // A face built facing +z, turned to face azimuth a (model frame: 0 north) at d from the centre; one face to the north.
  const put = (geo, a, d) => geo.rotateY(Math.PI - a).translate(d * Math.sin(a), UP, -d * Math.cos(a));
  const faces = [], cols = [];
  for (let k = 0; k < N; k++) {
    const a = 2 * Math.PI * k / N, c = a + Math.PI / N;
    const face = archWall(W, H, 0.35, [{ x: 0, w: span, spring: 0, rise }]);
    const uv = face.attributes.uv; // shape x runs -W/2…W/2; shift it so the painted arch sits mid-canvas
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + W / 2);
    faces.push(put(face.translate(0, COL, 0), a, apo));
    cols.push([R * Math.sin(c), UP, -R * Math.cos(c)]);
  }
  // The eave: a thin octagonal slab over the arches.
  const lead = [finish(new THREE.CylinderGeometry(R + 0.22, R + 0.22, 0.12, N, 1, false, Math.PI / N).translate(0, UP + EAVE + 0.06, 0))];
  // The dome: a little over a hemisphere (rise 2.25 on a 2 m radius), lathed from its springing at the eave.
  const n = PHONE ? 6 : 9, prof = Array.from({ length: n }, (_, i) => { const e = i / (n - 1) * Math.PI / 2; return [Math.sin(e) * (TOP - EAVE - 0.12) / DOME_R, Math.cos(e)]; });
  lead.push(kit.dome(prof, DOME_R, { segments: 16 }).translate(0, UP + EAVE + 0.12, 0)); // 16 facets read as its lead gores
  const stem = [[0.1, 0], [0.16, 0.15], [0.07, 0.3], [0.12, 0.45], [0.04, 0.6], [0, 0.62]].map(([x, y]) => new THREE.Vector2(x, y));
  const tip = [finish(new THREE.LatheGeometry(stem, 6).translate(0, UP + TOP - 0.03, 0)),
    finish(new THREE.TorusGeometry(0.12, 0.03, 4, 10, 1.6 * Math.PI).rotateZ(0.7 * Math.PI).translate(0, UP + TOP + 0.72, 0))];

  // The arches' paint, on the faces' metre uv: yellow-cream ashlar courses and a ring of voussoirs, red, cream and black.
  const px = 64, w = Math.round(W * px), h = Math.round(H * px);
  const paint = kit.painted((g, cw, ch) => {
    g.fillStyle = '#d4bd93';
    g.fillRect(0, 0, cw, ch);
    g.fillStyle = 'rgba(90,70,45,0.35)';
    for (let y = 0.35; y < H; y += 0.35) g.fillRect(0, ch - y * px, cw, 1);
    const outer = kit.archPoints(span + 0.6, 0, rise + 0.3, 8);
    g.save();
    g.beginPath();
    outer.forEach((p, i) => g[i ? 'lineTo' : 'moveTo']((p.x + W / 2) * px, ch - p.y * px));
    g.clip();
    const n = 11;
    for (let k = 0; k < n; k++) {
      g.fillStyle = [RED, CREAM, BLACK][k % 3];
      g.beginPath();
      g.moveTo(W / 2 * px, ch);
      g.arc(W / 2 * px, ch, cw, Math.PI + Math.PI * k / n, Math.PI + Math.PI * (k + 1) / n);
      g.fill();
    }
    g.restore();
  }, { w, h, repeat: [W, H], roughness: 0.8 });

  const group = new THREE.Group();
  const meshes = { arches: [merge(faces), paint], lead: [merge(lead), kit.lead('#5d6470')], finial: [merge(tip), kit.lead('#8a8476')] };
  for (const [name, [geo, mat]] of Object.entries(meshes)) {
    const m = Object.assign(new THREE.Mesh(geo, mat), { name });
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name === 'finial';
    group.add(m);
  }
  const columns = kit.colonnade(kit.column(COL, 0.13, { segments: PHONE ? 6 : 10 }), cols, kit.plain('#9a9c99', 0, 0.35)); // grey marble
  columns.name = 'columns';
  columns.userData.noShadow = true;
  group.add(columns);
  return { group, anchor: [35.23503435, 31.77820495], heading: 351, base: kit.platformTop };
}
