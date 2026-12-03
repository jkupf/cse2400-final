// The Armenian Cathedral of St James, after docs/research/crusader.md §3: complete by 1162 (John of Würzburg). Aisles
// as tall as the nave, so one block with no clerestory; the apses "masked in a rectangular chevet", a flat east end;
// "a cupola over the crossing, built in the Arab manner on six ribs" [Boase pp.94–95]; the Crusader front of three
// arches on the south, later closed [BW-SJ], shown closed. Fitted to its OSM footprint (way/265410575, 37.0 × 28.0 m).
// PLACEHOLDER: the brief found no photo or text for the exterior dome or any height. Walls 14 m and a drum and dome
// adding about 8 m are the brief's safe guess [est.]; the low dome with six ribs follows Boase's six-rib cupola and is
// not the conical Armenian cap. Replace both once a roof-level photo confirms the form. The 17th-c. west porch and the
// courtyard's khachkars are not built.
// Model frame: heading 0, model x east and z south, y = 0 at the ground's highest point under it.
import * as THREE from 'three';

const ANCHOR = [35.229082929296226, 31.77452934684277]; // scene (-597.8, 394.7)
const X0 = -18.3, X1 = 18.3, Z0 = -13.5, Z1 = 13.5, WALL = 14; // [est.] from OSM
const CX = 7, DRUM_R = 4.5, DRUM_H = 3.5, DOME_R = 4.7, RIBS = 6; // the crossing east of centre [est.], drum + dome ≈ 8 m

export function build(kit) {
  const { finish, merge, archWall } = kit;
  const [ax, az] = kit.project(...ANCHOR);
  const hat = (x, z) => kit.heightAt(ax + x, az + z);
  let hi = -Infinity, lo = Infinity;
  for (let x = X0; x <= X1; x += 3) for (let z = Z0; z <= Z1; z += 3) { const h = hat(x, z); hi = Math.max(hi, h); lo = Math.min(lo, h); }
  const base = hi, LOW = lo - hi - 1;
  const box = (x0, x1, y0, y1, z0, z1) => finish(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const stone = [box(X0, X1, LOW, WALL, Z0, Z1), box(X0 - 0.3, X1 + 0.3, WALL - 0.5, WALL, Z0 - 0.3, Z1 + 0.3)];
  const dark = [], dome = [];
  // The closed south front: three pointed arches in relief, filled flush behind [est. 4 m spans].
  stone.push(archWall(15, 8, 0.4, [-5, 0, 5].map(x => ({ x, w: 4, spring: 4.6, rise: 2.6 }))).translate(-6, 0, Z1 + 0.2));
  // The crossing: a drum with small windows under a low dome; six ribs on it.
  dome.push(finish(new THREE.CylinderGeometry(DRUM_R, DRUM_R, DRUM_H, 24).translate(CX, WALL + DRUM_H / 2, 0)));
  dome.push(kit.dome(Array.from({ length: 7 }, (_, i) => { const a = i / 6 * Math.PI / 2; return [Math.sin(a) * 0.95, Math.cos(a)]; }), DOME_R, { segments: 24 })
    .translate(CX, WALL + DRUM_H, 0));
  for (let k = 0; k < RIBS; k++) {
    const a = k / RIBS * Math.PI * 2;
    for (let i = 0; i < 4; i++) { // each rib as four short boxes following the profile
      const p0 = i / 4 * Math.PI / 2, p1 = (i + 1) / 4 * Math.PI / 2, r0 = DOME_R * Math.cos(p0) + 0.12, r1 = DOME_R * Math.cos(p1) + 0.12;
      const y0 = DOME_R * 0.95 * Math.sin(p0), y1 = DOME_R * 0.95 * Math.sin(p1), len = Math.hypot(r1 - r0, y1 - y0);
      dome.push(finish(new THREE.BoxGeometry(0.3, len, 0.3)).rotateZ(Math.atan2(r0 - r1, y1 - y0))
        .translate((r0 + r1) / 2, WALL + DRUM_H + (y0 + y1) / 2, 0).rotateY(a).translate(CX, 0, 0));
    }
    dark.push(finish(new THREE.ShapeGeometry(new THREE.Shape(kit.archPoints(0.7, 1.2, 0.35, 4)))).translate(0, WALL + 0.9, DRUM_R + 0.03)
      .rotateY(a + Math.PI / RIBS).translate(CX, 0, 0));
  }

  const group = new THREE.Group();
  const mats = { stone: kit.stone('#e8e2d6'), dark: kit.plain('#2a2620', 0, 1), dome: kit.plain('#cfc8bb', 0, 0.9) }; // walls: the brief's normal exposure; the dome stone [est.]
  for (const [name, geos] of Object.entries({ stone, dark, dome })) {
    const geo = merge(geos);
    geo.attributes.ground.array.fill(LOW);
    const m = new THREE.Mesh(geo, mats[name]);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    m.userData.noShadow = name === 'dark';
    group.add(m);
  }
  return { group, anchor: ANCHOR, heading: 0, base };
}
