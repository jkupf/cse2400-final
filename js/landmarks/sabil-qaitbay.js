// The Sabil (fountain) of Qaitbay, 1482, after docs/research/mamluk.md §1: a 4.60 × 4.80 m base 7.65 m tall, then
// (photo A's proportions [est.]) a 2.1 m transition from square to octagon with triangular chamfers rising to points
// and a small round-arched window on each side, a 0.6 m drum with a moulded ring, a 1.9 m ogive dome 3.1 m across
// (about 1.2:1) carved in low-relief arabesque, as a normal map only, and a 1 m bronze finial of stacked balls and a
// crescent facing east–west: 13.28 m in all. The base is mostly cream, with the red in a joggled band over the window
// recesses and pink panels, green grilles on three sides, the door on the east up four semicircular steps, the
// inscription band under the cornice and twisted colonnettes at the corners. It stands on a stepped mastaba.
// Model frame: the Haram's skew (heading 351) at the Sabil's centre, x along azimuth 81° (east), -z north.
import * as THREE from 'three';

const BX = 4.6, BZ = 4.8, BASE = 7.65, ZONE = 2.1, DRUM = 0.6, DOME = 1.9, R = 1.55, FINIAL = 1.0; // brief §1
const MASTABA = [9, 9, 0.6]; // [est.]: the brief gives no size; two 0.3 m steps

