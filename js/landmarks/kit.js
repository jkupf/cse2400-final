// The shared toolkit for the landmark modules (js/landmarks/<name>.js), from docs/phase-4-plan.md §4. city.js makes one
// kit per landmark, bound to that landmark's rise, and passes it to the module's build(kit).
// Axes everywhere: metres, +x east, +y up, -z north in the model's own frame, y = 0 at the model's base; the loader
// turns the model by its heading and sets it on the ground. Every geometry passes through finish(), which makes it
// non-indexed and fills the attributes the shaders read: ground (0, the base), bid, crowd and mason.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { riseChunk, stoneChunk, stoneMaterials, stoneDefines } from '../shading.js';

const V = (x, y) => new THREE.Vector2(x, y);

// Non-indexed, with ground = 0 and the given mason (0 bricks, 1 large blocks, 2 reused 1.1 m ashlar) and bid (tone seed).
export function finish(geo, { mason = 1, bid = 0 } = {}) {
  if (geo.index) geo = geo.toNonIndexed();
  const n = geo.attributes.position.count;
  for (const [name, v] of Object.entries({ ground: 0, bid, crowd: 0, mason })) {
    geo.setAttribute(name, new THREE.Float32BufferAttribute(new Float32Array(n).fill(v), 1));
  }
  return geo;
}

// Merge finished geometries into one (one draw call per material).
export function merge(geos) {
  const geo = mergeGeometries(geos);
  if (!geo) throw new Error('kit.merge: the pieces have different attributes; pass each through finish()');
  return geo;
}

// An arch outline, x across (centred), y up: jambs from y = 0 to the springing `spring`, then a two-centred arch of
// height `rise` over span w (rise = w / 2 is round, more is pointed). Points run left jamb foot → apex → right jamb foot.
export function archPoints(w, spring, rise = w / 2, steps = 8) {
  const h = Math.max(rise, w / 2), c = (h * h - w * w / 4) / w, R = w / 2 + c; // centres at ±c on the springing line
  const end = Math.acos(-c / R), pts = [V(-w / 2, 0)];
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI + (end - Math.PI) * i / steps;
    pts.push(V(c + R * Math.cos(a), spring + R * Math.sin(a)));
  }
  for (let i = steps - 1; i >= 0; i--) pts.push(V(-pts[i + 1].x, pts[i + 1].y));
  pts.push(V(w / 2, 0));
  return pts;
}

// A wall width × height × depth (x across centred, y up from 0, z centred) pierced by arched openings
// { x, w, spring, rise?, sill? }: x the opening's centre, spring above the sill, sill 0 (default) cuts from the foot.
export function archWall(width, height, depth, openings = [], { mason = 1 } = {}) {
  const outline = [V(-width / 2, 0)], holes = [];
  for (const o of [...openings].sort((a, b) => a.x - b.x)) {
    const pts = archPoints(o.w, o.spring, o.rise).map(p => V(p.x + o.x, p.y + (o.sill ?? 0)));
    if (o.sill) holes.push(new THREE.Path(pts));
    else outline.push(...pts);
  }
  outline.push(V(width / 2, 0), V(width / 2, height), V(-width / 2, height));
  const shape = new THREE.Shape(outline);
  shape.holes = holes;
  return finish(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -depth / 2), { mason });
}

// An arcade: n arches of `bay` centre to centre, carried on piers `pier` wide, springing at `spring`, `rise` above it,
// under a wall to `height`, `depth` thick (x across centred, y up, z centred). userData.piers holds the pier centres
// [x, 0, 0], ready for colonnade().
export function arcade(n, bay, spring, rise, { pier = 0.8, height = spring + rise + 1, depth = 1, mason = 1 } = {}) {
  const openings = Array.from({ length: n }, (_, k) => ({ x: (k + 0.5 - n / 2) * bay, w: bay - pier, spring, rise }));
  const geo = archWall(n * bay + pier, height, depth, openings, { mason });
  geo.userData.piers = Array.from({ length: n + 1 }, (_, k) => [(k - n / 2) * bay, 0, 0]);
  return geo;
}

// A dome lathed round y from a profile of [height / r, radius / r] rows (the briefs' table order), bottom to apex,
// scaled by r metres; y = 0 at the springing. segments round, and phi (radians) for a part dome.
export function dome(profile, r, { segments = 32, phi = Math.PI * 2, mason = 0 } = {}) {
  return finish(new THREE.LatheGeometry(profile.map(([h, rr]) => V(rr * r, h * r)), segments, 0, phi), { mason });
}

