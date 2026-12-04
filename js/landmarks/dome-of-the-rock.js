// The Dome of the Rock (691–92), after docs/research/early-islamic.md §1: Creswell's octagon and wall, Dehio's section
// for the drum and the outer dome, photo-derived zones up the wall face.
// Model frame: centred on the building, door faces on the axes (N -z, E +x, S +z, W -x). Heading 351 turns them to
// the Haram's skew, so the corners land at azimuth 13.5° + 45°k, as in the brief's vertex list. The model stands on the
// upper platform: its base is the court (kit.platformTop) and every piece is built UP metres higher, so a rise squashes
// it to the slab's foot along with the slab.
import * as THREE from 'three';
import { UPPER_PLATFORM } from '../geo.js';
import { rand } from './kit.js';

const PHONE = matchMedia('(pointer: coarse)').matches;
const UP = UPPER_PLATFORM.height;
const SIDE = 20.59, APO = SIDE / 2 / Math.tan(Math.PI / 8), BAY = SIDE / 7; // 24.85 m to each face; 7 bays of 2.94 m
const DADO = 4.3, WALL = 9.5, TOP = 12.1; // marble dado to 4.3, tiled arcade zone to 9.5, parapet to 12.1
const ROOF = 13.3, CORNICE = 19.4, DRUM = 11.25, R0 = 11.29; // roof meets drum; drum outer radius; dome springing radius
// The outer dome, [height / R0, radius / R0] from the springing to the apex (Dehio, the brief's table).
const PROFILE = [[0, 1], [0.093, 0.998], [0.186, 0.991], [0.278, 0.977], [0.371, 0.954], [0.464, 0.923], [0.557, 0.886],
  [0.65, 0.838], [0.742, 0.775], [0.835, 0.701], [0.928, 0.608], [1.021, 0.485], [1.067, 0.408], [1.114, 0.313],
  [1.16, 0.193], [1.183, 0.109], [1.19, 0]];
const APEX = CORNICE + 1.19 * R0; // 32.8 m; the brief's stack gives 33.5 ± 1

// A piece built facing +z (x along the face, y up from the floor, its outer surface at z = 0), turned onto the face
// whose outward normal is at azimuth az (degrees, model frame) at distance d from the centre, and lifted onto the platform.
// Remaps a piece's uv y (v, in metres from its foot) to another part of its texture.
function uvY(geo, f) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, f(uv.getY(i)));
  return geo;
}
function place(geo, az, d) {
  const a = THREE.MathUtils.degToRad(az);
  return geo.rotateY(Math.PI - a).translate(d * Math.sin(a), UP, -d * Math.cos(a));
}
// A face-frame point [x, y, z] in the same turn, for the column instances.
function at(az, d, [x, y, z]) {
  const v = new THREE.Vector3(x, y, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI - THREE.MathUtils.degToRad(az));
  const a = THREE.MathUtils.degToRad(az);
  return [v.x + d * Math.sin(a), v.y + UP, v.z - d * Math.cos(a)];
}