export function build(kit) {
  const { finish, merge } = kit, phone = matchMedia('(pointer: coarse)').matches;
  const V = (x, y) => new THREE.Vector2(x, y);
  const box = (w, h, d, x = 0, y = 0, z = 0) => finish(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z));
  const G = -1; // one ground for every piece, under the court
  const M = MASTABA[2], top = M + BASE;
  const parts = { base: [], stone: [], dome: [], dark: [], bronze: [] };

  // The mastaba, in two steps, and the four semicircular steps up to the east door.
  parts.stone.push(box(MASTABA[0], M / 2 - G, MASTABA[1], 0, G), box(MASTABA[0] - 1.2, M / 2, MASTABA[1] - 1.2, 0, M / 2));
  for (let k = 0; k < 4; k++) parts.stone.push(finish(new THREE.CylinderGeometry(1.4 - k * 0.25, 1.4 - k * 0.25, 0.2, 12, 1, false, 0, Math.PI).translate(BX / 2, M + 0.1 + k * 0.2, 0))); // the east half of each disc

  // The base: one box, its faces painted (the east one with the door, the other three with the grille), the cornice
  // and the corner colonnettes.
  const base = box(BX, BASE, BZ, 0, M);
  const uv = base.attributes.uv; // +x (east) face first (six vertices, non-indexed): the right half of the canvas, the rest the left half
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (i < 6 ? 0.5 : 0));
  parts.base.push(base);
  parts.stone.push(box(BX + 0.4, 0.35, BZ + 0.4, 0, top - 0.35)); // the moulded cornice
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) parts.stone.push(finish(new THREE.CylinderGeometry(0.14, 0.14, BASE - 1.2, 6).translate(x * BX / 2, M + (BASE - 1.2) / 2 + 0.2, z * BZ / 2)));

  // The transition: an octagonal prism with its flats to the cardinal points, and at each corner of the square a
  // triangular chamfer rising from the corner to a point on the octagon's diagonal flat; a window on each side.
  const flat = 2.15, Ro = flat / Math.cos(Math.PI / 8);
  parts.stone.push(finish(new THREE.CylinderGeometry(Ro, Ro, ZONE, 8, 1, false, Math.PI / 8).translate(0, top + ZONE / 2, 0)));
  const tri = [];
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + k * Math.PI / 2, c = [Math.SQRT2 * 2.25 * Math.cos(a), Math.SQRT2 * 2.25 * Math.sin(a)];
    const v1 = [Ro * Math.cos(a - Math.PI / 8), Ro * Math.sin(a - Math.PI / 8)], v2 = [Ro * Math.cos(a + Math.PI / 8), Ro * Math.sin(a + Math.PI / 8)];
    const apex = [flat * Math.cos(a), top + ZONE * 0.75, flat * Math.sin(a)];
    tri.push(c[0], top, c[1], apex[0], apex[1], apex[2], v1[0], top, v1[1], c[0], top, c[1], v2[0], top, v2[1], apex[0], apex[1], apex[2],
      c[0], top, c[1], v1[0], top, v1[1], apex[0], apex[1], apex[2], c[0], top, c[1], apex[0], apex[1], apex[2], v2[0], top, v2[1]);
  }
  const chamfers = new THREE.BufferGeometry();
  chamfers.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3));
  chamfers.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(tri.length / 3 * 2), 2));
  chamfers.computeVertexNormals();
  parts.stone.push(finish(chamfers));
  const win = new THREE.Shape(kit.archPoints(0.6, 0.45, 0.3, 4));
  for (let k = 0; k < 4; k++) parts.dark.push(finish(new THREE.ExtrudeGeometry(win, { depth: 0.1, bevelEnabled: false, curveSegments: 1 }).translate(0, top + 0.6, flat - 0.05).rotateY(k * Math.PI / 2)));

  // The drum and its ring, the ogive dome (two-centred, centres 0.25 r inside the springing: rise 1.9 m on 1.55 m),
  // and the finial.
  const drumTop = top + ZONE + DRUM;
  parts.stone.push(finish(new THREE.CylinderGeometry(R + 0.05, R + 0.05, DRUM, phone ? 16 : 24).translate(0, top + ZONE + DRUM / 2, 0)));
  parts.stone.push(finish(new THREE.CylinderGeometry(R + 0.15, R + 0.15, 0.15, phone ? 16 : 24).translate(0, drumTop - 0.1, 0)));
  const c = 0.2515, Rr = 1 + c, a1 = Math.acos(c / Rr), n = phone ? 6 : 10;
  const profile = Array.from({ length: n + 1 }, (_, i) => { const a = a1 * i / n; return [Rr * Math.sin(a), Rr * Math.cos(a) - c]; });
  parts.dome.push(kit.dome(profile, R, { segments: phone ? 16 : 32 }).translate(0, drumTop, 0));
  const tip = drumTop + DOME;
  for (const [y, r] of [[0.12, 0.08], [0.3, 0.13], [0.52, 0.09]]) parts.bronze.push(finish(new THREE.SphereGeometry(r, 8, 6).translate(0, tip + y, 0)));
  parts.bronze.push(finish(new THREE.CylinderGeometry(0.025, 0.04, FINIAL - 0.2, 5).translate(0, tip + (FINIAL - 0.2) / 2, 0)));
  parts.bronze.push(finish(new THREE.TorusGeometry(0.16, 0.035, 4, 10, Math.PI * 1.4).rotateZ(-Math.PI * 0.2).rotateY(Math.PI / 2).translate(0, tip + FINIAL - 0.2, 0))); // in the north–south plane, so it faces east–west

  // The base's face, painted once: cream courses, a pink panel, the window recess with its alternate red courses, the
  // joggled red-and-cream band over it, the green grille (or, on the east, the green door) and the inscription band.
  const CREAM = '#d9ccb9', RED = '#c09080', PINK = '#cf9f8d', GREEN = '#2f5a3a';
  const paint = (g, w, h) => {
    const half = w / 2, sx = half / BZ, sy = h / BASE, Y = y => h - y * sy;
    for (const [x0, door] of [[0, false], [half, true]]) {
      const X = x => x0 + (x + BZ / 2) * sx;
      g.fillStyle = CREAM; g.fillRect(x0, 0, half, h);
      g.strokeStyle = 'rgba(120,105,90,0.35)'; g.lineWidth = 1;
      for (let y = 0.35; y < BASE; y += 0.35) { g.beginPath(); g.moveTo(x0, Y(y)); g.lineTo(x0 + half, Y(y)); g.stroke(); } // courses
      const rx = door ? 0 : -0.4, rw = door ? 1.1 : 1.6; // the recess, the door centred over its steps
      for (let y = 0.6, k = 0; y < 5.2; y += 0.3, k++) { g.fillStyle = k % 2 ? RED : CREAM; g.fillRect(X(rx - rw / 2 - 0.25), Y(y + 0.3), (rw + 0.5) * sx, 0.3 * sy); }
      g.fillStyle = GREEN;
      if (door) g.fillRect(X(rx - 0.45), Y(2.8), 0.9 * sx, 2.2 * sy);
      else {
        g.fillRect(X(rx - 0.65), Y(4.4), 1.3 * sx, 3 * sy);
        g.strokeStyle = '#1c2a20'; g.lineWidth = 2;
        for (let x = rx - 0.65; x <= rx + 0.65; x += 0.16) { g.beginPath(); g.moveTo(X(x), Y(4.4)); g.lineTo(X(x), Y(1.4)); g.stroke(); }
      }
      for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? CREAM : RED; g.beginPath(); const x = rx - 1.1 + k * 0.25; g.moveTo(X(x), Y(5.2)); g.lineTo(X(x + 0.25), Y(5.2)); g.lineTo(X(x + 0.18), Y(5.6)); g.lineTo(X(x + 0.32), Y(5.6)); g.lineTo(X(x + 0.25), Y(5.9)); g.lineTo(X(x), Y(5.9)); g.fill(); } // the joggled band
      if (!door) { g.fillStyle = PINK; g.fillRect(X(1.3), Y(5.6), 0.8 * sx, 1.6 * sy); }
      g.fillStyle = '#bfae96'; g.fillRect(x0, Y(BASE - 0.35), half, 0.7 * sy); // the inscription band
      g.fillStyle = '#8a7a66';
      for (let x = 0.1; x < BZ - 0.1; x += 0.22) g.fillRect(x0 + x * sx, Y(BASE - 0.5), 0.12 * sx, (0.2 + 0.2 * Math.abs(Math.sin(x * 7))) * sy);
    }
  };
  const mats = {
    base: kit.painted(paint, { w: 512, h: 512, repeat: [1, 1] }),
    stone: kit.stone('#d4c8b6'),
    dome: kit.plain('#d8d2ca', 0, 0.8), // the whiter, cooler dome stone (brief, photo A)
    dark: kit.plain('#2b2620', 0, 1),
    bronze: kit.lead('#8c6d3f'),
  };
  if (!phone) mats.dome.normalMap = arabesque(kit.rand);

  const group = new THREE.Group();
  for (const [name, geos] of Object.entries(parts)) {
    const geo = merge(geos);
    geo.attributes.ground.array.fill(G);
    const m = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name === 'dark' || name === 'bronze';
    group.add(m);
  }
  return { group, anchor: [35.2344775, 31.777777], heading: 351, base: kit.platformTop }; // OSM way/291836733, scene (-87.3, 35.7)
}

// The dome's carving as a normal map, from a height field painted on a canvas [est.: a generic arabesque of interlaced
// scrolls, 8 repeats round the dome and 2 up it]. Linear, not sRGB.
function arabesque() {
  const w = 256, h = 256, c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round';
  for (const [x, y, r] of [[64, 64, 52], [192, 64, 52], [128, 192, 52], [0, 192, 52], [256, 192, 52]]) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(x, y, r * 0.45, 0.4, Math.PI * 1.6); g.stroke();
  }
  g.lineWidth = 5;
  for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.bezierCurveTo(k * 64 + 40, 90, k * 64 + 24, 170, k * 64 + 64, 256); g.stroke(); }
  const src = g.getImageData(0, 0, w, h).data, out = g.createImageData(w, h), H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x - 1, y) - H(x + 1, y)) * 2, dy = (H(x, y + 1) - H(x, y - 1)) * 2, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    out.data[i] = (dx / l * 0.5 + 0.5) * 255; out.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; out.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[i + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(8, 2);
  return t;
}
