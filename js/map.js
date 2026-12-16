// The map (3D only): after the strata, scrolling through #map tilts the camera into an isometric view of the whole Old City,
// and reaching its end hands it to the visitor on an orthographic camera with MapControls: pan, zoom and turn, era toggles,
// a tooltip on hover and the detail panel (js/sites.js) on click. "Continue the story" (or Escape) glides back and lets the
// page scroll again. The toggles go through story.shown, which story.js's tick multiplies into each era's rise.
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { gsap } from 'gsap';
import { showSite, closeSite, eraLabel } from './sites.js';

const ELEV = Math.atan(1 / Math.SQRT2); // true isometric: 35.26° down
const BEARING = THREE.MathUtils.degToRad(200); // compass bearing from the target to the camera: from the south-south-west
const TARGET = new THREE.Vector3(-260, 760, -40); // over the walled city's middle
const CITY = [-900, 200, -620, 450]; // x0 x1 z0 z1: the wall circuit's extent (OSM walls and Haram), which the view's centre keeps over
const HB = 1000; // the orthographic frustum's half-height at zoom 1, in metres
const FOV = 30, TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2)); // the perspective's fov at the end of the tilt, near-orthographic
const REACH = 1 / Math.sin(ELEV), DEPTH = 1 / Math.tan(ELEV); // ground reached, and view depth gained, per metre up the screen
const RELIEF = 250; // [est.] slack for the hills and towers above and below the target
const dir = new THREE.Vector3(Math.cos(ELEV) * Math.sin(BEARING), Math.sin(ELEV), -Math.cos(ELEV) * Math.cos(BEARING));