export function build(kit) {
  const { finish, merge, archWall } = kit;
  const box = (w, h, d, x, y, z) => finish(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z)); // y from its foot
  const parts = { marble: [], zone: [], dark: [], band: [], frieze: [], roof: [], dome: [], crescent: [], cross: [] };
  const columns = [];

  // The octagon: eight faces, the door faces (N, E, S, W) at k even.
  for (let k = 0; k < 8; k++) {
    const az = k * 45, door = k % 2 === 0, face = { marble: [], zone: [], dark: [], band: [], frieze: [] };
    const miter = p => SIDE + 2 * p * Math.tan(Math.PI / 8); // a piece standing p proud meets its neighbour at the corner
    face.marble.push(box(miter(0.12), 0.5, 0.6, 0, 0, -0.18)); // plinth and step
    if (door) { // the dado either side of a 2.6 × 3.7 m door [est.], and the lintel over it
      const w = (SIDE - 2.6) / 2;
      face.marble.push(box(w, DADO - 0.5, 0.6, -(SIDE - w) / 2, 0.5, -0.3), box(w, DADO - 0.5, 0.6, (SIDE - w) / 2, 0.5, -0.3),
        box(2.6, DADO - 4.2, 0.6, 0, 4.2, -0.3));
      face.dark.push(box(2.6, 3.7, 0.1, 0, 0.5, -0.45)); // the doors
    } else face.marble.push(box(SIDE, DADO - 0.5, 0.6, 0, 0.5, -0.3));
    for (let b = 1; b < 7; b++) face.marble.push(box(0.22, DADO - 0.6, 0.05, (b - 3.5) * BAY, 0.5, 0.025)); // pilaster strips
    face.marble.push(box(miter(0.08), 0.14, 0.1, 0, DADO - 0.14, 0.03)); // the dado's top moulding
    // The arcade zone: seven slightly pointed arches, 1.8 × 3.4 m, set 0.35 m deep (Creswell: the end bays blind, and
    // the door bay here too, so 5 windows on the diagonal faces and 4 on the door faces, 36 in all).
    face.zone.push(archWall(SIDE, WALL - DADO, 0.35, Array.from({ length: 7 }, (_, j) => ({ x: (j - 3) * BAY, w: 1.8, spring: 2.4, rise: 1, sill: 0.45 })))
      .translate(0, DADO, -0.175));
    for (const j of door ? [0, 3, 6] : [0, 6]) face.zone.push(archWall(2.1, 3.6, 0.05).translate((j - 3) * BAY, DADO + 0.4, -0.22)); // blind bays, tiled
    face.dark.push(box(SIDE - 0.4, WALL - DADO - 0.4, 0.1, 0, DADO + 0.2, -0.42)); // the window grilles, read dark
    // The parapet, with the cobalt inscription band (Ottoman tiles only) and a thin coping.
    face.zone.push(uvY(archWall(SIDE, TOP - WALL, 0.5), v => (WALL - DADO) * (0.72 + 0.28 * v / (TOP - WALL))).translate(0, WALL, -0.25)); // the mosaic's scroll frieze, stretched
    face.band.push(archWall(miter(0.03), 0.95, 0.03).translate(0, 10.6, 0.015));
    face.frieze.push(archWall(miter(0.02), WALL - 8.25, 0.02).translate(0, 8.25, 0.01)); // the white diamond band and floral frieze
    face.marble.push(box(miter(0.06), 0.15, 0.62, 0, TOP, -0.25));
    // The porches [est.: only the south one is in the brief's photos with its size]: south, a flat-roofed colonnade of
    // four pairs of columns about 9.6 × 3.4 m, with a raised tiled arch over the door; the others a shallow porch of two
    // columns under a tiled arched hood, as in WAT 6443.
    if (k === 4) {
      for (const x of [-4.2, -1.7, 1.7, 4.2]) for (const z of [1.1, 3]) columns.push(at(az, APO, [x, 0, z]));
      face.marble.push(box(9.8, 0.4, 3.5, 0, 4, 1.75));
      face.zone.push(archWall(3.9, 2.4, 0.5, [{ x: 0, w: 3, spring: 0, rise: 1.6 }]).translate(0, 4, 3.25));
    } else if (door) {
      for (const x of [-1.75, 1.75]) columns.push(at(az, APO, [x, 0, 1.2]));
      face.marble.push(box(4.1, 0.4, 1.5, 0, 3.9, 0.75));
      face.zone.push(archWall(4.1, 2.1, 1.5, [{ x: 0, w: 3, spring: 0, rise: 1.5 }]).translate(0, 4.3, 0.75));
    }
    for (const [name, geos] of Object.entries(face)) parts[name].push(...geos.map(g => place(g, az, APO)));
  }

  // The ambulatory roof: a lead lean-to sloping 12° from behind the parapet up to the drum at 13.3 m (Dehio).
  const lo = APO - 0.5, hi = DRUM + 0.1, cos8 = Math.cos(Math.PI / 8), foot = ROOF - (lo - hi) * Math.tan(THREE.MathUtils.degToRad(12));
  parts.roof.push(finish(new THREE.CylinderGeometry(hi / cos8, lo / cos8, ROOF - foot, 8, 1, true, Math.PI / 8).translate(0, UP + (ROOF + foot) / 2, 0)));

  // The drum: 16 tiled faces, each with a window [est. 1.3 × 2.75 m], from behind the roof to the cornice; the dark
  // core shows through the windows. The band under the cornice is the Ottoman inscription.
  const dw = 2 * DRUM * Math.tan(Math.PI / 16) + 0.02;
  for (let k = 0; k < 16; k++) {
    parts.zone.push(place(archWall(dw, CORNICE - ROOF + 0.4, 0.4, [{ x: 0, w: 1.3, spring: 2, rise: 0.75, sill: 1.7 }]).translate(0, ROOF - 0.4, -0.2), k * 22.5, DRUM));
    parts.band.push(place(archWall(dw, 0.6, 0.03).translate(0, CORNICE - 0.85, 0.015), k * 22.5, DRUM));
  }
  parts.dark.push(finish(new THREE.CylinderGeometry(DRUM - 0.45, DRUM - 0.45, CORNICE - ROOF + 0.4, 16, 1, true).translate(0, UP + (ROOF + CORNICE - 0.4) / 2, 0)));

  // The gilded cornice ring, projecting about 1.1 m beyond the dome's foot (24.8 m across), then the outer dome lathed
  // from the profile, resampled evenly along its curve so the plates' courses come out even.
  const seg = PHONE ? 48 : 96;
  parts.dome.push(finish(new THREE.CylinderGeometry(12.4, DRUM, 0.55, seg, 1, true).translate(0, UP + CORNICE - 0.1, 0)),
    finish(new THREE.RingGeometry(R0 - 0.1, 12.4, seg).rotateX(-Math.PI / 2).translate(0, UP + CORNICE + 0.175, 0)));
  const curve = new THREE.SplineCurve(PROFILE.map(([h, r]) => new THREE.Vector2(r, h)));
  parts.dome.push(kit.dome(curve.getSpacedPoints(PHONE ? 24 : 40).map(p => [p.y, p.x]), R0, { segments: seg }).translate(0, UP + CORNICE, 0));

  // The finial (about 4.5–5 m, to ~37.5 m): three gilt bulbs and a near-closed crescent, its horns up. At Crusader
  // stops, a gilded ball and cross in its place (the plan's era states).
  const stem = [[0.5, 0], [0.42, 0.2], [0.25, 0.45], [0.55, 0.85], [0.25, 1.25], [0.18, 1.45], [0.45, 1.8], [0.18, 2.15],
    [0.14, 2.3], [0.34, 2.6], [0.12, 2.9], [0.08, 3.2], [0, 3.25]].map(([r, h]) => new THREE.Vector2(r, h));
  parts.crescent.push(finish(new THREE.LatheGeometry(stem, 12).translate(0, UP + APEX - 0.1, 0)),
    finish(new THREE.TorusGeometry(0.7, 0.12, 6, 18, 1.6 * Math.PI).rotateZ(0.7 * Math.PI).translate(0, UP + APEX + 3.75, 0)));
  parts.cross.push(finish(new THREE.CylinderGeometry(0.2, 0.45, 0.9, 10).translate(0, UP + APEX + 0.35, 0)),
    finish(new THREE.SphereGeometry(0.6, 12, 8).translate(0, UP + APEX + 1.3, 0)),
    box(0.22, 2.6, 0.22, 0, UP + APEX + 1.8, 0), box(1.4, 0.22, 0.22, 0, UP + APEX + 3.4, 0));

  // Materials. The mosaic's palette is [est.]: the exterior's glass mosaic does not survive (the brief), so it follows
  // the green, turquoise and gold of the surviving interior mosaics.
  const marble = kit.plain('#e6e2d8', 0, 0.4); // the brief's #dcd8ce, a shade lighter: the noon sun grazes the walls
  const mosaic = kit.painted(paintMosaic, { w: 256, h: 448, repeat: [BAY, WALL - DADO], roughness: 0.35 }); // one bay by the arcade zone
  const glaze = kit.glaze();
  const gold = plated(kit.gold()), blackLead = plated(kit.lead('#47464a')); // blackened lead [est. colour]
  const mats = { marble, zone: mosaic, dark: kit.plain('#1c232c', 0, 0.85), roof: kit.lead(), dome: gold,
    band: kit.painted(paintInscription, { w: 512, h: 128, repeat: [4, 0.95], roughness: 0.25 }),
    frieze: kit.painted(paintFrieze, { w: 256, h: 216, repeat: [BAY / 2, WALL - 8.25], roughness: 0.25 }), crescent: kit.gold(), cross: kit.gold() };
  const group = new THREE.Group(), mesh = {};
  for (const [name, geos] of Object.entries(parts)) {
    mesh[name] = new THREE.Mesh(merge(geos), mats[name]);
    mesh[name].name = name;
    mesh[name].userData.noShadow = ['dark', 'band', 'frieze', 'crescent', 'cross'].includes(name); // flush or inside: no shadow worth a pass
    group.add(mesh[name]);
  }
  const cols = kit.colonnade(kit.column(4, 0.22), columns, marble);
  cols.name = 'columns';
  cols.userData.noShadow = true;
  group.add(cols);

  // Era states. Early Islamic and Mamluk: marble dado, glass mosaic above, a gilded dome. Crusader: the same with a
  // gilded ball and cross on the dome (Theoderich, c. 1172: "a great ball with a gilded cross above it", Fordham
  // sourcebook; replaced by the crescent on 2 October 1187, Wikipedia; via docs/research/crusader.md §5; sizes [est.]).
  // Ottoman: Suleiman's tiles (1545–52) and the blackened lead that covered the
  // dome until 1959, since this chapter ends in 1917. Today (the map): the tiles, with the dome gilded again, in
  // aluminium-bronze in 1959–64 and in gold-plated copper in 1993–94 (rhc.jo, the Hashemite restorations; docs/research/today.md).
  // Any other id (the stops before it stands) keeps the default.
  function setEra(era) {
    const ottoman = era === 'ottoman' || era === 'today'; // today: the tiles (renewed 1960s) under a gilded dome again
    mesh.zone.material = ottoman ? glaze : mosaic;
    mesh.band.visible = mesh.frieze.visible = ottoman;
    mesh.dome.material = era === 'ottoman' ? blackLead : gold;
    mesh.crescent.visible = era !== 'crusader';
    mesh.cross.visible = era === 'crusader';
  }
  setEra('early-islamic');

  return { group, anchor: [35.23529538474411, 31.778017676859054], heading: 351, base: kit.platformTop, setEra }; // scene (-9.9, 9.1)
}

