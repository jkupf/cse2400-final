// The background city's roofscape and windows (docs/research/ottoman.md §6), instanced on the `later` group:
// whitewashed domes, water tanks, south-facing solar panels, and dark window recesses on the upper floors.
// One InstancedMesh per prop; each instance rises with the group through a per-instance `ground`.
import * as THREE from 'three';
import { project } from './geo.js';
import { riseChunk } from './shading.js';

// Quarter lines [est.]: the Damascus Gate–Zion Gate axis (the old cardo) splits west from east, and the line of
// David Street and Chain Street splits north from south. OSM has no quarter tags; these are the two gates' positions.
const [CARDO] = project(35.230557, 31.7816847); // Damascus Gate (Bab al-Amud)
const [, CHAIN] = project(35.2343962, 31.7772362); // Bab al-Silsila
// Chance a roof is drawn for domes, by quarter. Roofs too small to fit one bring the share that carries them down to
// about 36 % (Muslim), 35 % (Christian), 16 % (Armenian, chosen by eye) and 11 % (Jewish, largely rebuilt after 1967):
// the brief's 30–50 % in the Muslim and Christian Quarters, fewer to the south.
function domeShare(x, z) {
  if (z < CHAIN) return x > CARDO ? 0.5 : 0.45; // Muslim, Christian
  return x > CARDO ? 0.12 : 0.2; // Jewish, Armenian
}

function rng(seed) { // mulberry32
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function inside(pts, x, z) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[j];
    if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) c = !c;
  }
  return c;
}

// Convex hull (monotone chain), counter-clockwise in x, z, for the wall circuit.
export function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => list.reduce((h, q) => {
    while (h.length > 1 && cross(h.at(-2), h.at(-1), q) <= 0) h.pop();
    h.push(q);
    return h;
  }, []);
  return [...half(p).slice(0, -1), ...half(p.reverse()).slice(0, -1)];
}

export function edgeDistance(pts, x, z) {
  let d = Infinity;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, az] = pts[j], [bx, bz] = pts[i], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    d = Math.min(d, Math.hypot(x - ax - t * dx, z - az - t * dz));
  }
  return d;
}

// Whether a point is inside any of these footprints, through a 40 m grid.
export function builtTest(all) {
  const cells = new Map(), key = (i, j) => i * 10007 + j;
  for (const pts of all) {
    const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
    for (let i = Math.floor(Math.min(...xs) / 40); i <= Math.floor(Math.max(...xs) / 40); i++) {
      for (let j = Math.floor(Math.min(...zs) / 40); j <= Math.floor(Math.max(...zs) / 40); j++) {
        if (!cells.has(key(i, j))) cells.set(key(i, j), []);
        cells.get(key(i, j)).push(pts);
      }
    }
  }
  return (x, z) => (cells.get(key(Math.floor(x / 40), Math.floor(z / 40))) ?? []).some(pts => inside(pts, x, z));
}

