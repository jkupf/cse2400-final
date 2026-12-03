// The Antonia fortress at the platform's north-west corner (docs/research/herodian.md §6), as the brief recommends:
// Murphy-O'Connor's footprint, about 112 × 40 m, long east–west on the rock scarp along the north edge, with
// Netzer's heights: the main block 18 m, three towers 23 m and the south-east tower 28 m, which looked down over the
// Temple. Two inner courtyards (Netzer's 18 × 42 m, here cut to fit the narrower plan). Plainer, rougher military
// ashlar (#cdbb98). Destroyed in 70 CE.
// [est.]: the rock podium's top 6 m over the court (Josephus's 26 m rock is taken as exaggerated, after Murphy-O'Connor,
// who still has the fortress more than 10 m over the porticoes: the south-east tower's top is 34 m over the court,
// 19 m over the portico roofs), tower plans (14 m, the south-east 17 m, scaled to the 40 m depth), range depth 9 m,
// parapets and window slits.
// Model frame: the Haram's (geo.js), y = 0 the court; its south face runs along the platform's north edge.
import * as THREE from 'three';
import { HARAM_RING, HARAM_ANCHOR, haramModel, haramScene, along } from '../geo.js';

const ROUGH = '#cdbb98', DARK = '#1e1a16';
const W0 = -114, LEN = 112, DEEP = 40, ROCK = 6, BLOCK = 18, TOWER = 23, SE = 28, T = 14, TS = 17, RANGE = 9;

export function build(kit) {
  const { finish, merge } = kit;
  const ring = HARAM_RING.map(p => haramModel(...p));
  const north = ring.slice(30, 38).map(([x, z]) => [z, x]); // along() reads x as z here
  const z0 = along(north, W0 + 2)[0], z1 = along(north, W0 + LEN)[0], turn = Math.atan2(z1 - z0, LEN - 2);
  const ground = (x, z) => kit.heightAt(...haramScene(x, z)) - kit.platformTop;
  const LOW = Math.min(...[0, LEN / 2, LEN].flatMap(x => [0, -DEEP].map(z => ground(W0 + x, z0 + z)))) - 2;
  // Local frame: x east from the west end, z north negative from the south face.
  const box = (w, h, d, x, y, z) => finish(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), { mason: 1 });
  const rock = [box(LEN, ROCK - LOW, DEEP, LEN / 2, LOW, -DEEP / 2)];
  const top = ROCK + BLOCK, walls = [];
  // The ranges round two courtyards and between them.
  walls.push(box(LEN, BLOCK, RANGE, LEN / 2, ROCK, -RANGE / 2), box(LEN, BLOCK, RANGE, LEN / 2, ROCK, -DEEP + RANGE / 2));
  for (const x of [RANGE / 2, LEN / 2, LEN - RANGE / 2]) walls.push(box(RANGE, BLOCK, DEEP - 2 * RANGE, x, ROCK, -DEEP / 2));
  // Towers at the corners, the south-east one tallest; parapets on every top.
  const towers = [[T / 2, -T / 2, T, TOWER], [T / 2, -DEEP + T / 2, T, TOWER], [LEN - T / 2, -DEEP + T / 2, T, TOWER], [LEN - TS / 2, -TS / 2, TS, SE]];
  for (const [x, z, s, h] of towers) {
    walls.push(box(s, h, s, x, ROCK, z), box(s + 0.8, 1.2, s + 0.8, x, ROCK + h - 1.2, z));
  }
  walls.push(box(LEN + 0.8, 1.2, 1.2, LEN / 2, top - 1.2, 0.2), box(LEN + 0.8, 1.2, 1.2, LEN / 2, top - 1.2, -DEEP - 0.2));
  // Window slits on the towers' faces and the south range [est.].
  const slits = [];
  const slit = (x, y, z, turnY) => slits.push(finish(new THREE.PlaneGeometry(0.7, 2).rotateY(turnY).translate(x, y, z)));
  for (const [x, z, s, h] of towers) for (let y = ROCK + 8; y < ROCK + h - 3; y += 6) {
    slit(x, y, z + s / 2 + 0.05, 0);
    slit(x + s / 2 + 0.05, y, z, Math.PI / 2);
    slit(x - s / 2 - 0.05, y, z, -Math.PI / 2);
    slit(x, y, z - s / 2 - 0.05, Math.PI);
  }
  for (let x = T + 4; x < LEN - TS - 2; x += 6) slit(x, ROCK + BLOCK - 5, 0.05, 0);

  const place = g => g.rotateY(-turn).translate(W0, 0, z0);
  const group = new THREE.Group();
  const stone = new THREE.Mesh(place(merge([...rock, ...walls])), kit.stone(ROUGH));
  stone.name = 'fortress';
  const dark = new THREE.Mesh(place(merge(slits)), kit.plain(DARK, 0, 1));
  dark.name = 'slits';
  dark.userData.noShadow = true;
  for (const m of [stone, dark]) m.geometry.attributes.ground.array.fill(LOW);
  group.add(stone, dark);
  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop };
}