// The gilded plates, about 80 round the base and 18 courses, each with its own shade and roughness (0.25–0.4) and dark
// seams between them, on the lathe's 0–1 uv: a colour map that darkens the seams and a roughness map.
function plated(m) {
  const cols = 80, rows = 18, w = 1024, h = 512, cw = w / cols, rh = h / rows;
  const sheet = (fill, seam) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    const r = rand(11);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      g.fillStyle = fill(r());
      g.fillRect(i * cw, j * rh, cw, rh);
    }
    g.fillStyle = seam;
    for (let i = 0; i < cols; i++) g.fillRect(i * cw, 0, 1.5, h);
    for (let j = 0; j < rows; j++) g.fillRect(0, j * rh, w, 1.5);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  };
  const grey = v => `rgb(${v},${v},${v})`;
  m.map = sheet(u => grey(Math.round(255 * (0.88 + 0.12 * u))), grey(120));
  m.map.colorSpace = THREE.SRGBColorSpace;
  m.roughnessMap = sheet(u => grey(Math.round(255 * (0.25 + 0.15 * u))), grey(150));
  m.roughness = 1;
  return m;
}

// Glass mosaic, one bay (2.94 m) by the arcade zone (5.2 m), so its motifs sit with the arches: the arches fall on the
// canvas's side edges, and a candelabrum tree stands on each pier between them, under a green scroll frieze. Gold
// ground of jittered tesserae. Canvas row 0 is the top.
function paintMosaic(g, w, h) {
  const r = rand(5);
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
    const k = 0.9 + 0.2 * r();
    g.fillStyle = `rgb(${Math.min(255, Math.round(226 * k))},${Math.round(190 * k)},${Math.round(104 * k)})`;
    g.fillRect(x, y, 4, 4);
  }
  const stroke = (width, color, pts) => {
    g.beginPath();
    pts.forEach(([x, y]) => g.lineTo(x, y));
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
  };
  const leaf = (x, y, rx, ry, a, color) => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, a, 0, 2 * Math.PI);
    g.fillStyle = color;
    g.fill();
  };
  // The frieze over the arches (top 28 %): a green band carrying a gold scroll, between turquoise rules.
  const top = h * 0.28;
  g.fillStyle = '#2b5e3e';
  g.fillRect(0, 0, w, top);
  g.fillStyle = '#2fa3c0';
  g.fillRect(0, top - 6, w, 6);
  g.fillRect(0, 0, w, 4);
  const wave = x => top / 2 + top * 0.22 * Math.sin(4 * Math.PI * x / w);
  stroke(7, '#e2bf6a', Array.from({ length: w / 4 + 5 }, (_, i) => [i * 4 - 8, wave(i * 4 - 8)]));
  for (let i = 0; i < 4; i++) leaf(w * (i + 0.25) / 4, wave(w * (i + 0.25) / 4) + (i % 2 ? 14 : -14), 10, 5, 0.5, '#e8e4d8');
  // The tree on the pier (centre), from a vase at the foot to a crown under the frieze.
  const cx = w / 2, foot = h * 0.93, crown = h * 0.36;
  stroke(9, '#2b5e3e', [[cx, foot], [cx, crown]]);
  for (let i = 0; i < 4; i++) {
    const y = foot - (foot - crown) * (i + 0.7) / 4.5, s = 1 - i * 0.15;
    for (const side of [-1, 1]) {
      stroke(6, '#2b5e3e', Array.from({ length: 12 }, (_, k) => { const a = k / 11 * 1.6 * Math.PI; return [cx + side * (22 * s + 16 * s * Math.sin(a)), y - 18 * s * (1 - Math.cos(a)) / 2]; }));
      leaf(cx + side * 40 * s, y - 6, 15 * s, 7 * s, side * 0.5, '#1f7a50');
      leaf(cx + side * 40 * s, y - 6, 6 * s, 3 * s, side * 0.5, '#2fa3c0');
    }
  }
  leaf(cx, crown, 22, 14, 0, '#1f7a50');
  leaf(cx, crown, 9, 6, 0, '#e8e4d8');
  g.beginPath(); // the vase
  g.moveTo(cx - 16, h * 0.98); g.quadraticCurveTo(cx - 30, foot - 10, cx - 8, foot - 22); g.lineTo(cx + 8, foot - 22);
  g.quadraticCurveTo(cx + 30, foot - 10, cx + 16, h * 0.98); g.closePath();
  g.fillStyle = '#2fa3c0';
  g.fill();
  g.fillStyle = '#2b5e3e'; // the dado's top border
  g.fillRect(0, h * 0.98, w, h * 0.02);
  for (let i = 0; i < 40; i++) { // mother-of-pearl and turquoise drops in the ground
    g.fillStyle = i % 2 ? '#f0ece0' : '#2fa3c0';
    g.fillRect(Math.floor(r() * w / 4) * 4, Math.floor(top / 4 + r() * (h - top) / 4) * 4, 4, 4);
  }
}

