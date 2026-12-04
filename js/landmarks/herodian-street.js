// The Herodian street along the Western Wall (docs/research/herodian.md §4), which survives under the rubble of 70 CE:
// 10 m wide, about 8.5 m between raised curbs, paved in slabs of 2–4 m² (#bfb091), with a row of shops about 3 × 3 m
// against the wall (21 chambers). From 70 CE on, the heap of stones the Romans toppled onto it lies by the corner,
// about 3 m high and fire-reddened (#b98c6a) (setEra).
// The street lies on the scene's ground, today's, which is higher than the Herodian street to the north [est.]; it runs
// from south of the south-west corner to north of Wilson's Arch [est. ends]. The 3 m side street and the drain are not drawn.
// Model frame: the Haram's (geo.js), y = 0 the court.
import * as THREE from 'three';
import { HARAM_RING, HARAM_ANCHOR, haramModel, haramScene, along } from '../geo.js';
import { rand } from './kit.js';

const FROM = 50, TO = 300, SHOPS = 3, WIDE = 10, CURB = 0.75; // v range [est.]; shop depth; street; curb strip
const STEP = 4, LOW = -35; // LOW: under the street's lowest stretch (about -32 m), where every piece rises from

export function build(kit) {
  const { finish, merge } = kit;
  const ring = HARAM_RING.map(p => haramModel(...p)), west = ring.slice(2, 30), corner = ring[2];
  const ground = (x, z) => kit.heightAt(...haramScene(x, z)) - kit.platformTop;
  const face = v => (v >= corner[1] ? corner[0] : along(west, v)[0]); // the wall's face, then straight on south

  // The roadway: a strip of quads every STEP metres, 0.6 m over the ground at its edges and middle, uv in metres.
  const position = [], uv = [], shoulder = [];
  const row = v => {
    const e = face(v) - SHOPS;
    return [e, e - WIDE / 2, e - WIDE].map(x => [x, ground(x, v) + 0.6, v]);
  };
  for (let v = FROM; v < TO; v += STEP) {
    const a = row(v), b = row(Math.min(v + STEP, TO));
    for (let k = 0; k < 2; k++) {
      for (const p of [a[k], b[k + 1], b[k], a[k], a[k + 1], b[k + 1]]) { position.push(...p); uv.push(p[0], -p[2]); }
    }
    // curbs: 0.25 m kerbs along both edges [est.]
    for (const i of [0, 2]) {
      const s = i ? 1 : -1, w = CURB * s;
      shoulder.push(finish(quadBox(a[i], b[i], w, 0.25)));
    }
  }
  const road = new THREE.BufferGeometry();
  road.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  road.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  road.computeVertexNormals();
  const paving = kit.painted(paintSlabs, { w: 512, repeat: [8, 8], roughness: 0.9 });
  const street = new THREE.Mesh(footed(finish(road)), paving);
  street.name = 'street';
  street.userData.noShadow = true;

  // The shops: 21 chambers 3 m wide from the south-west corner north [est. start], each 3 m deep and 3.8 m tall [est.],
  // with a dark doorway 1.6 × 2.4 m [est.] onto the street.
  const shops = [], doors = [];
  for (let k = 0; k < 21; k++) {
    const v = corner[1] - 1.5 - 3 * k, x = face(v), g = Math.min(ground(x - 0.2, v), ground(x - SHOPS, v)) + 0.6;
    shops.push(finish(new THREE.BoxGeometry(SHOPS - 0.05, 3.8, 2.6).translate(x - SHOPS / 2, g + 1.9, v)));
    shops.push(finish(new THREE.BoxGeometry(SHOPS, 0.4, 3).translate(x - SHOPS / 2, g + 4, v))); // the slab over each
    doors.push(finish(new THREE.BoxGeometry(0.06, 2.4, 1.6).translate(x - SHOPS - 0.02, g + 1.2, v)));
  }
  const stone = kit.stone('#d9c7a2');
  const curbs = new THREE.Mesh(footed(merge([...shoulder, ...shops])), stone);
  curbs.name = 'shops';
  const dark = new THREE.Mesh(footed(merge(doors)), kit.plain('#2a241d', 0, 1));
  dark.name = 'doors';
  dark.userData.noShadow = true;

  // The heap of 70 CE: blocks of the wall's upper courses, 1–4 m long, piled up to about 3 m against the wall by the
  // corner [est. extent: 40 m north of it].
  const r = rand(70), heap = [];
  for (let k = 0; k < 70; k++) {
    const v = corner[1] - 2 - r() * 40, out = r() * r() * 9, x = face(v) - 0.5 - out;
    const pile = 3 * (1 - out / 9.5) * (0.6 + 0.4 * r()), l = 1 + r() * 3, h = 0.8 + r() * 0.4;
    heap.push(finish(new THREE.BoxGeometry(l, h, 1 + r() * 0.8)
      .rotateX((r() - 0.5) * 0.6).rotateZ((r() - 0.5) * 0.5).rotateY(r() * Math.PI)
      .translate(x, ground(x, v) + 0.3 + pile * r(), v)));
  }
  const rubble = new THREE.Mesh(footed(merge(heap)), kit.stone('#b98c6a'));
  rubble.name = 'rubble';

  const group = new THREE.Group();
  group.add(street, curbs, dark, rubble);
  // The street lies under the Tyropoeon's fill and the later city: hidden from the Mamluk stop on [est. the cut-off].
  function setEra(era) {
    rubble.visible = era !== 'herodian' && era !== 'opening';
    group.visible = !['mamluk', 'ottoman'].includes(era); // today: excavated, the Archaeological Park's
  }
  setEra('herodian');

  function footed(geo) { geo.attributes.ground.array.fill(LOW); return geo; }
  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop, setEra };
}

// A kerb: a box from a to b (each [x, y, z]), w wide to the side (negative west) and h tall.
function quadBox(a, b, w, h) {
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]), y = (a[1] + b[1]) / 2;
  const g = new THREE.BoxGeometry(Math.abs(w), h + Math.abs(b[1] - a[1]) + 0.3, len);
  return g.translate((a[0] + b[0]) / 2 + w / 2, y + h / 2 - 0.15, (a[2] + b[2]) / 2);
}

// Slabs in the brief's worn paving colour (#bfb091), 8 × 8 m per canvas: rows 1–2 m deep across the street of slabs up
// to 3.2 m long, hairline joints.
function paintSlabs(g, w, h) {
  const px = w / 8, r = rand(19);
  g.fillStyle = '#7f735c';
  g.fillRect(0, 0, w, h);
  let y = 0;
  while (y < 8 - 0.01) {
    let d = 1 + r(); if (8 - y - d < 1) d = 8 - y;
    let x = r() * 2, first = x;
    while (x < first + 8 - 0.01) {
      let l = 1.4 + r() * 1.8; if (first + 8 - x - l < 1.2) l = first + 8 - x;
      const t = 0.9 + r() * 0.18, c = [191, 176, 145].map(v => Math.round(v * t));
      g.fillStyle = `rgb(${c})`;
      for (const o of [0, -w]) g.fillRect((x * px) % w + o + 1, y * px + 1, l * px - 2, d * px - 2);
      x += l;
    }
    y += d;
  }
}