// A drafted-margin ashlar: length l along x (centred), h up from y = 0, depth d back from its face at z = 0; the
// margin (m wide) is sunk `sunk` metres round a flat boss. Herodian defaults: 8 cm margin, 2 cm deep.
export function ashlar(l, h, d, { margin = 0.08, sunk = 0.02, mason = 1 } = {}) {
  return merge([
    finish(new THREE.BoxGeometry(l, h, d - sunk).translate(0, h / 2, -sunk - (d - sunk) / 2), { mason }),
    finish(new THREE.BoxGeometry(l - 2 * margin, h - 2 * margin, sunk).translate(0, h / 2, -sunk / 2), { mason }),
  ]);
}

// A column h tall, shaft radius r, standing at the origin: square plinth, shaft (segments round), flared capital and abacus.
export function column(h, r, { mason = 1, segments = 12 } = {}) {
  const plinth = 0.6 * r, cap = 1.2 * r, abacus = 0.35 * r, shaft = h - plinth - cap - abacus;
  return merge([
    new THREE.BoxGeometry(2.6 * r, plinth, 2.6 * r).translate(0, plinth / 2, 0),
    new THREE.CylinderGeometry(r * 0.9, r, shaft, segments, 1, true).translate(0, plinth + shaft / 2, 0),
    new THREE.CylinderGeometry(1.5 * r, 0.9 * r, cap, 4, 1).rotateY(Math.PI / 4).translate(0, plinth + shaft + cap / 2, 0),
    new THREE.BoxGeometry(2.8 * r, abacus, 2.8 * r).translate(0, h - abacus / 2, 0),
  ].map(g => finish(g, { mason })));
}

// One InstancedMesh of geo (a column, an ashlar) at each [x, y, z, turn?] (turn in radians round y), on material.
// Each copy's own `ground` is -y, so the rise squashes it to the model's base, not to its own foot.
export function colonnade(geo, at, material) {
  geo = geo.clone();
  geo.setAttribute('ground', new THREE.InstancedBufferAttribute(new Float32Array(at.map(([, y]) => -y)), 1));
  const mesh = new THREE.InstancedMesh(geo, material, at.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  at.forEach(([x, y, z, turn = 0], i) => mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, turn), one)));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

// A muqarnas hood, approximated: a stepped quarter-dome niche w wide and h tall (springing at y = 0), its mouth on
// z = 0 and its back at z = -w / 2, in `tiers` rows of cells that each corbel out over the row below.
export function muqarnas(w, h, tiers = 5, { mason = 1 } = {}) {
  const R = w / 2, th = h / tiers, cells = [];
  for (let t = 0; t < tiers; t++) {
    const r = R * Math.sqrt(1 - ((t + 1) / tiers) ** 2) + 0.05; // the niche's radius at the top of this row
    const n = 2 * (tiers - t) + 1;
    for (let k = 0; k < n; k++) {
      const a = Math.PI * (k + 0.5) / n, cw = 2 * R * Math.sin(Math.PI / n / 2) + 0.02;
      cells.push(finish(new THREE.BoxGeometry(cw, th, R - r).translate(0, th * (t + 0.5), -(R + r) / 2)
        .rotateY(Math.PI / 2 - a), { mason }));
    }
  }
  return merge(cells);
}

