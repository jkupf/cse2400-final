import * as THREE from 'three';

// One stop per chapter, in page order. Metres from geo.js; each look is the landmark at heightAt + 10,
// baked in so the route needs no data. Tuned by eye with ?debug (o to orbit, p to print).
// sun: a day passing over the chapters, from violet pre-dawn through rose sunrise in the east, white noon and amber afternoon,
// to an orange sunset in the west. dir is where the light comes from (+x east, +z south); color and intensity are the sun,
// sky, ground and fill the hemisphere light that tints the shadows, and haze the fog and sky (kept pale so captions read).
export const stops = [
  { id: 'opening', cam: [750, 1150, 750], look: [0, 745, 0], sun: { dir: [1, 0.25, 0.25], color: '#ffb48c', intensity: 1.9, sky: '#c9cbe6', ground: '#a89070', fill: 0.7, haze: '#e9e1d0' } },
  { id: 'herodian', cam: [-330, 860, 330], look: [-85, 749, 155], sun: { dir: [1, 0.3, 0.15], color: '#ff9f78', intensity: 2.3, sky: '#c4c4e4', ground: '#9a7a60', fill: 0.6, haze: '#eed9cc' } }, // Western Wall, from the plaza
  { id: 'byzantine', cam: [-420, 900, 110], look: [-549, 783, -44], sun: { dir: [0.6, 0.8, 0.5], color: '#ffd9a8', intensity: 2.2, sky: '#d6e2f2', ground: '#b49a74', fill: 0.7, haze: '#ede2cc' } }, // Holy Sepulchre
  { id: 'early-islamic', cam: [-180, 850, 200], look: [0, 757, 0], sun: { dir: [0.15, 1, 0.35], color: '#fff8ee', intensity: 2.3, sky: '#d8e8ff', ground: '#c4b08c', fill: 0.8, haze: '#e6e6e0' } }, // Dome of the Rock
  { id: 'crusader', cam: [150, 840, -150], look: [85, 752, -365], sun: { dir: [-0.3, 0.9, 0.4], color: '#fff0dc', intensity: 2.2, sky: '#cfdcf0', ground: '#b8a080', fill: 0.7, haze: '#e8e3d6' } }, // St Anne's
  { id: 'mamluk', cam: [110, 830, -170], look: [-104, 755, -66], sun: { dir: [-0.8, 0.6, 0.35], color: '#ffc070', intensity: 2.4, sky: '#d8c8d8', ground: '#a88058', fill: 0.6, haze: '#efdcc0' } }, // the Haram's western side
  { id: 'ottoman', cam: [-460, 850, -620], look: [-492, 766, -387], sun: { dir: [-1, 0.22, 0.15], color: '#ff8a40', intensity: 2.6, sky: '#a8a0d0', ground: '#8a6048', fill: 0.55, haze: '#eccdb6' } }, // Damascus Gate, from outside the walls
];

export function makeTour(stops) {
  const curve = key => new THREE.CatmullRomCurve3(stops.map(s => new THREE.Vector3(...s[key])));
  return { path: curve('cam'), look: curve('look') };
}
