import * as THREE from 'three';

// One stop per chapter, in page order. Metres from geo.js, baked in so the route needs no data. Tuned by eye with
// ?debug (o to orbit, p to print). The opening frames Herod's drafted-ashlar Western Wall (herodian-walls.js,
// x ≈ -106) from the street below it, and the flight to Herodian pulls back from it to the whole Temple Mount.
// card (optional, else look) is the point each chapter's object list hangs from (centred below it; beside it at crusader on
// desktop, css/site.css), set over open ground so the cards don't cover the landmark.
// sun: a day passing over the chapters, from violet pre-dawn through rose sunrise, white noon and amber afternoon, to an
// orange sunset in the west. The opening and Herodian suns come from the south-west instead of the east, so the Western
// Wall the caption names is lit. dir is where the light comes from (+x east, +z south); color and intensity are the sun,
// sky, ground and fill the hemisphere light that tints the shadows, and haze the fog and the sky's horizon (kept pale so
// captions read). elev is the sky's own sun height in degrees (its azimuth is dir's): the light's suns sit higher than
// a real dawn or sunset, so that the scene stays lit, and the sky would otherwise read as mid-morning.
export const stops = [
  { id: 'opening', cam: [-170, 762, 99], look: [-106, 752, 82], sun: { dir: [-0.6, 0.5, 0.4], color: '#ffb48c', intensity: 1.2, sky: '#c9cbe6', ground: '#a89070', fill: 1.1, haze: '#e9e1d0', elev: 6 } }, // the Western Wall from its street
  { id: 'herodian', cam: [-330, 860, 330], look: [-85, 749, 155], card: [-206, 752, 241], sun: { dir: [-0.6, 0.45, 0.65], color: '#ff9f78', intensity: 2.3, sky: '#c4c4e4', ground: '#9a7a60', fill: 0.6, haze: '#eed9cc', elev: 9 } }, // Western Wall, from the plaza
  { id: 'byzantine', cam: [-780, 890, 300], look: [-500, 772, 60], card: [-663, 804, 199], sun: { dir: [0.6, 0.8, 0.5], color: '#ffd9a8', intensity: 2.2, sky: '#d6e2f2', ground: '#b49a74', fill: 0.7, haze: '#ede2cc', elev: 35 } }, // Holy Sepulchre
  { id: 'early-islamic', cam: [-180, 850, 200], look: [0, 757, 0], card: [-10, 759, 50], sun: { dir: [0.15, 1, 0.35], color: '#fff8ee', intensity: 2.3, sky: '#d8e8ff', ground: '#c4b08c', fill: 0.8, haze: '#e6e6e0', elev: 65 } }, // Dome of the Rock
  { id: 'crusader', cam: [180, 880, -600], look: [-168, 768, -118], card: [35, 747, -412], sun: { dir: [-0.3, 0.9, 0.4], color: '#fff0dc', intensity: 2.2, sky: '#cfdcf0', ground: '#b8a080', fill: 0.7, haze: '#e8e3d6', elev: 55 } }, // the Haram, St Anne's in front, the Holy Sepulchre behind
  { id: 'mamluk', cam: [-10, 800, 60], look: [-147, 762, 18], card: [-62, 764, 41], sun: { dir: [-0.3, 0.7, 0.8], color: '#ffc070', intensity: 2.4, sky: '#d8c8d8', ground: '#a88058', fill: 0.6, haze: '#efdcc0', elev: 25 } }, // the western riwaq, madrasas and Ghawanima minaret
  { id: 'ottoman', cam: [-485, 800, -660], look: [-470, 786, -100], card: [-482, 767, -547], sun: { dir: [-1, 0.22, 0.15], color: '#ff8a40', intensity: 2.6, sky: '#a8a0d0', ground: '#8a6048', fill: 0.55, haze: '#eccdb6', elev: 7 } }, // Damascus Gate at eye level, the walls to both sides
  // The strata: the six layers split apart over the Haram and the Holy Sepulchre (story.js). No objects and no caption. The
  // camera lands as the chapter's top reaches the top, by when the split has nearly carried it to `split`. Phones (`narrow`) arrive at and settle back to
  // a closer view from the south-east, which leaves the Citadel, Christ Church and St James out of frame (the phone's
  // 100-call budget). Both move out to their `split` as the layers part (main.js, by story.strata.split), high enough to
  // see the whole Ottoman layer, wall circuit and all, from above.
  { id: 'strata', cam: [-250, 1080, 800], look: [-180, 960, -40], split: { cam: [-220, 1400, 1000], look: [-220, 1010, -80] }, narrow: { cam: [400, 1150, 800], look: [-250, 850, -100], split: { cam: [1150, 2050, 1000], look: [-330, 1180, -120] } }, sun: { dir: [-1, 0.22, 0.15], color: '#ff8a40', intensity: 2.6, sky: '#a8a0d0', ground: '#8a6048', fill: 0.55, haze: '#eccdb6', elev: 7 } }, // Ottoman's sunset, kept
];

// The last stop (the strata) is a leg of its own: as a Catmull-Rom neighbour, its camera, high and far behind Ottoman's,
// would bend the mamluk → ottoman leg down into the streets. The city's curve ends at Ottoman as it always has, and the
// last leg is the second half of a curve through mamluk, ottoman and strata. getPoint(u) takes u as the city's curve did:
// stop i at i / (stops − 1).
export function makeTour(stops, narrow) {
  const curve = key => {
    const p = stops.map(s => new THREE.Vector3(...((narrow && s.narrow?.[key]) || s[key]))), n = p.length - 1;
    const city = new THREE.CatmullRomCurve3(p.slice(0, n)), last = new THREE.CatmullRomCurve3(p.slice(n - 2));
    return { getPoint: u => u * n <= n - 1 ? city.getPoint(u * n / (n - 1)) : last.getPoint(0.5 + (u * n - (n - 1)) / 2) };
  };
  return { path: curve('cam'), look: curve('look') };
}