export function initMap({ renderer, camera, scene, groups, landmarks, terrain, story, lenis, sun, rows }) {
  const html = document.documentElement, canvas = renderer.domElement;
  const ui = document.querySelector('.map-ui'), tip = document.querySelector('.tip');
  const toggles = [...ui.querySelectorAll('input')];
  const sitesBox = document.querySelector('.sites-box'), list = sitesBox.querySelector('.sites');
  sitesBox.open = false; // over the scene the list waits behind its summary; the plain page shows it
  let drop; // the list drops down from its summary and folds back up (the Web Animations API: CSS can't yet tween to auto height everywhere)
  sitesBox.querySelector('summary').addEventListener('click', e => {
    e.preventDefault();
    const from = sitesBox.open ? list.getBoundingClientRect().height : 0, fade = from && +getComputedStyle(list).opacity, open = !(drop ? drop.open : sitesBox.open);
    drop?.cancel();
    sitesBox.open = true;
    const to = open ? list.scrollHeight : 0;
    drop = list.animate({ height: [`${from}px`, `${to}px`], opacity: [fade, +open], overflow: ['hidden', 'hidden'] },
      { duration: 550, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
    drop.open = open;
    sitesBox.classList.toggle('dropped', open);
    drop.onfinish = () => { sitesBox.open = open; drop = null; };
  });
  // The card's handover between the story and the map: measure, switch html.map, measure, then tween from the old box to
  // the new (FLIP), the title and text folding away; read before cancelling, so an interrupted run reverses from where it is.
  const card = sitesBox.parentElement, intro = [...card.children].filter(el => el !== sitesBox);
  const EASE = { duration: 550, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' };
  let docking = [];
  const fold = (el, h) => { const s = getComputedStyle(el); return { height: `${h}px`, marginTop: s.marginTop, marginBottom: s.marginBottom, opacity: s.opacity }; };
  function dock(on) {
    const a = card.getBoundingClientRect(), from = intro.map(el => fold(el, el.offsetHeight));
    for (const x of docking) x.cancel();
    html.classList.toggle('map', on);
    const b = card.getBoundingClientRect(), to = intro.map(el => fold(el, on ? 0 : el.scrollHeight));
    docking = [
      card.animate({ translate: [`${a.left - b.left}px ${a.top - b.top}px`, '0 0'], width: [`${a.width}px`, `${b.width}px`], height: [`${a.height}px`, `${b.height}px`], overflow: ['hidden', 'hidden'] }, EASE),
      ...intro.map((el, i) => el.animate([{ ...from[i], overflow: 'hidden', visibility: 'visible' }, { ...to[i], overflow: 'hidden', visibility: 'visible' }], EASE)),
    ];
  }

  const map = { t: 0, camera, active: false };
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 10000);
  const controls = new MapControls(ortho, canvas);
  Object.assign(controls, { enabled: false, enableDamping: true, dampingFactor: 0.12, zoomToCursor: true, keyPanSpeed: 40, keyRotateSpeed: 6, minPolarAngle: Math.PI / 2 - ELEV, maxPolarAngle: Math.PI / 2 - ELEV });
  controls.listenToKeyEvents(window); // arrows pan (Shift turns) in the map; while disabled, in the story, the controls ignore them

  // The story's own values, eased toward the map's by map.t.
  const FOV0 = camera.fov, NEAR0 = camera.near, FOG0 = scene.fog.density, SHADOW0 = sun.shadow.camera.far;
  const box = new THREE.Box3().setFromObject(terrain), LAND = [box.min.x, box.max.x, box.min.z, box.max.z];
  // Per viewport: the default half-height h0 (about 1.5 km of city across, less on a tall phone), the zoom-out limit that keeps
  // the terrain's cut edge out of frame at any turn, the perspective distance that frames h0 at FOV, and the map's haze.
  let aspect, reach, h0, dist, fog;
  function resize() {
    aspect = innerWidth / innerHeight;
    reach = Math.hypot(aspect, REACH) * HB; // ground from the target to the frame's farthest corner, at zoom 1
    controls.minZoom = reach / (Math.min(LAND[1] - LAND[0], LAND[3] - LAND[2]) / 2 - RELIEF);
    controls.maxZoom = HB / 40;
    h0 = HB / Math.max(controls.minZoom, HB * aspect / 760);
    dist = h0 / TAN;
    fog = 0.35 / dist; // about a tenth haze at the target, as far off as the camera is
    Object.assign(ortho, { left: -aspect * HB, right: aspect * HB, top: HB, bottom: -HB });
    ortho.zoom = Math.min(Math.max(ortho.zoom, controls.minZoom), controls.maxZoom);
    ortho.updateProjectionMatrix();
  }
  resize();

  // Scrolling through #map tilts the camera from the strata's split view to the iso one, as the layers settle (story.js).
  const tilt = gsap.fromTo(map, { t: 0 }, { t: 1, ease: 'none', scrollTrigger: { trigger: '#map', start: 'top bottom', end: 'bottom bottom', scrub: 1 } }).scrollTrigger;
  const iso = new THREE.Vector3(), flat = new THREE.Matrix4();
  let bent = false;
  // Near and far hug the ground in view, so the sun's two shadow cascades (split between them) cover it all and nothing else.
  const span = halfH => [dist - halfH * DEPTH - RELIEF, dist + halfH * DEPTH + RELIEF];
  function pose(pos, at) {
    const e = THREE.MathUtils.smootherstep(map.t, 0, 1);
    if (e > 0) { pos.lerp(iso.copy(dir).multiplyScalar(dist).add(TARGET), e); at.lerp(TARGET, e); }
    const [near, far] = span(h0);
    const fov = FOV0 + (FOV - FOV0) * e, n = NEAR0 + (Math.max(near, NEAR0) - NEAR0) * e;
    // The tilt's last stretch flattens the perspective into the map's own orthographic projection (the target plane holds
    // still), so the map takes over on the very same image. Rebuilt each frame while it lasts: a resize would undo it.
    const w = THREE.MathUtils.smoothstep(e, 0.7, 1);
    if (camera.fov !== fov || camera.near !== n || w > 0 || bent) {
      camera.fov = fov; camera.near = n; camera.updateProjectionMatrix();
      bent = w > 0;
      if (bent) {
        const m = camera.projectionMatrix.elements, o = flat.makeOrthographic(-aspect * h0, aspect * h0, h0, -h0, n, camera.far).elements;
        for (let i = 0; i < 16; i++) m[i] += (o[i] - m[i]) * w;
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      }
    }
    scene.fog.density = FOG0 + (fog - FOG0) * e;
    if (!map.active) sun.shadow.camera.far = SHADOW0 + (Math.max(far, SHADOW0) - SHADOW0) * e;
  }

  // The view's centre stays over the walled city, and as far in from the terrain's edge as the frame reaches.
  function clamp() {
    const r = reach / ortho.zoom, t = controls.target;
    const lim = (v, a, b, c, d) => {
      let lo = Math.max(a + r, c), hi = Math.min(b - r, d);
      if (lo > hi) { lo = a + r; hi = b - r; } // the terrain's edge wins over the city's
      return lo > hi ? (lo + hi) / 2 : Math.min(Math.max(v, lo), hi);
    };
    const dx = lim(t.x, LAND[0], LAND[1], CITY[0], CITY[1]) - t.x, dz = lim(t.z, LAND[2], LAND[3], CITY[2], CITY[3]) - t.z;
    t.x += dx; t.z += dz; ortho.position.x += dx; ortho.position.z += dz;
  }

  // What's under the pointer: an OSM building (an era mesh's `bid`) or a hand-built landmark, as its landmarks.json row.
  // The raycaster ignores visibility, so a hit under anything hidden (a toggled-off era, a sunk landmark, a state a
  // landmark's setEra has put away) is passed over; a toggled-off era with a platform stays drawn, so its era is checked too.
  let byOsm = new Map(), byModule = new Map(), all = [];
  rows.then(r => {
    all = r;
    byOsm = new Map(all.map(r => [r.osm, r]));
    byModule = new Map(all.filter(r => r.module).map(r => [r.module, r]));
  });
  const ray = new THREE.Raycaster(), eraOf = new Map(Object.entries(groups).map(([k, g]) => [g, k]));
  function pick(ndc) {
    ray.setFromCamera(ndc, ortho);
    const targets = [terrain, ...Object.values(groups).map(g => g.children[0]).filter(Boolean), ...landmarks.map(l => l.group)];
    hits: for (const hit of ray.intersectObjects(targets, true)) {
      if (!hit.object.isMesh) continue;
      let era = null, land = null;
      for (let o = hit.object; o; o = o.parent) {
        if (!o.visible) continue hits;
        land ??= landmarks.find(l => l.group === o);
        era ??= eraOf.get(o);
      }
      if (hit.object === terrain) return null; // the ground hides whatever's behind it
      if (land) {
        if (story.shown[era].value < 0.5) continue;
        return { key: land.name, row: byModule.get(land.name) ?? { name: land.name, era: land.era }, land, era };
      }
      const record = groups[era].userData.buildings[hit.object.geometry.attributes.bid.getX(hit.face.a)];
      if (!record || (!record.keep && story.shown[era].value < 0.5)) continue;
      return { key: record.osm, row: byOsm.get(record.osm) ?? { name: record.name, era, osm: record.osm }, record, era };
    }
    return null;
  }

  // The highlight: the picked building's edges in ink over a vermilion glow of its faces (two draw calls), plus a ring in
  // the DOM (update()) while it's selected and small on screen, never under 48 px, so a small landmark shows at the widest zoom. Not
  // OutlinePass: phones get no post-processing. Depth-tested, so a landmark's hidden inner parts (the Dome of the Rock's
  // columns) stay hidden, and drawn 3 m toward the camera (update()), which in an orthographic view moves nothing on screen
  // but keeps it off its own faces. Unfogged, so it reads at any zoom. Built once per building, in world space.
  const edgeCache = new Map();
  const highlight = new THREE.Group();
  const outline = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#3b3326', fog: false, transparent: true }));
  const glow = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({
    color: '#e4572e', transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false, toneMapped: false, // one pass, not two: the phone budget
  }));
  glow.renderOrder = 10;
  outline.renderOrder = 11; // both transparent, so the ink draws over the glow
  highlight.add(glow, outline);
  highlight.visible = false;
  scene.add(highlight);
  const mark = document.querySelector('.mark'), seen = new THREE.Vector3(), rim = new THREE.Vector3();
  const concat = arrays => {
    const all = new Float32Array(arrays.reduce((n, a) => n + a.length, 0));
    arrays.reduce((at, a) => (all.set(a, at), at + a.length), 0);
    return new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(all, 3));
  };
  function edgesOf(hit) {
    if (edgeCache.has(hit.key)) return edgeCache.get(hit.key);
    const lines = [], faces = [], m = new THREE.Matrix4();
    const push = (geo, matrix) => {
      const e = new THREE.EdgesGeometry(geo, 20);
      let f = new THREE.BufferGeometry().setAttribute('position', geo.attributes.position);
      f = geo.index ? f.setIndex(geo.index).toNonIndexed() : f.clone(); // its own copy, to move into world space
      if (matrix) { e.applyMatrix4(matrix); f.applyMatrix4(matrix); }
      lines.push(e.attributes.position.array);
      faces.push(f.attributes.position.array);
      e.dispose();
    };
    if (hit.record) push(own(hit)); // already in world space
    else hit.land.group.traverseVisible(o => { if (o.isMesh && !o.isInstancedMesh) push(o.geometry, m.copy(o.matrixWorld)); });
    const fill = concat(faces);
    fill.computeBoundingSphere();
    const geo = { edges: concat(lines), fill, sphere: fill.boundingSphere };
    edgeCache.set(hit.key, geo);
    return geo;
  }
  // Only what is drawn: the edges are CPU geometry at full height, and a toggled-off era or a sunk landmark is squashed only
  // in the shader, so outlining one would draw a building (a lost one, from the list) that isn't there.
  const drawn = hit => {
    if (hit.land) { for (let o = hit.land.group; o; o = o.parent) if (!o.visible) return false; return story.shown[hit.land.era].value > 0.5; }
    return hit.record.keep || story.shown[hit.era].value > 0.5;
  };
  // A building's own triangles, out of its era's merged mesh by `bid` (city.js drops each building's pieces once merged).
  function own(hit) {
    const geo = groups[hit.era].children[0].geometry, pos = geo.attributes.position, bid = geo.attributes.bid, index = geo.index;
    const id = groups[hit.era].userData.buildings.indexOf(hit.record), out = [];
    const n = index ? index.count : pos.count;
    for (let i = 0; i < n; i += 3) {
      const a = index ? index.getX(i) : i;
      if (bid.getX(a) !== id) continue;
      for (let k = 0; k < 3; k++) { const v = index ? index.getX(i + k) : i + k; out.push(pos.getX(v), pos.getY(v), pos.getZ(v)); }
    }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  }
  let lit = null, sphere = null;
  function light(hit) {
    if (hit && !drawn(hit)) hit = null;
    if (hit?.key === lit) return;
    lit = hit?.key ?? null;
    highlight.visible = !!hit;
    if (hit) ({ edges: outline.geometry, fill: glow.geometry, sphere } = edgesOf(hit));
  }

  // Hover: one raycast a frame at most, and only when the mouse has moved. A click (or a tap) that didn't drag opens the panel.
  const ndc = new THREE.Vector2();
  let hover = null, dirty = false, down = null;
  canvas.addEventListener('pointermove', e => {
    if (!map.active || e.pointerType !== 'mouse') return;
    ndc.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    Object.assign(tip.style, { left: `${e.clientX}px`, top: `${e.clientY}px` });
    tip.classList.toggle('flip', e.clientX > innerWidth / 2); // to the cursor's left on the right half, so a long name never runs off the edge
    dirty = e.buttons === 0;
    if (e.buttons) { tip.hidden = true; canvas.style.cursor = ''; }
  });
  canvas.addEventListener('pointerleave', () => { dirty = false; hover = null; tip.hidden = true; if (!panelOpen()) light(null); });
  canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => {
    if (!map.active || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const hit = pick(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2));
    light(hit);
    if (hit) showSite(hit.row); else closeSite();
  });
  const panel = document.getElementById('site'), panelOpen = () => !panel.hidden, phone = matchMedia('(max-width: 40rem)');
  new MutationObserver(() => { if (!panelOpen()) light(hover); }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });

  // The site list: picking one glides the view to it and outlines it too (sites.js opens the panel). Picked from the story,
  // it enters the map first (start(), scrolling to the tilt's end), and enter() glides to it.
  let queued = null;
  document.querySelector('.sites').addEventListener('click', e => {
    const row = all[e.target.closest('button')?.dataset.row];
    if (!row) return;
    if (map.active) go(row); else { queued = row; start(); }
  });
  function go(row) {
    let hit = null, at = new THREE.Vector3();
    const land = row.module && landmarks.find(l => l.name === row.module);
    if (land) hit = { key: land.name, land }; else {
      for (const [era, g] of Object.entries(groups)) {
        const record = g.userData.buildings.find(b => b.osm === row.osm);
        if (record) { hit = { key: record.osm, record, era }; break; }
      }
      if (!hit) return;
    }
    light(hit);
    // To the building itself, not its anchor: the Haram's modules all share one, the Dome of the Rock's centre.
    if (drawn(hit)) at.copy(edgesOf(hit).sphere.center);
    else if (land) land.group.getWorldPosition(at);
    else at.copy(hit.record.centre ?? new THREE.Box3().setFromBufferAttribute(own(hit).attributes.position).getCenter(at));
    // On phones the panel (opened by the button's own listener, before this one) covers the middle: land the building in
    // the band between it and the toggles instead. The view is orthographic, so that's one fixed shift on the ground.
    if (phone.matches && panelOpen()) {
      const top = panel.getBoundingClientRect().bottom, bottom = ui.getBoundingClientRect().top;
      const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -at.y), ray = new THREE.Raycaster(), a = new THREE.Vector3(), b = new THREE.Vector3();
      ortho.updateMatrixWorld();
      ray.setFromCamera({ x: 0, y: 1 - (top + bottom) / innerHeight }, ortho); ray.ray.intersectPlane(ground, a);
      ray.setFromCamera({ x: 0, y: 0 }, ortho); ray.ray.intersectPlane(ground, b);
      at.sub(a.sub(b));
    }
    const t = controls.target, by = { x: 0, z: 0 };
    let px = 0, pz = 0; // moved so far, so the camera moves with the target and clamp() can still push both back
    gsap.to(by, { x: at.x - t.x, z: at.z - t.z, duration: 1, ease: 'power2.inOut', onUpdate: () => {
      t.x += by.x - px; t.z += by.z - pz; ortho.position.x += by.x - px; ortho.position.z += by.z - pz;
      px = by.x; pz = by.z;
    } });
  }

  // The era toggles: each sinks or raises its era, buildings and landmarks, as the story raised it (story.js tick).
  for (const input of toggles) input.addEventListener('change', () => {
    gsap.to(story.shown[input.value], { value: input.checked ? 1 : 0, duration: 1.2, ease: 'power2.inOut', overwrite: true });
    if (!input.checked) light(null); // its building may be sinking
  });

  // Enter once the tilt has finished: the scroll reaches its end (a list pick from the story scrolls there, from above or
  // below), and the map opens when the scrubbed tilt catches up. The orthographic camera takes over at the perspective's
  // framing (its distance too, so the haze doesn't jump), which pose() has flattened to the same projection by then.
  // Phones see the whole city here, a few calls over their 100-call budget (101, 102 with a highlight), so the later city's
  // roof tanks, solar panels and window recesses, under a pixel from this far, aren't drawn in the tilt or the map (98, 99).
  const fine = matchMedia('(pointer: coarse)').matches ? groups.later.children.filter(o => ['tank', 'panel', 'window'].includes(o.name)) : [];
  let pending = false;
  const start = () => lenis.scrollTo(tilt.end, { onComplete: () => { pending = true; } });
  // Scrolling down to the tilt's end opens the map by itself: the page holds there (Lenis stopped) until the tilt catches up.
  // Armed only once the scroll has been a little above the end, so leaving the map there and scrolling on reaches the
  // sections below, and a reload restored among them stays put. Header links to those sections pass straight through.
  let armed = false;
  lenis.on('scroll', () => {
    if (lenis.scroll < tilt.end - 40) armed = true;
    else if (armed && lenis.scroll >= tilt.end - 1) {
      armed = false; // disarmed by a jump through too, or the next scroll down there would pull the page back up
      if (!lenis.userData.to?.classList.contains('more')) { lenis.scrollTo(tilt.end, { immediate: true, force: true }); lenis.stop(); pending = true; }
    }
    if (pending && !lenis.isStopped && Math.abs(lenis.scroll - tilt.end) > 2) pending = false, queued = null; // a list pick's scroll, interrupted: no map after all
  });
  function enter() {
    pending = false;
    lenis.scrollTo(tilt.end, { immediate: true, force: true }); // a native touch fling may have carried on past the stop
    ortho.position.copy(dir).multiplyScalar(dist).add(TARGET);
    ortho.zoom = HB / h0;
    ortho.updateProjectionMatrix();
    controls.target.copy(TARGET);
    controls.update();
    Object.assign(map, { active: true, camera: ortho });
    controls.enabled = true;
    lenis.stop();
    dock(true);
    ui.hidden = false;
    ui.animate({ translate: ['0 100%', '0 0'], opacity: [0, 1] }, EASE);
    if (queued) { go(queued); queued = null; }
    if (!panelOpen()) toggles[0].focus(); // else focus stays in the panel a list pick opened
  }
  // Leave: every era back, then the view glides home and the perspective camera, still at t = 1, takes over.
  function exit() {
    controls.enabled = false;
    closeSite();
    light(null);
    tip.hidden = true;
    canvas.style.cursor = '';
    for (const input of toggles) { input.checked = true; gsap.to(story.shown[input.value], { value: 1, duration: 1.2, ease: 'power2.inOut', overwrite: true }); }
    const t0 = controls.target.clone(), z0 = ortho.zoom, a0 = controls.getAzimuthalAngle(), a1 = Math.atan2(dir.x, dir.z);
    const da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), k = { v: 0 };
    gsap.to(k, { v: 1, duration: 1.2, ease: 'power2.inOut', onUpdate() {
      const a = a0 + da * k.v;
      controls.target.lerpVectors(t0, TARGET, k.v);
      ortho.zoom = z0 + (HB / h0 - z0) * k.v;
      ortho.position.set(Math.cos(ELEV) * Math.sin(a), Math.sin(ELEV), Math.cos(ELEV) * Math.cos(a)).multiplyScalar(dist).add(controls.target);
      ortho.lookAt(controls.target);
    }, onComplete() {
      Object.assign(map, { active: false, camera });
      dock(false);
      ui.hidden = true;
      lenis.start();
      const h = document.getElementById('map-title');
      h.tabIndex = -1;
      h.focus();
    } });
  }
  document.getElementById('back').addEventListener('click', exit);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented && map.active && controls.enabled) exit(); });

  // Each frame, after the path pose and story.tick.
  function update() {
    for (const o of fine) o.visible = map.t === 0;
    if (pending && map.t > 0.999) enter();
    mark.hidden = !(map.active && highlight.visible && panelOpen());
    if (!map.active) return;
    if (controls.enabled) { controls.update(); clamp(); }
    const [near, far] = span(HB / ortho.zoom);
    ortho.near = near; ortho.far = far;
    ortho.updateProjectionMatrix();
    sun.shadow.camera.far = Math.max(far, SHADOW0);
    highlight.position.subVectors(ortho.position, controls.target).setLength(3);
    if (!mark.hidden) {
      ortho.updateMatrixWorld(); // this frame's pan, not last frame's
      seen.copy(sphere.center).project(ortho);
      rim.setFromMatrixColumn(ortho.matrixWorld, 0).multiplyScalar(sphere.radius).add(sphere.center).project(ortho);
      const size = Math.max((rim.x - seen.x) * innerWidth + 16, 48); // the sphere's diameter in pixels, never under 48
      mark.hidden = size > 240; // a building that big on screen is found by its glow alone
      Object.assign(mark.style, { left: `${(seen.x + 1) / 2 * innerWidth}px`, top: `${(1 - seen.y) / 2 * innerHeight}px`, width: `${size}px`, height: `${size}px` });
    }
    if (dirty && controls.enabled) {
      dirty = false;
      hover = pick(ndc);
      tip.hidden = !hover?.row.name; // only named buildings get a label
      if (!tip.hidden) tip.textContent = `${hover.row.name} · ${eraLabel(hover.row.era)}`;
      canvas.style.cursor = hover ? 'pointer' : '';
      if (!panelOpen()) light(hover);
    }
  }

  return Object.assign(map, { pose, update, resize, controls });
}
