// Herod's retaining walls, after docs/research/herodian.md §1 and §7: a skin of drafted-margin ashlar over the Haram
// platform's faces (from the street to the court), the master course north of Wilson's Arch with the Western Stone at
// its real size, and the springer of Robinson's Arch (§4), the part of it that survives. These all stay standing.
// Courses about 1 m (0.9–1.2) of blocks 1.5–5 m long, twice as tall on the south face (§1); margins 8 cm, sunk 2 cm (§7).
// Model frame: the Haram's (geo.js), y = 0 the court (the platform top), below it negative.
import * as THREE from 'three';
import { HARAM_RING, HARAM_ANCHOR, haramModel, haramScene, along } from '../geo.js';
import { rand } from './kit.js';

const PHONE = matchMedia('(pointer: coarse)').matches;
const TILE = [12, 8]; // metres of wall one canvas covers
const UPPER = 8; // [est.] the top 8 m of the wall: Herodian to 70 CE, later courses after (setEra)
const STONE = '#e6dcc6'; // fresh meleke (§1)

export function build(kit) {
  const { finish, merge } = kit;
  const ring = HARAM_RING.map(p => haramModel(...p));
  const ground = (x, z) => kit.heightAt(...haramScene(x, z)) - kit.platformTop;
  const grounded = (geo, g) => { geo.attributes.ground.array.fill(g); return geo; };

  // The skin: one quad strip round the ring, 3 cm proud of the platform's face, from 1 m under the ground to the
  // court; split at UPPER below the court. uv in metres along the wall and up it (halved on the south face).
  const lower = [], upper = [];
  const n = ring.length;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % n], len = Math.hypot(bx - ax, bz - az);
    const dx = (bx - ax) / len, dz = (bz - az) / len, ox = dz * 0.03, oz = -dx * 0.03; // outward, the ring runs clockwise
    const tall = -dx > 0.9 ? 2 : 1; // the south face, run westward: courses twice as tall
    const steps = Math.max(1, Math.ceil(len / 8));
    for (let k = 0; k < steps; k++) {
      const t0 = k / steps, t1 = (k + 1) / steps;
      const p0 = [ax + (bx - ax) * t0 + ox, az + (bz - az) * t0 + oz], p1 = [ax + (bx - ax) * t1 + ox, az + (bz - az) * t1 + oz];
      const f0 = ground(...p0) - 1, f1 = ground(...p1) - 1, s0 = s + len * t0, s1 = s + len * t1;
      quad(upper, p0, p1, Math.max(f0, -UPPER), Math.max(f1, -UPPER), 0, 0, s0, s1, tall, f0, f1);
      if (f0 < -UPPER || f1 < -UPPER) quad(lower, p0, p1, Math.min(f0, -UPPER), Math.min(f1, -UPPER), -UPPER, -UPPER, s0, s1, tall, f0, f1);
    }
    s += len;
  }
  const skin = kit.painted((g, w, h) => paintAshlar(g, w, h, PHONE ? null : normals), { w: PHONE ? 512 : 1024, h: PHONE ? 342 : 683, repeat: TILE, color: '#ffffff', roughness: 0.85 });
  if (!PHONE) {
    skin.normalMap = new THREE.CanvasTexture(normals.canvas);
    skin.normalMap.wrapS = skin.normalMap.wrapT = THREE.RepeatWrapping;
    skin.normalMap.repeat.copy(skin.map.repeat);
    skin.normalMap.anisotropy = 8;
    skin.normalScale.set(1, 1);
  }
  skin.polygonOffset = true; // over the platform's own face, a hand's breadth away: win the depth test outright
  skin.polygonOffsetFactor = skin.polygonOffsetUnits = -2;

  const group = new THREE.Group();
  const add = (pos, name) => {
    const geo = new THREE.BufferGeometry();
    for (const [k, size] of [['position', 3], ['uv', 2], ['ground', 1]]) geo.setAttribute(k, new THREE.Float32BufferAttribute(pos[k], size));
    for (const k of ['bid', 'crowd', 'mason']) geo.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(pos.position.length / 3), 1));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, skin);
    m.name = name;
    m.userData.noShadow = true; // flush with the platform, which already casts
    group.add(m);
    return m;
  };
  const top = add(flat(upper), 'upper');
  add(flat(lower), 'lower');

  // The master course north of Wilson's Arch (§1): 3.3 m blocks [est. lengths after the Western Stone], from 18 m north
  // of the arch [est.: "about 60 ft"] northward; its foot one course over today's ground [est.]. The Western Stone first
  // (§7): 13.6 × 3.3 m, its depth into the wall 4.5 m (of 1.8–4.5).
  const west = ring.slice(2, 30); // the west face, south to north
  const blocks = [], white = kit.plain(STONE, 0, 0.85);
  white.polygonOffset = true; // proud of the skin, which is pulled forward itself
  white.polygonOffsetFactor = white.polygonOffsetUnits = -4;
  let v = 82 - 18; // Wilson's Arch's north edge (wilsons-arch.js), less 18 m
  for (const l of [13.6, 12.1, 8.9, 6.4]) {
    const c = v - l / 2, [x, dx, dz] = along(west, c), g = ground(x, c);
    const geo = kit.ashlar(l, 3.3, 4.5, { margin: 0.08, sunk: 0.02 });
    blocks.push(grounded(geo.rotateY(Math.atan2(dz, -dx)).translate(x + dz * 0.05, g + 1.1, c - dx * 0.05), g));
    v -= l;
  }
  const master = new THREE.Mesh(merge(blocks), white);
  master.name = 'master-course';
  group.add(master);

  // Robinson's Arch's springer (§4): the impost course and three courses of voussoirs, on the west face 12 m north of
  // the south-west corner, 15.2 m wide; the arch (robinsons-arch.js) springs here, its span 13 m, its roadway the court.
  const [wx] = along(west, 227), sw = ring[2][1] - 12, spring = -(0.8 + 1.5 + 6.5), r0 = 6.5, r1 = 8;
  const shape = new THREE.Shape(), a1 = Math.PI / 6;
  for (let k = 0; k <= 4; k++) shape[k ? 'lineTo' : 'moveTo'](wx - r0 + r0 * Math.cos(a1 * k / 4), spring + r0 * Math.sin(a1 * k / 4));
  for (let k = 4; k >= 0; k--) shape.lineTo(wx - r0 + r1 * Math.cos(a1 * k / 4), spring + r1 * Math.sin(a1 * k / 4));
  const springer = [
    finish(new THREE.ExtrudeGeometry(shape, { depth: 15.2, bevelEnabled: false }).translate(0, 0, sw - 15.2)),
    finish(new THREE.BoxGeometry(0.8, 0.9, 15.6).translate(wx - 0.4, spring - 0.45, sw - 7.6)), // the impost [est. size]
  ].map(g => grounded(g, ground(wx - 2, sw - 7.6)));
  const arch = new THREE.Mesh(merge(springer), kit.stone(STONE));
  arch.name = 'springer';
  group.add(arch);

  // Herodian to 70 CE: the whole face. After it, the top UPPER metres are later work, left to the platform's own stone.
  function setEra(era) { top.visible = era === 'herodian' || era === 'opening'; }

  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop, setEra };
}

