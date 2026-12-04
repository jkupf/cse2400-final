// The Church of the Holy Sepulchre as the Crusaders rebuilt it (consecrated 1149) and as it stands, after
// docs/research/crusader.md §1: the south facade on the parvis (two storeys between carved cornices, twin portals
// under stepped, slightly pointed arches, the east one blocked [WP-HS], twin windows above, the Immovable Ladder on
// the ledge under the east window), the bell tower west of it, the rotunda (Anastasis) on its drum at the west end,
// the Katholikon's dome on its tall windowed drum at the crossing, the apse and ambulatory at the east end, and the
// flat terraces round them [Boase p.78] with the Ethiopian court (Deir es-Sultan) and its plastered dome over
// St Helena's chapel. Fitted to its OSM footprint (way/1022672085) and parts (rotunda way/1022663528, Katholikon dome
// way/1022663527, bell tower way/1022663529, apse way/1022663525, ambulatory way/1022663504, Ethiopian dome
// way/1022663497). Constantine's church (holy-sepulchre.js) stood on the same site until 1009.
// Model frame: heading 0, model x east and z south, y = 0 at the facade's threshold; the origin is the rotunda's
// centre (OSM dome part, scene (-556, -40.5)).
//
// Era states (docs/phase-4-plan.md §5): built in the Crusader state, which is also the Mamluk one, since both changes
// came later: the tower's top fell on 14 January 1546 and two more storeys in 1719 [WP-HS, Madain, deadseaquake.info],
// and the rotunda kept its open, truncated timber cone until 1719 (Amico's drawing, [Unifi]). At the Ottoman stop,
// today's state: the ribbed blue-grey rotunda dome (1809–10, iron since 1868), the tower cut down under a red tile
// roof, the ladder, and the Katholikon's gilded cross (put up in 1996 [WP-HS], so later than the chapter: it is
// shown as part of today's skyline, which the closing view is).

import * as THREE from 'three';

const PHONE = matchMedia('(pointer: coarse)').matches;
const ANCHOR = [35.2295246381544, 31.778466383209697]; // the rotunda's centre, scene (-556, -40.5)

// OSM way/1022672085 in scene metres (geo.js project), from the parvis's north-east corner; notched 3.4 m behind the
// facade line, where the facade's own layers stand.
const RING = [[-519.5, -16.2], [-518.1, -0.8], [-509.6, -1.3], [-506.6, -4.1], [-487.8, -5.4], [-489.7, -25], [-486.3, -25.2],
  [-487.1, -36.4], [-482.3, -36.7], [-478, -41.2], [-479.1, -56], [-479.3, -58.3], [-498.8, -56.7], [-499.3, -63], [-508.2, -62.3],
  [-518.3, -61.3], [-527.5, -60], [-534.3, -59.1], [-535.3, -64.6], [-547.3, -62.5], [-547.6, -65.6], [-565.2, -61.3], [-565, -59],
  [-575, -57.5], [-575.4, -63], [-578.1, -62.8], [-578.2, -64.3], [-583, -64], [-581.6, -44.3], [-580.8, -33.2], [-580.7, -30.6],
  [-579.8, -15.7], [-578, 11.8], [-573.7, 11.6], [-568.1, 11.5], [-568.2, 8.9], [-568.4, 3.3], [-568.4, 1.8], [-563.3, 1.7],
  [-563, 8.4], [-557.6, 8], [-538, 6.2], [-537.3, 6.2], [-537.4, 4.7], [-535, 3], [-535.2, 0.4], [-535.7, -5.4], [-536, -8.2],
  [-538.7, -9.1], [-538.8, -10.2], [-539, -12.8], [-536.8, -14.6], [-537.1, -17.6], [-539.5, -19], [-539.5, -19.9], [-539.5, -23.9], [-525.2, -23.9],
  [-525.2, -21], [-525.1, -18.6], [-525, -15.8]];