// The Ottoman tiles' horizontal bands over the windows (8.25–9.5 m): a white band of small cobalt diamonds, a turquoise
// rod course, and a yellow-and-green floral frieze. Half a bay wide. Canvas row 0 is the top.
function paintFrieze(g, w, h) {
  const split = h * (1 - 0.55 / 1.25); // the white band is the lower 0.55 m
  g.fillStyle = '#d9c14a';
  g.fillRect(0, 0, w, split);
  for (let x = 0; x < w; x += w / 4) { // floral: a green rosette and two leaves per quarter
    g.fillStyle = '#1f7a50';
    g.beginPath(); g.arc(x + w / 8, split / 2, split * 0.28, 0, 2 * Math.PI); g.fill();
    g.fillStyle = '#1f2f8f';
    g.beginPath(); g.arc(x + w / 8, split / 2, split * 0.12, 0, 2 * Math.PI); g.fill();
    g.fillStyle = '#1f7a50';
    g.beginPath(); g.ellipse(x, split / 2, w / 20, split * 0.12, 0.6, 0, 2 * Math.PI); g.fill();
  }
  g.fillStyle = '#2fa3c0';
  g.fillRect(0, split - 10, w, 10);
  g.fillStyle = '#f0efe8';
  g.fillRect(0, split, w, h - split);
  g.fillStyle = '#1f2f8f';
  const d = (h - split) * 0.3;
  for (let x = w / 16; x < w; x += w / 8) {
    const cy = (split + h) / 2;
    g.beginPath(); g.moveTo(x, cy - d); g.lineTo(x + d, cy); g.lineTo(x, cy + d); g.lineTo(x - d, cy); g.closePath(); g.fill();
  }
}

// The parapet's inscription band: white strokes on cobalt between turquoise rules. Abstract strokes standing in for the
// thuluth at a distance, not text.
function paintInscription(g, w, h) {
  g.fillStyle = '#1f2f8f';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#2fa3c0';
  g.fillRect(0, 0, w, 8);
  g.fillRect(0, h - 8, w, 8);
  const r = rand(3);
  g.strokeStyle = '#f0efe8';
  g.lineCap = 'round';
  const base = h * 0.74;
  for (let x = 10; x < w - 10; x += 8 + r() * 10) {
    g.lineWidth = 3 + r() * 2;
    g.beginPath();
    if (r() < 0.45) { g.moveTo(x, base); g.lineTo(x + 2, base - h * (0.3 + 0.35 * r())); } // upright letters
    else { g.moveTo(x - 6, base - 6); g.quadraticCurveTo(x, base + 10, x + 10, base - 4); } // the ligatures on the line
    g.stroke();
  }
}