// Materials, made per landmark so they rise (and sink) with it.
export function makeKit({ rise, heightAt, platformTop, project }) {
  const plain = (color, metalness, roughness) => {
    const m = new THREE.MeshStandardMaterial({ color, metalness, roughness });
    m.onBeforeCompile = riseChunk(rise);
    return m;
  };
  return {
    finish, merge, archPoints, archWall, arcade, dome, ashlar, column, colonnade, muqarnas,
    heightAt, platformTop, project,
    // Limestone through stoneChunk: tone, grime, occlusion and, once loaded, the world-planar textures by mason.
    stone(color = '#d9c8b1') {
      const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
      m.onBeforeCompile = stoneChunk(rise);
      m.defines = { ...stoneDefines };
      stoneMaterials.push(m);
      return m;
    },
    plain,
    // Metals reflect their own warm, neutral sky (metalSky) rather than scene.environment: the noon sky image is blue,
    // and gold x blue sky reads olive; without it (blocked, or before it arrives) a metal has nothing to reflect and
    // renders near black. Direct sunlight still lights them.
    gold: () => metal(plain('#f6d27c', 1, 0.3)), // between the brief's F0 #ffe39d and the photos' lit #e9ca7a–#f2cf89
    lead: (color = '#6f7378') => metal(plain(color, 0.8, 0.55)),
    // A material painted once on a canvas, synchronously (nothing to load, so nothing to fail): paint(ctx, w, h).
    // repeat is the metres one canvas covers [x, y] on metre uv (archWall, extrusions), or [1, 1] for 0–1 uv (lathes).
    painted(paint, { w = 256, h = w, repeat = [1, 1], color = '#ffffff', metalness = 0, roughness = 0.5 } = {}) {
      const m = plain(color, metalness, roughness);
      m.map = canvasTexture(paint, w, h, repeat);
      return m;
    },
    // Glazed tile in the brief's glaze colours (early-islamic.md §5): reads dark blue-teal at a distance, as the Dome
    // of the Rock's and the Dome of the Chain's tiled walls do. Metre uv, one repeat per 1.2 m (0.2 m tiles [est.]).
    glaze() {
      return this.painted(paintGlaze, { w: 384, repeat: [1.2, 1.2], roughness: 0.25 });
    },
    // Herodian drafted-margin ashlar on metre uv (archWall, extrusions, hand-built quads), one repeat per DRAFT metres:
    // courses of about 1 m of blocks 1.5–5 m long, an 8 cm margin sunk 2 cm round a flat pecked boss. Desktop adds a
    // normal map from the same height map; phones a smaller canvas and none. Painted once, shared by every landmark.
    drafted() {
      drafts ??= (() => {
        const [w, h] = PHONE ? [512, 342] : [1024, 683], c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        return { color: c, normal: paintDrafted(c.getContext('2d'), w, h, !PHONE) };
      })();
      const m = plain('#ffffff', 0, 0.85);
      m.map = repeatTexture(drafts.color, DRAFT, true);
      if (drafts.normal) m.normalMap = repeatTexture(drafts.normal, DRAFT, false);
      return m;
    },
    // Ottoman glazed tile from ornament/texture/ottoman-texture.svg, mapped on the geometry's uv in metres (extrusions
    // and archWall faces; boxes and lathes are not in metres). Plain blue until the texture arrives, or if it fails.
    tile() {
      const m = plain('#3c5f9a', 0, 0.2);
      tileTexture().then(t => {
        if (!t) return;
        m.map = t;
        m.color.set('#ffffff');
        m.needsUpdate = true;
      });
      return m;
    },
  };
}

// A seeded random in [0, 1), so a painted canvas comes out the same every load.
export function rand(seed = 1) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function canvasTexture(paint, w, h, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  return repeatTexture(c, repeat, true);
}

function repeatTexture(canvas, [rx, ry], srgb) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / rx, 1 / ry);
  t.anisotropy = 8;
  return t;
}

