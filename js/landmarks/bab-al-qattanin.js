// The Cotton Merchants' Gate (Bab al-Qattanin, 1336) and its vaulted market (1329–37), after docs/research/mamluk.md §3,
// §7: a portal block on the Haram's west side, its deep recess under a pointed semi-dome on muqarnas pendentives,
// the hood's voussoirs red and cream with a black keystone, a black-and-cream joggled trefoil and sunburst over the
// door; behind it the 94.5 m market, one pointed barrel vault 5.5 m wide with 6 oculi, west along the OSM street
// (way/291837739) to al-Wad. portal() is shared with ashrafiyya.js.
// Model frame: the Haram's skew (heading 351) from the Dome of the Rock's centre, x along azimuth 81°, z along 171°;
// y = 0 is the court (the platform's top).
import * as THREE from 'three';
import { HARAM_ANCHOR, haramScene } from '../geo.js';

const PHONE = matchMedia('(pointer: coarse)').matches;
const V = (x, y) => new THREE.Vector2(x, y);
export const RED = '#C27A68', BLACK = '#2E2B28', CREAM = '#E3D3BC'; // the brief's ablaq, white-balanced sunlit values

// A Mamluk portal, local frame: x across (centred), y up from the threshold, its face on z = 0 and its recess going
// back to -z. W wide and H tall; a recess `span` wide and span / 2 deep behind a 0.6 m frontispiece; the semi-dome
// (`rise` tall over span) springs at ys on mh of muqarnas pendentives that fill the recess's back corners; the body
// runs back to -deep. back(g, sx, sy, W, ys) paints the recess's back wall on a canvas W metres wide (x from 0, the
// portal's left edge) and H tall (y up from 0), sx, sy pixels a metre; the voussoir ring over the opening is painted
// red and cream round a black keystone, ring metres deep. Returns the stone, ablaq (painted) and hood geometries and
// the two painted materials.
export function portal(kit, { W, H, span, ys, rise, mh, deep, ring = 0.7, back }) {
  const { finish, archPoints } = kit, R = span / 2, T = 0.6, D = T + R, tiers = PHONE ? 3 : 5;
  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const stone = [
    kit.archWall(W, H, T, [{ x: 0, w: span, spring: ys, rise }]).translate(0, 0, -T / 2),
    box(-W / 2, -R, 0, H, -D, -T), box(R, W / 2, 0, H, -D, -T), // the recess's sides
    box(-R, R, ys + rise + 0.02, H, -D, -T), // over the semi-dome
    box(-W / 2, W / 2, 0, H, -deep, -D),
  ];
  // Muqarnas pendentives: in each back corner, tiers of cells on a circle shrinking from the corner (R√2) to the
  // semi-dome's springing (R), each row half a cell offset from the one below.
  const th = mh / tiers;
  for (let t = 0; t < tiers; t++) {
    const rho = R * (Math.SQRT2 - (Math.SQRT2 - 1) * (t + 1) / tiers), a0 = Math.acos(Math.min(1, R / rho)), a1 = Math.PI / 2 - a0;
    const n = Math.max(1, Math.round(rho * (a1 - a0) / 0.45)), deepCell = R * Math.SQRT2 + 0.1 - rho;
    for (const side of [-1, 1]) for (let k = 0; k < n; k++) {
      const a = a0 + (a1 - a0) * (k + 0.5 * (t % 2) + 0.25) / (n + 0.5);
      stone.push(finish(new THREE.BoxGeometry(rho * (a1 - a0) / n * 0.9 + 0.05, th * 0.96, deepCell)
        .translate(0, ys - mh + th * (t + 0.5), -(rho + deepCell / 2)).rotateY(-side * a).translate(0, 0, -T)));
    }
  }
  // The painted faces take shape coordinates as uv in metres, so they're drawn shifted right by W / 2.
  const shifted = pts => new THREE.Shape(pts.map(p => V(p.x + W / 2, p.y)));
  const arc = (w, r) => archPoints(w, ys, r).slice(1, -1);
  const ringShape = shifted([...arc(span + 2 * ring, rise + ring), ...arc(span, rise).reverse()]);
  const ablaq = [
    finish(new THREE.ExtrudeGeometry(ringShape, { depth: 0.1, bevelEnabled: false, curveSegments: 1 }).translate(-W / 2, 0, 0)),
    finish(new THREE.ShapeGeometry(shifted([V(-R, 0), V(R, 0), V(R, ys), V(-R, ys)]))).translate(-W / 2, 0, -D + 0.02),
  ];
  const left = archPoints(span, 0, rise, PHONE ? 5 : 8).slice(1, PHONE ? 7 : 10).map(p => V(-p.x, p.y));
  const hood = [finish(new THREE.LatheGeometry(left, PHONE ? 10 : 18, Math.PI / 2, Math.PI)).translate(0, ys, -T)];
  const px = 256 / W;
  const ablaqM = kit.painted((g, w, h) => {
    g.fillStyle = CREAM;
    g.fillRect(0, 0, w, h);
    const sy = h / H, cx = W / 2 * px, cy = h - ys * sy, n = 17; // voussoirs over the half-turn; the middle one is the keystone
    for (let k = 0; k < n; k++) {
      g.fillStyle = k === (n - 1) / 2 ? BLACK : k % 2 ? CREAM : RED;
      g.beginPath();
      g.moveTo(cx, cy);
      g.arc(cx, cy, w, Math.PI + Math.PI * k / n, Math.PI + Math.PI * (k + 1) / n);
      g.fill();
    }
    g.save();
    g.beginPath();
    g.rect((W / 2 - R) * px, cy, span * px, h - cy);
    g.clip();
    back(g, px, sy, W, ys);
    g.restore();
  }, { w: 256, h: Math.round(256 * H / W), repeat: [W, H], roughness: 0.8 });
  const hoodM = kit.painted((g, w, h) => { // radial courses of the warm yellow semi-dome
    g.fillStyle = '#c9a46e';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(80,60,35,0.45)';
    for (let r = 0; r < 8; r++) {
      g.fillRect(0, r * h / 8, w, 1);
      for (let k = 0; k < 10; k++) g.fillRect(((k + (r % 2) / 2) * w / 10) % w, r * h / 8, 1, h / 8);
    }
  }, { w: 128, h: 128, roughness: 0.85 });
  hoodM.side = THREE.DoubleSide;
  return { stone, ablaq, hood, ablaqM, hoodM };
}

