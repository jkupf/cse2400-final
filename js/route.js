import * as THREE from 'three';

// One stop per chapter, in page order. Metres from geo.js; each look is the landmark at heightAt + 10,
// baked in so the route needs no data. Tuned by eye with ?debug (o to orbit, p to print).
export const stops = [
  { id: 'opening', cam: [750, 1150, 750], look: [0, 745, 0] },
  { id: 'herodian', cam: [-330, 860, 330], look: [-85, 749, 155] }, // Western Wall, from the plaza
  { id: 'byzantine', cam: [-420, 900, 110], look: [-549, 783, -44] }, // Holy Sepulchre
  { id: 'early-islamic', cam: [-180, 850, 200], look: [0, 757, 0] }, // Dome of the Rock
  { id: 'crusader', cam: [150, 840, -150], look: [85, 752, -365] }, // St Anne's
  { id: 'mamluk', cam: [110, 830, -170], look: [-104, 755, -66] }, // the Haram's western side
  { id: 'ottoman', cam: [-460, 850, -620], look: [-492, 766, -387] }, // Damascus Gate, from outside the walls
];

export function makeTour(stops) {
  const curve = key => new THREE.CatmullRomCurve3(stops.map(s => new THREE.Vector3(...s[key])));
  return { path: curve('cam'), look: curve('look') };
}