// Model metres. The facade's face is the footprint's south edge between the tower and the Calvary chapel (scene z -20.5,
// x -539.5 to -525). Heights [est.]: cornices from the brief (crown of the outer portal arch ~8 m, door 4.5 m, top
// cornice 17–19 m, scaled from photos); the terraces, drums and the rest by eye against the Eichmann and Arad photos.
const FACE = 20, FX0 = 16.5, FX1 = 31, FMID = (FX0 + FX1) / 2, MID_CORNICE = 9.2, TOP = 18.5;
const TERRACE = 9, MAIN = 16, KATH_BASE = 21.5; // the chapels' and Ethiopian court's roofs, the main terraces, the crossing's square base
const DRUM = 11.2, DRUM_TOP = 23, DOME_R = 10.45; // rotunda: drum radius and top [est.]; dome 20.90 m across (Creswell, via the brief)
const KX = 23, KZ = -4.5, KDRUM = 6.3, KDRUM_TOP = 28.5, KDOME = 6; // Katholikon: ~12 m dome (the brief's 0.59× the rotunda's) [est.]
const TX = 12, TZ = 24.5, TS = 9, STOREY = 7; // bell tower centre and side [est.]; each upper storey 7 m [est.]
const T_BASE = 12, T_MID = 19.5, T_TODAY = T_MID + STOREY, T_FULL = T_MID + 3 * STOREY; // today 26.5 m + roof ≈ 29 m (brief, unverified)