// roofs: [{ pts: [[x, z]…], base, top, seed }] for the later group; all: every building footprint (for party walls);
// walls: the city wall's vertices, whose hull bounds the quarters; today: the props of the city as it stands (city.js loadModern).
export function dressFabric(group, roofs, all, heightAt, walls, today = false) {
  const circuit = hull(walls);
  const rise = group.userData.rise;
  const lists = { dome: [], tank: [], panel: [], window: [] }; // [x, y, z, rotY, sx, sy, sz, base, colour?]

  const built = builtTest(all); // to tell a street front from a party wall

  for (const { pts, base, top, seed } of roofs) {
    const r = rng(seed);
    const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const taken = []; // [x, z, radius] already on this roof
    // A random spot on the roof clear of the parapet and of what's already there, or null after a few tries.
    const spot = radius => {
      for (let n = 0; n < 24; n++) {
        const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
        if (inside(pts, x, z) && edgeDistance(pts, x, z) > radius + 0.4 && taken.every(([tx, tz, tr]) => Math.hypot(x - tx, z - tz) > radius + tr + 0.3)) {
          taken.push([x, z, radius]);
          return [x, z];
        }
      }
      return null;
    };

    if (r() < domeShare(cx, cz) && inside(circuit, cx, cz)) { // the dome rule is the quarters'; outside the walls, none
      const n = 1 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) {
        const radius = 1.5 + r(), s = spot(radius); // 3–5 m across
        if (s) lists.dome.push([s[0], top, s[1], 0, radius, 0.8 + r() * 0.7, radius, base, 0.9 + r() * 0.1]); // 0.8–1.5 m rise
      }
    }
    const tanks = Math.floor(r() * 3); // 0–2
    for (let k = 0; k < tanks; k++) {
      const s = spot(0.6);
      if (s) lists.tank.push([s[0], top, s[1], 0, 1, 1, 1, base, r() < 0.5 ? 0.12 : 0.9]); // black or white
    }
    const s = spot(1.2);
    if (s) lists.panel.push([s[0], top, s[1], 0, 1, 1, 1, base]);

    // Windows: 0.8 × 1.4 m, about every 3 m along facades over 4 m long, on the upper floors only, and only where
    // the facade faces a street (the spot 1.5 m out is not inside another building) and stands above the ground.
    const ccw = pts.reduce((a, [ax, az], i) => { const [bx, bz] = pts[(i + 1) % pts.length]; return a + ax * bz - bx * az; }, 0) > 0;
    for (let i = 0; i < pts.length; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 4) continue;
      const nx = (ccw ? bz - az : az - bz) / len, nz = (ccw ? ax - bx : bx - ax) / len; // outward: right of the edge on a ccw ring
      const count = Math.floor(len / 3);
      for (let k = 0; k < count; k++) {
        const t = (k + 0.5) / count, x = ax + t * (bx - ax), z = az + t * (bz - az);
        if (built(x + nx * 1.5, z + nz * 1.5)) continue;
        for (let floor = 1; base + floor * 3.5 + 2.3 <= top; floor++) {
          const y = base + floor * 3.5 + 1.6;
          if (heightAt(x + nx * 1.5, z + nz * 1.5) < y - 1) lists.window.push([x + nx * 0.12, y, z + nz * 0.12, Math.atan2(nx, nz), 1, 1, 1, base]);
        }
      }
    }
  }

  // Unit props: a hemisphere, a tank on a short stand, a panel tilted 32° south (+z) on a frame, a window facing +z.
  const geos = {
    dome: new THREE.SphereGeometry(1, 10, 3, 0, Math.PI * 2, 0, Math.PI / 2),
    tank: new THREE.CylinderGeometry(0.5, 0.5, 1.2, 8).translate(0, 0.9, 0),
    panel: new THREE.BoxGeometry(2, 0.05, 1).rotateX(32 * Math.PI / 180).translate(0, 0.6, 0),
    window: new THREE.PlaneGeometry(0.8, 1.4),
  };
  const mats = {
    dome: new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.95 }),
    tank: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }),
    panel: new THREE.MeshStandardMaterial({ color: '#2c3440', roughness: 0.3, metalness: 0.4 }),
    window: new THREE.MeshStandardMaterial({ color: '#2a221c', roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }),
  };
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  for (const [name, list] of Object.entries(lists)) {
    if (!list.length) continue;
    const mesh = new THREE.InstancedMesh(geos[name], mats[name], list.length);
    const ground = new Float32Array(list.length);
    list.forEach(([x, y, z, ry, sx, sy, sz, base, tone], i) => {
      mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, ry), new THREE.Vector3(sx, sy, sz)));
      // The rise squashes local y to ground - 10; this puts that at the building's base - 10, so a prop rides its roof.
      ground[i] = (base - 10 - y) / sy + 10;
      if (tone !== undefined) mesh.setColorAt(i, c.setScalar(tone));
    });
    mesh.geometry.setAttribute('ground', new THREE.InstancedBufferAttribute(ground, 1));
    if (today) { // the city as it stands (city.js loadModern): rises with the today layer, drawn only while it's on
      mesh.geometry.setAttribute('today', new THREE.InstancedBufferAttribute(new Float32Array(list.length).fill(1), 1));
      mesh.userData.today = true;
      mesh.visible = false;
    }
    mats[name].onBeforeCompile = riseChunk(rise);
    mesh.castShadow = name !== 'window';
    mesh.receiveShadow = true;
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    mesh.customDepthMaterial.onBeforeCompile = riseChunk(rise);
    mesh.name = name;
    group.add(mesh); // after the stone mesh and the survey lines, which story.js reads as children 0 and 1
  }
  return mats.dome; // plastered once the textures load
}