// One wall quad p0 → p1 (outward to its left as seen from above, the ring's clockwise run), bottoms b0 b1, tops t0 t1.
function quad(out, p0, p1, b0, b1, t0, t1, s0, s1, tall, f0, f1) {
  out.push([[p0[0], b0, p0[1], s0, b0 / tall, f0], [p0[0], t0, p0[1], s0, t0 / tall, f0], [p1[0], t1, p1[1], s1, t1 / tall, f1],
    [p0[0], b0, p0[1], s0, b0 / tall, f0], [p1[0], t1, p1[1], s1, t1 / tall, f1], [p1[0], b1, p1[1], s1, b1 / tall, f1]]);
}
function flat(quads) {
  const position = [], uv = [], ground = [];
  for (const q of quads) for (const [x, y, z, u, v, g] of q) { position.push(x, y, z); uv.push(u, v); ground.push(g); }
  return { position, uv, ground };
}

// The normal map's canvas, drawn beside the colour from the same height map (desktop only).
const normals = { canvas: null };

// Drafted-margin ashlar, TILE metres per canvas: courses of 0.9–1.2 m summing to its height, blocks of 1.5–5 m with
// joints shifted each course; each block a flat pecked boss inside an 8 cm margin sunk 2 cm, hairline joints, no mortar.
// Colours from §1: fresh #e6dcc6, weathered #d9c7a2, grooves and joints #6e6352.
function paintAshlar(g, w, h, nrm) {
  const px = w / TILE[0], r = rand(11), courses = [1.0, 0.9, 1.1, 1.0, 1.2, 0.9, 0.95, 0.95]; // sums to TILE[1]
  const height = new Float32Array(w * h); // 0 the joint, 0.5 the margin, 1 the boss
  const box = (x0, y0, x1, y1, v) => {
    for (let y = Math.max(0, y0); y < Math.min(h, y1); y++) for (let x = x0; x < x1; x++) height[y * w + ((x % w) + w) % w] = v;
  };
  g.fillStyle = '#6e6352';
  g.fillRect(0, 0, w, h);
  let y = 0;
  for (const c of courses) {
    const y0 = Math.round(y * px), y1 = Math.round((y + c) * px);
    let x = r() * 3, first = x;
    while (x < first + TILE[0] - 0.01) {
      let l = 1.5 + r() * 3.5;
      if (first + TILE[0] - x - l < 1.5) l = first + TILE[0] - x; // the last block closes the repeat
      const x0 = Math.round(x * px), x1 = Math.round((x + l) * px);
      const m = Math.max(1, Math.round(0.08 * px)), tone = 0.94 + 0.08 * r(), weather = r() * 0.35;
      const mix = (a, b) => a.map((v, k) => Math.round((v + (b[k] - v) * weather) * tone));
      const face = mix([230, 220, 198], [217, 199, 162]), margin = mix([214, 203, 180], [196, 180, 146]);
      fill(g, w, x0 + 1, y0 + 1, x1 - 1, y1 - 1, `rgb(${margin})`); // the margin, a little darker in its groove
      fill(g, w, x0 + m, y0 + m, x1 - m, y1 - m, `rgb(${face})`);
      box(x0 + 1, y0 + 1, x1 - 1, y1 - 1, 0.5);
      box(x0 + m, y0 + m, x1 - m, y1 - m, 1);
      for (let k = 0; k < (x1 - x0) * (y1 - y0) / 40; k++) { // pecking on the boss
        g.fillStyle = r() < 0.5 ? 'rgba(90,75,55,0.12)' : 'rgba(255,250,235,0.12)';
        g.fillRect(((x0 + m + r() * (x1 - x0 - 2 * m)) % w + w) % w, y0 + m + r() * (y1 - y0 - 2 * m), 1, 1);
      }
      x += l;
    }
    y += c;
  }
  if (!nrm) return;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d'), img = ctx.createImageData(w, h), k = 2;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const at = (a, b) => height[((b + h) % h) * w + ((a + w) % w)];
    const nx = -(at(i + 1, j) - at(i - 1, j)) * k, ny = (at(i, j + 1) - at(i, j - 1)) * k, l = Math.hypot(nx, ny, 1), o = (j * w + i) * 4;
    img.data[o] = (nx / l * 0.5 + 0.5) * 255;
    img.data[o + 1] = (ny / l * 0.5 + 0.5) * 255;
    img.data[o + 2] = (1 / l * 0.5 + 0.5) * 255;
    img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  nrm.canvas = c;
}

// fillRect that wraps across the canvas's right edge, so the tile repeats seamlessly.
function fill(g, w, x0, y0, x1, y1, style) {
  g.fillStyle = style;
  for (const off of [0, -w]) if (x1 + off > 0 && x0 + off < w) g.fillRect(x0 + off, y0, x1 - x0, y1 - y0);
}