export function build(kit) {
  const { finish, merge, archWall } = kit;
  const [ax, az] = kit.project(...ANCHOR);
  const hat = (x, z) => kit.heightAt(x + ax, z + az);
  const ring = RING.map(([x, z]) => [x - ax, z - az]);
  const sample = f => { // f of the terrain over the footprint's box, every 3 m
    const v = [];
    for (let x = -28; x <= 79; x += 3) for (let z = -26; z <= 53; z += 3) v.push(hat(x, z));
    return f(...v);
  };
  let base = -Infinity;
  for (let x = FX0; x <= FX1; x += 1) base = Math.max(base, hat(x, FACE + 1) + 0.1); // the threshold over the parvis
  const LOW = sample(Math.min) - base - 1; // one foot for every piece, under the lowest ground: the rise is a uniform scale

  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const cyl = (r0, r1, y0, y1, x, z, seg, open = false, t0 = 0, t = Math.PI * 2) =>
    finish(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg, 1, open, t0, t).translate(x, (y0 + y1) / 2, z));
  const lathe = (r, rise, y, x, z, seg) => kit.dome(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI / 2; return [Math.sin(a) * rise, Math.cos(a)]; }), r, { segments: seg }).translate(x, y, z);
  // A wall face w wide and h tall standing on y0, its face on the plane z = zf (facing +z), t thick, with openings.
  const faceS = (cx, w, y0, h, zf, t, openings) => archWall(w, h, t, openings).translate(cx, y0, zf - t / 2);
  const parts = { stone: [], facade: [], dark: [], domes: [], plaster: [], dome: [], tiles: [], gold: [], ladder: [], cone: [], old: [], oldDark: [] };
  const seg = PHONE ? 20 : 32;

  // The footprint as the chapels' and courts' flat roofs, then the main terraces, the crossing's base and the east end.
  const shape = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
  parts.stone.push(finish(new THREE.ExtrudeGeometry(shape, { depth: TERRACE - LOW, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, LOW, 0)));
  // The parvis, ~20 m a side [Madain], one step below the threshold between the chapels (scene x -537.5 to -519.5, z
  // -20.5 to -1.5); its top faces up, so it takes the paving. The coarse terrain falls ~3 m across it, so its south
  // edge stands proud, where the buildings south of it close the court.
  parts.stone.push(box(18.5, 36.5, LOW, -0.15, FACE, 39));
  parts.stone.push(box(-25, 38, LOW, MAIN, -23.5, 16.6)); // rotunda ambulatory, transepts and choir under flat roofs [Boase p.78]
  parts.stone.push(box(FX0, FX1, LOW, TOP - 0.5, 4.5, 16.6)); // the south transept behind the facade, up to its cornice
  parts.stone.push(box(KX - 9, KX + 9, LOW, KATH_BASE, KZ - 9, KZ + 9)); // the crossing's square base
  parts.stone.push(cyl(13, 13, LOW, 13, 38, -6, 14, false, 0, Math.PI)); // the ambulatory's curved east wall
  parts.stone.push(cyl(7, 7, LOW, 19, 38, -6, 10, false, 0, Math.PI)); // the apse above it
  for (let k = 0; k < 7; k++) { // round-headed ambulatory windows, as dark slabs on the curve [est.]
    const a = (k + 0.5) / 7 * Math.PI;
    parts.dark.push(box(-0.6, 0.6, 9.8, 12.2, 0, 0.1).rotateY(a).translate(38 + 13 * Math.sin(a), 0, -6 + 13 * Math.cos(a)));
  }

  // The rotunda: its drum above the terraces, open at the top; in the Crusader state an open timber cone over it (with
  // the oculus dark), today the ribbed blue-grey dome, a little taller than a hemisphere, with its lantern and cross.
  const drum = new THREE.Shape().absarc(0, 0, DRUM, 0, Math.PI * 2);
  drum.holes.push(new THREE.Path().absarc(0, 0, DRUM - 1, 0, Math.PI * 2, true));
  parts.stone.push(finish(new THREE.ExtrudeGeometry(drum, { depth: DRUM_TOP - MAIN + 1, bevelEnabled: false, curveSegments: seg / 2 }).rotateX(-Math.PI / 2).translate(0, MAIN - 1, 0)));
  parts.stone.push(cyl(DRUM - 1, DRUM - 1, MAIN - 1, MAIN + 0.5, 0, 0, seg)); // the rotunda's floor seen through the oculus: paving
  parts.cone.push(cyl(DRUM + 0.3, 3.6, DRUM_TOP - 0.2, DRUM_TOP + 8.5, 0, 0, seg, true)); // [est.] proportions; Amico gives the form
  parts.oldDark.push(cyl(3.5, 3.5, DRUM_TOP + 8, DRUM_TOP + 8.4, 0, 0, 12)); // the oculus, its shadowed inside
  parts.dome.push(lathe(DOME_R, 1.1, DRUM_TOP, 0, 0, seg * 2));
  const apex = DRUM_TOP + 1.1 * DOME_R;
  parts.dome.push(cyl(1.7, 1.7, apex - 0.6, apex + 1.8, 0, 0, 12), lathe(1.9, 0.5, apex + 1.8, 0, 0, 12), // the lantern
    box(-0.07, 0.07, apex + 2.6, apex + 4.2, -0.07, 0.07), box(-0.45, 0.45, apex + 3.6, apex + 3.75, -0.07, 0.07));

  // The Katholikon: a tall drum pierced with pointed windows [Boase p.78] under a ribbed grey dome. Crusader: Boase's
  // "small pillared cupola" on top [est. size]; today the large gilded cross (1996).
  parts.stone.push(cyl(KDRUM, KDRUM, KATH_BASE - 1, KDRUM_TOP, KX, KZ, seg));
  parts.stone.push(cyl(KDRUM + 0.35, KDRUM + 0.35, KDRUM_TOP - 0.5, KDRUM_TOP, KX, KZ, seg)); // its cornice
  for (let k = 0; k < 8; k++) {
    const a = (k + 0.5) / 8 * Math.PI * 2;
    parts.dark.push(finish(new THREE.ShapeGeometry(new THREE.Shape(kit.archPoints(1.3, 2.4, 0.85, 4))))
      .translate(0, KATH_BASE + 1.6, KDRUM + 0.05).rotateY(a).translate(KX, 0, KZ));
  }
  parts.domes.push(lathe(KDOME, 1, KDRUM_TOP, KX, KZ, seg));
  const ktop = KDRUM_TOP + KDOME;
  parts.old.push(cyl(1.3, 1.3, ktop - 0.3, ktop + 0.3, KX, KZ, 8), lathe(1.4, 0.7, ktop + 2.3, KX, KZ, 8));
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; parts.old.push(cyl(0.12, 0.12, ktop + 0.3, ktop + 2.3, KX + Math.sin(a), KZ + Math.cos(a), 5)); }
  parts.gold.push(cyl(0.5, 0.35, ktop - 0.2, ktop + 0.8, KX, KZ, 8), box(KX - 0.15, KX + 0.15, ktop + 0.8, ktop + 5, KZ - 0.15, KZ + 0.15),
    box(KX - 1.2, KX + 1.2, ktop + 3.4, ktop + 3.7, KZ - 0.15, KZ + 0.15)); // [est.] 4 m

  // The south facade, two storeys between carved cornices [Boase p.78]: three stepped rings of slightly pointed arch
  // round each portal, the west portal open (dark), the east one blocked; lintels and tympana as plain recessed panels
  // [WP-HS]. Above, twin windows in the same arches, and a smaller window on each side in the string courses.
  const portal = [FMID - 3.6, FMID + 3.6];
  parts.facade.push(box(FX0, FX1, LOW, 0, FACE - 3, FACE + 0.5)); // the footing under the threshold
  [[5.6, 3.0, 0], [4.7, 2.6, 0.5], [3.8, 2.2, 1.0]].forEach(([w, rise, back]) =>
    parts.facade.push(faceS(FMID, FX1 - FX0, 0, MID_CORNICE, FACE - back, 0.5, portal.map(x => ({ x: x - FMID, w, spring: 5.2, rise })))));
  parts.facade.push(box(FX0, FX1, 0, MID_CORNICE, FACE - 3, FACE - 1.5)); // the back wall: tympana and the blocked door
  parts.facade.push(box(FX0, FX1, MID_CORNICE, TOP - 0.5, 16.6, FACE - 1.15)); // behind the upper windows
  parts.dark.push(box(portal[0] - 1.7, portal[0] + 1.7, 0, 4.5, FACE - 1.5, FACE - 1.45)); // the open door
  parts.facade.push(box(FX0 - 0.3, FX1 + 0.3, MID_CORNICE, MID_CORNICE + 0.6, FACE - 1, FACE + 0.7)); // the central cornice, its ledge
  const up = MID_CORNICE + 0.6, hUp = TOP - 0.7 - up;
  parts.facade.push(faceS(FMID, FX1 - FX0, up, hUp, FACE, 0.5, [
    ...portal.map(x => ({ x: x - FMID, w: 4.4, spring: 3.4, rise: 2.4, sill: 0.8 })),
    ...[-6.4, 6.4].map(x => ({ x, w: 1.1, spring: 2.6, rise: 0.6, sill: 2.4 }))]));
  parts.facade.push(faceS(FMID, FX1 - FX0, up, hUp, FACE - 0.5, 0.6, portal.map(x => ({ x: x - FMID, w: 2.2, spring: 3.8, rise: 1.2, sill: 1.4 }))));
  for (const x of portal) parts.dark.push(box(x - 1.1, x + 1.1, up + 1.4, up + 6.2, FACE - 1.15, FACE - 1.1));
  for (const x of [FMID - 6.4, FMID + 6.4]) parts.dark.push(box(x - 0.55, x + 0.55, up + 2.4, up + 5.6, FACE - 0.55, FACE - 0.5));
  parts.facade.push(box(FX0 - 0.3, FX1 + 0.3, TOP - 0.7, TOP, FACE - 1, FACE + 0.5)); // the top cornice
  // The Immovable Ladder, cedar, on the ledge under the east window [WP-HS, Madain]: ~3 m, leaning on the sill [est.].
  const lx = portal[1] + 0.9, lean = Math.atan2(0.7, 3);
  const ladder = [box(-0.45, -0.37, 0, 3.1, -0.04, 0.04), box(0.37, 0.45, 0, 3.1, -0.04, 0.04)];
  for (let k = 0; k < 7; k++) ladder.push(box(-0.4, 0.4, 0.3 + k * 0.42, 0.36 + k * 0.42, -0.03, 0.03));
  parts.ladder.push(...ladder.map(g => g.rotateX(-lean).translate(lx, up, FACE + 0.55)));
  // The Calvary chapel's porch east of the facade, with the small "blue-domed" Chapel of the Franks [Madain] [est. size].
  parts.stone.push(box(FX1, FX1 + 6, LOW, 11, FACE - 3.5, FACE + 4.5));
  parts.domes.push(cyl(2.2, 2.2, 11, 12, FX1 + 3, FACE + 0.5, 12), lathe(2.2, 0.8, 12, FX1 + 3, FACE + 0.5, 12));

  // The bell tower, square, west of the facade and across its cornices (Eichmann, 5704607762): a tall plain base, a
  // storey with one blind pointed arch a face, then storeys of paired round-headed openings. Built "four-storied …
  // crowned with a cupola" [Boase p.79], read here as the blind-arch storey and three open ones over the base (the
  // brief's reading); the cupola fell in 1546 and two storeys in 1719, leaving one under a hipped red tile roof.
  const h = TS / 2, faces = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  const around = (geo, into) => faces.forEach(a => into.push(geo.clone().rotateY(a).translate(TX, 0, TZ)));
  parts.stone.push(box(TX - h, TX + h, LOW, T_MID, TZ - h, TZ + h));
  around(box(-h - 0.3, h + 0.3, T_BASE - 0.4, T_BASE, h - 0.1, h + 0.3), parts.stone); // string course
  around(faceS(0, TS, T_BASE, T_MID - T_BASE, h + 0.4, 0.4, [{ x: 0, w: 6, spring: 3, rise: 3.4, sill: 0.4 }]), parts.stone);
  around(box(-0.15, 0.15, T_BASE + 3, T_BASE + 4.2, h, h + 0.05), parts.dark); // a slit window in each blind arch
  const openStorey = (y0, stone, dark) => {
    around(box(-h - 0.3, h + 0.3, y0, y0 + 0.4, h - 0.1, h + 0.3), stone);
    around(faceS(0, TS, y0 + 0.4, STOREY - 0.4, h, 0.7, [-1.8, 1.8].map(x => ({ x, w: 2.2, spring: 3.4, rise: 1.1, sill: 1 }))), stone);
    dark.push(box(TX - h + 0.7, TX + h - 0.7, y0, y0 + STOREY, TZ - h + 0.7, TZ + h - 0.7));
    for (const x of [-1.8, 1.8]) around(box(x - 0.15, x + 0.15, y0 + 1, y0 + 4.4, h - 0.4, h - 0.1), stone); // the colonnettes splitting each opening
  };
  openStorey(T_MID, parts.stone, parts.dark);
  parts.stone.push(box(TX - h, TX + h, T_TODAY - 0.01, T_TODAY + 0.3, TZ - h, TZ + h)); // the floor between storeys
  parts.tiles.push(finish(new THREE.ConeGeometry((h + 0.7) * Math.SQRT2, 2.6, 4, 1).rotateY(Math.PI / 4).translate(TX, T_TODAY + 1.6, TZ)),
    box(TX - h - 0.7, TX + h + 0.7, T_TODAY + 0.2, T_TODAY + 0.3, TZ - h - 0.7, TZ + h + 0.7)); // eaves
  for (let k = 1; k < 3; k++) openStorey(T_MID + k * STOREY, parts.old, parts.oldDark);
  parts.old.push(box(TX - h - 0.3, TX + h + 0.3, T_FULL, T_FULL + 0.6, TZ - h - 0.3, TZ + h + 0.3)); // top cornice
  parts.old.push(cyl(3, 3, T_FULL + 0.6, T_FULL + 2.4, TX, TZ, 8), lathe(3.1, 0.75, T_FULL + 2.4, TX, TZ, 8)); // the cupola [conjecture]

  // The Ethiopian court on St Helena's roof: its low plastered dome on an arcaded drum with grilled openings, and small
  // cells round the court (Eichmann photo). No date for the dome is given, so it shows in every state.
  const [ex, ez] = [-489.8 - ax, -44.3 - az];
  parts.plaster.push(cyl(3.3, 3.3, TERRACE, TERRACE + 1.9, ex, ez, 16), lathe(3.6, 0.55, TERRACE + 1.9, ex, ez, 16));
  for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * Math.PI * 2; parts.dark.push(box(-0.35, 0.35, TERRACE + 0.4, TERRACE + 1.5, 0, 0.05).translate(0, 0, 3.32).rotateY(a).translate(ex, 0, ez)); }
  for (const [x, z, w, d] of [[-8, -9, 4, 3.5], [-9, 5, 3.5, 4], [7, -10, 5, 3.5], [8, 6, 3.5, 3.5]]) parts.plaster.push(box(ex + x - w / 2, ex + x + w / 2, TERRACE, TERRACE + 3, ez + z - d / 2, ez + z + d / 2));

  // Materials: the tower's and chapels' cool grey-white limestone against the facade's warmer gold [the brief's samples].
  const ribbed = (color, ribs) => {
    const m = kit.lead(color);
    m.map = kit.painted((g, w, hh) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, hh); g.fillStyle = '#8a8f96'; for (let k = 0; k < ribs; k++) g.fillRect(k * w / ribs, 0, 2, hh); }, { w: 512, h: 4 }).map;
    return m;
  };
  const stoneM = kit.stone('#c4b7a4'), timber = kit.plain('#7a5a3c', 0, 0.85), dark = kit.plain('#2a241e', 0, 1);
  timber.side = THREE.DoubleSide; // the cone is open, so its inside shows from above
  const mats = {
    stone: stoneM, facade: kit.stone('#baa796'), dark, domes: ribbed('#838c96', 48), plaster: kit.plain('#d0c6ac', 0, 0.9),
    dome: ribbed('#626c7c', 96), tiles: kit.plain('#a96b4e', 0, 0.8), gold: kit.gold(), ladder: timber, cone: timber, old: stoneM, oldDark: dark,
  };
  const group = new THREE.Group(), mesh = {};
  for (const [name, geos] of Object.entries(parts)) {
    const geo = merge(geos);
    geo.attributes.ground.array.fill(LOW);
    const m = mesh[name] = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = ['dark', 'oldDark', 'gold', 'ladder'].includes(name);
    group.add(m);
  }
  function setEra(era) {
    const today = era === 'ottoman' || era === 'today';
    for (const n of ['dome', 'tiles', 'gold', 'ladder']) mesh[n].visible = today;
    for (const n of ['cone', 'old', 'oldDark']) mesh[n].visible = !today;
  }
  setEra('crusader');
  return { group, anchor: ANCHOR, heading: 0, base, setEra };
}