// Courses of ashlar across a painted wall: bands `course` metres tall, alternating colours[] by row, joints every
// 0.5–1 m.
export function courses(g, sx, sy, x0, x1, y0, y1, course, colours) {
  const h = g.canvas.height;
  for (let r = 0, y = y0; y < y1; r++, y += course) {
    g.fillStyle = colours[r % colours.length];
    g.fillRect(x0 * sx, h - Math.min(y + course, y1) * sy, (x1 - x0) * sx, course * sy);
    g.fillStyle = 'rgba(70,55,40,0.35)';
    g.fillRect(x0 * sx, h - y * sy - 1, (x1 - x0) * sx, 1);
    for (let x = x0 + (r % 2 ? 0.4 : 0.8); x < x1; x += 0.9) g.fillRect(x * sx, h - Math.min(y + course, y1) * sy, 1, course * sy);
  }
}

export async function build(kit) {
  const { finish, merge, archPoints } = kit;
  const sceneY = (x, z) => kit.heightAt(...haramScene(x, z)) - kit.platformTop;
  // The market's axis (the OSM street, in this frame), from the portal block's back face, 94.5 m to al-Wad.
  const PATH = [[-106.5, -13.1], [-133.2, -18.1], [-144.2, -19.5], [-151.9, -19.1], [-183, -18.4], [-200.4, -18.4]];
  let low = 0;
  for (let i = 0; i < PATH.length - 1; i++) for (let f = 0; f <= 1; f += 0.25) low = Math.min(low, sceneY(PATH[i][0] + (PATH[i + 1][0] - PATH[i][0]) * f, PATH[i][1] + (PATH[i + 1][1] - PATH[i][1]) * f));
  const G = low - 3; // one ground for every piece, under the lowest terrain: the rise is a uniform scale

  // The gate block: OSM's footprint (x -106.6 to -98.6, z -21.2 to -5.4), the portal in its middle facing east,
  // flanking walls to 12 m (brief: parapet about 12 m), the portal to 14.5 m. [est.] ys 9.5: the 4 m door, about 3 m of
  // lintel, inscription, trefoil and sunburst, then the brief's 2.5 m of muqarnas; hood 4.6 m across, 3.5 m rise.
  const P = portal(kit, {
    W: 7, H: 14.5, span: 4.6, ys: 9.5, rise: 3.5, mh: 2.5, deep: 8, back: (g, sx, sy, W) => {
      const h = g.canvas.height, c = W / 2, X = x => (c + x) * sx, Y = y => h - y * sy;
      courses(g, sx, sy, c - 2.3, c + 2.3, 0, 9.5, 0.38, ['#e3d3bc', '#d9c8ae']);
      g.fillStyle = '#2f3b30'; // the door, 4 × 2.5 m, open to the dark passage
      g.fillRect(X(-1.25), Y(4), 2.5 * sx, 4 * sy);
      for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? CREAM : BLACK; g.fillRect(X(-1.6 + k * 0.4), Y(4.45), 0.4 * sx, 0.45 * sy); } // joggled lintel
      g.fillStyle = '#8b7e6a'; // the inscription over the door
      g.fillRect(X(-1.6), Y(4.95), 3.2 * sx, 0.5 * sy);
      for (let r = 0; r < 4; r++) { g.fillStyle = r % 2 ? CREAM : BLACK; g.fillRect(X(-1.7), Y(5.25 + r * 0.25), 3.4 * sx, 0.25 * sy); } // the trefoil's black-and-cream courses
      const ox = X(0), oy = Y(6.2); // the sunburst in the trefoil's tympanum
      for (let k = 0; k < 11; k++) {
        g.fillStyle = k % 2 ? CREAM : BLACK;
        g.beginPath(); g.moveTo(ox, oy); g.arc(ox, oy, 1.25 * sx, Math.PI + Math.PI * k / 11, Math.PI + Math.PI * (k + 1) / 11); g.fill();
      }
    },
  });
  const turn = geo => geo.rotateY(Math.PI / 2).translate(-98.6, 0, -13.3); // the portal faces east (+x)
  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const parts = {
    stone: [...P.stone.map(turn), box(-106.6, -98.6, 0, 12, -21.2, -16.8), box(-106.6, -98.6, 0, 12, -9.8, -5.4), box(-106.6, -98.6, G, 0, -21.2, -5.4)],
    ablaq: P.ablaq.map(turn), hood: P.hood.map(turn), plaster: [], dark: [],
  };

  // The market, at street level below the platform: walls 1.2 m thick round the 5.5 m nave, springing 4.5 m over the
  // floor, the extrados' crown 8.9 m (brief: the vault 7–8 m inside [est.]), run down every leg of the street and
  // sheared to follow the ground; 6 oculi evenly along it.
  const section = new THREE.Shape(archPoints(7.9, 6.5, 4.4, PHONE ? 4 : 8).map(p => V(p.x, p.y - 2))); // the foot 2 m down
  let total = 0;
  const legs = PATH.slice(1).map((b, i) => { const a = PATH[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]); total += len; return { a, b, len, ya: sceneY(...a), yb: sceneY(...b) }; });
  for (const { a, b, len, ya, yb } of legs) {
    const dx = (b[0] - a[0]) / len, dz = (b[1] - a[1]) / len, L = len + 0.6;
    const geo = new THREE.ExtrudeGeometry(section, { depth: L, bevelEnabled: false, curveSegments: 1 }), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) + ya + (yb - ya) * pos.getZ(i) / L);
    parts.plaster.push(finish(geo, { mason: 0 }).translate(0, 0, -0.3).rotateY(Math.atan2(dx, dz)).translate(a[0], 0, a[1]));
  }
  for (let k = 0; k < 6; k++) {
    let s = total * (k + 0.5) / 6;
    const leg = legs.find(l => (s -= l.len) < 0) ?? legs.at(-1), f = 1 + s / leg.len;
    const x = leg.a[0] + (leg.b[0] - leg.a[0]) * f, z = leg.a[1] + (leg.b[1] - leg.a[1]) * f;
    parts.dark.push(finish(new THREE.CylinderGeometry(0.55, 0.55, 0.3, 10).translate(x, leg.ya + (leg.yb - leg.ya) * f + 8.95, z)));
  }

  const mats = { stone: kit.stone('#c9b79c'), ablaq: P.ablaqM, hood: P.hoodM, plaster: kit.plain('#d6cbb5', 0, 0.95), dark: kit.plain('#2a2622', 0, 1) };
  const group = new THREE.Group();
  for (const [name, geos] of Object.entries(parts)) {
    const geo = merge(geos);
    geo.attributes.ground.array.fill(G);
    const m = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name === 'dark' || name === 'hood';
    group.add(m);
  }
  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop };
}