const PHONE = matchMedia('(pointer: coarse)').matches;
const DRAFT = [12, 8]; // metres of wall one drafted-ashlar canvas covers
let drafts;
// Herodian drafted-margin ashlar (docs/research/herodian.md §1, §7), DRAFT metres per canvas: courses of 0.9–1.2 m summing to its height, blocks of 1.5–5 m with
// joints shifted each course; each block a flat pecked boss inside an 8 cm margin sunk 2 cm, hairline joints, no mortar.
// Colours from §1: fresh #e6dcc6, weathered #d9c7a2, grooves and joints #6e6352.
function paintDrafted(g, w, h, nrm) { // returns the normal map's canvas when nrm
  const px = w / DRAFT[0], r = rand(11), courses = [1.0, 0.9, 1.1, 1.0, 1.2, 0.9, 0.95, 0.95]; // sums to DRAFT[1]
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
    while (x < first + DRAFT[0] - 0.01) {
      let l = 1.5 + r() * 3.5;
      if (first + DRAFT[0] - x - l < 1.5) l = first + DRAFT[0] - x; // the last block closes the repeat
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
  if (!nrm) return null;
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
  return c;
}

// fillRect that wraps across the canvas's right edge, so the tile repeats seamlessly.
function fill(g, w, x0, y0, x1, y1, style) {
  g.fillStyle = style;
  for (const off of [0, -w]) if (x1 + off > 0 && x0 + off < w) g.fillRect(x0 + off, y0, x1 - x0, y1 - y0);
}

// 6 × 6 tiles in hairline grout, each a turquoise lozenge touching its edges round a white diamond, so the cobalt
// corners of four tiles meet in a star; every third tile on the diagonal white-ground; each glaze a little lighter or darker.
const GLAZE = { cobalt: '#1f2f8f', turquoise: '#2fa3c0', white: '#f0efe8', yellow: '#d9c14a', green: '#1f7a50', black: '#1a1a1a' };
function paintGlaze(g, w) {
  const n = 6, t = w / n, r = rand(7);
  g.fillStyle = '#cfcabb';
  g.fillRect(0, 0, w, w);
  const diamond = (cx, cy, d, fill) => {
    g.beginPath();
    g.moveTo(cx, cy - d); g.lineTo(cx + d, cy); g.lineTo(cx, cy + d); g.lineTo(cx - d, cy); g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i * t, y = j * t, cx = x + t / 2, cy = y + t / 2, light = (i + j) % 3 === 0;
    g.fillStyle = light ? GLAZE.white : GLAZE.cobalt;
    g.fillRect(x + 1, y + 1, t - 2, t - 2);
    diamond(cx, cy, t / 2 - 1, light ? GLAZE.cobalt : GLAZE.black);
    diamond(cx, cy, t / 2 - 4, GLAZE.turquoise);
    diamond(cx, cy, t * 0.24, GLAZE.white);
    diamond(cx, cy, t * 0.09, (i + j) % 2 ? GLAZE.yellow : GLAZE.green);
    g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${(r() * 0.08).toFixed(3)})`; // glaze thickness
    g.fillRect(x + 1, y + 1, t - 2, t - 2);
  }
}

// A small cube map of a bright, slightly warm sky over pale stone, shared by every metal (three prefilters it on first
// use). Each face is drawn from the direction's height: zenith, horizon, ground.
let sky;
function metal(m) {
  m.envMap = sky ??= (() => {
    const N = 32, zen = [255, 251, 242], hor = [246, 236, 218], gnd = [170, 150, 122];
    // three's cube faces: +x, -x, +y, -y, +z, -z; for each, the direction's y at pixel (i, j)
    const faces = [(u, v) => [1, -v, -u], (u, v) => [-1, -v, u], (u, v) => [u, 1, v], (u, v) => [u, -1, -v], (u, v) => [u, -v, 1], (u, v) => [-u, -v, -1]];
    const tex = new THREE.CubeTexture(faces.map(f => {
      const c = document.createElement('canvas');
      c.width = c.height = N;
      const g = c.getContext('2d'), img = g.createImageData(N, N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const [x, y, z] = f((2 * i + 1) / N - 1, (2 * j + 1) / N - 1), e = y / Math.hypot(x, y, z);
        const [a, b, t] = e > 0 ? [hor, zen, Math.sqrt(e)] : [hor, gnd, Math.min(1, -e * 4)];
        for (let k = 0; k < 3; k++) img.data[(j * N + i) * 4 + k] = a[k] + (b[k] - a[k]) * t;
        img.data[(j * N + i) * 4 + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      return c;
    }));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  })();
  return m;
}

// The tile texture, drawn once on first use: the SVG's 6 × 6 tiles as one repeat of 1.2 m (0.2 m tiles [est.]).
let tileLoad;
function tileTexture() {
  return tileLoad ??= (async () => {
    const res = await fetch(new URL('../../ornament/texture/ottoman-texture.svg', import.meta.url));
    if (!res.ok) throw new Error(`tile texture: ${res.status}`);
    // The page texture fades its glaze to 4–9 % so text reads over it; on a wall the glaze shows at full strength.
    const svg = (await res.text()).replace(/opacity="(0\.0\d+)"/g, (_, v) => `opacity="${Math.min(1, v * 10).toFixed(2)}"`);
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    await img.decode();
    URL.revokeObjectURL(img.src);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    canvas.getContext('2d').drawImage(img, 0, 0, 512, 512);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.setScalar(1 / 1.2);
    t.anisotropy = 8;
    return t;
  })().catch(e => { console.error(e); return null; });
}
