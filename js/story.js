// The scroll choreography over the city: eras rise and recede as their chapters pass.

export function initStory({ gsap, ScrollTrigger, THREE, lenis, renderer, camera, scene, stops, groups, sun, sky, dome, landmarks, modern, heightAt }) {
  const chapters = stops.map(s => document.getElementById(s.id));
  const eras = stops.slice(1).map(s => s.id).filter(id => id !== 'strata'); // eras[j] is chapter j + 1; the strata closes, no era of its own

  // The opening: the scene starts as a framed card beside the opening text and grows to fill the page.
  // `clip` is where tick() centres the camera's look in that card (its visible part, above the era timeline), and its tween.
  // On phones the header pushes the opening text over the card's top at first, so the look sits low in it.
  const clip = { tween: null, x: 0.5, y: 0.5 };
  gsap.matchMedia().add({ narrow: '(max-width: 40rem)', wide: 'not (max-width: 40rem)' }, ({ conditions }) => {
    Object.assign(clip, conditions.narrow ? { x: 0.5, y: 0.76 } : { x: 0.68, y: 0.59 });
    clip.tween = gsap.fromTo('#scene', { clipPath: conditions.narrow ? 'inset(45% 6% 4% 6%)' : 'inset(30% 6% 6% 42%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '#opening', start: 'top top', end: 'bottom bottom', scrub: 1 } });
  });

  // Each era rises as its chapter arrives and finishes as the camera lands. The later city fabric rises with Ottoman.
  // Herodian is the base layer: it stands from the top of the page, since the opening looks at one of its stones.
  // The tweens drive proxies (riseOf); tick() hands them on, times the map's era toggles (story.shown, js/map.js), and the
  // later city's lowered while the strata sinks it. A scroll refresh re-renders the tweens, so they never write a group's own rise.
  const riseOf = Object.fromEntries(Object.keys(groups).map(g => [g, { value: g === 'herodian' ? 1 : 0 }]));
  for (const era of eras.filter(e => e !== 'herodian')) {
    const rises = era === 'ottoman' ? [riseOf.ottoman, riseOf.later] : riseOf[era];
    gsap.fromTo(rises, { value: 0 }, { value: 1, ease: 'none', scrollTrigger: { trigger: '#' + era, start: 'top 70%', end: 'top top', scrub: 1 } });
  }
  // A landmark lost by an era (`until`) sinks as that era rises, on its own tween so step 6 can move the groups freely.
  // tick() copies these onto each landmark's sink, so landmarks that load later pick up the current value.
  const sinks = Object.fromEntries(eras.map(era => [era, { value: 1 }]));
  for (const era of eras) gsap.fromTo(sinks[era], { value: 1 }, { value: 0, ease: 'none', scrollTrigger: { trigger: '#' + era, start: 'top 70%', end: 'top top', scrub: 1 } });

  // Each caption's progress bar runs across its chapter's time as the active one.
  for (const el of chapters) {
    const bar = el.querySelector('.progress');
    if (bar) gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top center', end: 'bottom center', scrub: true } });
  }

  // In-page links (the timeline, the header's, the fragment dialog's): Lenis glides to the target, so a chapter's top
  // lands on its camera stop. Its own anchors option would leave the browser's jump in place, since it never calls
  // preventDefault. Focus moves to the target's heading, so Tab and screen readers carry on from there.
  const pill = document.querySelectorAll('.eras a');
  document.addEventListener('click', e => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab or window stays the browser's
    const a = e.target.closest('a[href^="#"]'), to = a && document.getElementById(a.hash.slice(1));
    if (!to || document.documentElement.classList.contains('no-3d')) return; // a late boot error: the browser's jump
    e.preventDefault();
    if (a.closest('dialog')) { a.closest('dialog').close(); lenis.start(); } // the dialog stopped Lenis; its toggle event restarts it too late
    lenis.scrollTo(to);
    const h = to.querySelector('h2, h3') ?? to;
    if (!h.matches('a, button, input, [tabindex]')) h.tabIndex = -1;
    h.focus({ preventScroll: true });
  });

  // The active chapter: earlier eras recede to the limestone of the later city, the rest keep their own colour. In the
  // city as it stands (the map), every era is that limestone: Jerusalem stone, required on every facade since 1918.
  const limestone = groups.later.userData.color;
  const story = { active: -1, shown: Object.fromEntries(Object.keys(groups).map(g => [g, { value: 1 }])) };
  document.documentElement.classList.add('story'); // only now may css/site.css hide the inactive captions
  function setActive(i) {
    if (i === story.active) return;
    story.active = i;
    document.documentElement.dataset.era = stops[i].id;
    chapters.forEach((el, j) => el.classList.toggle('active', j === i));
    pill.forEach((a, j) => j + 1 === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
    paint();
  }
  function paint() {
    const i = story.active;
    eras.forEach((era, j) => {
      const mesh = groups[era].children[0];
      if (!mesh) return; // an era with no buildings yet
      const c = modern.on || (j + 1 < i && stops[i].id !== 'strata') ? limestone : groups[era].userData.color; // the strata shows each layer in its own stone
      gsap.to(mesh.material.color, { r: c.r, g: c.g, b: c.b, duration: 1, overwrite: true });
    });
  }
  setActive(0); // the header can push the opening below the centre line at the top of the page
  // The strata stays active to the page's end, as it does on the way down, so a jump past it (a scrollbar drag) still lands on it.
  chapters.forEach((el, i) => ScrollTrigger.create({ trigger: el, start: 'top center', end: i === chapters.length - 1 ? 'max' : 'bottom center', onToggle: self => self.isActive && setActive(i) }));

  // The light: the sun swings between the two stops around u, at a fixed distance so its shadow camera stays valid,
  // and the fill and haze shift with it so the whole scene changes tone.
  const C = c => new THREE.Color(c);
  const suns = stops.map(({ sun: s }) => ({ dir: new THREE.Vector3(...s.dir).normalize(), color: C(s.color), intensity: s.intensity, sky: C(s.sky), ground: C(s.ground), fill: s.fill, haze: C(s.haze), elev: s.elev }));
  const dir = new THREE.Vector3();
  // The objects: each chapter's list hangs at its landmark, at full size when the camera is at its stop.
  const lists = chapters.map(el => el.querySelector('.fragments'));
  const anchors = stops.map(s => new THREE.Vector3(...(s.card ?? s.look)));
  const near = stops.map((s, i) => anchors[i].distanceTo(new THREE.Vector3(...s.cam)));
  const v = new THREE.Vector3();

  // The strata (the closing chapter): the six era groups lift apart, layer i at i × gap × split, the lower five cut to a box
  // over the Haram and the Holy Sepulchre and the Ottoman one on top whole, with the full wall circuit; the later city sinks away, the lost buildings return in their own layers, each layer gets an ink
  // outline and its <li> as a label, and then all settle back to the city as it stands. The chapter has no caption of its own
  // (css/site.css), so one scrubbed timeline runs from its top at the centre, as the Ottoman card leaves, to the end of
  // #map's tilt (300vh: the 200vh chapter, then #map's 150vh less a screen): the later city sinks (0–0.06), the layers
  // split as the camera climbs (0.06–0.33), hold, then settle as the map card comes up and the tilt begins (0.52–0.77).
  // The later city returns last (0.77–0.87), after the lost buildings have gone, so the two never draw together (the
  // phone's budget), and all is back well before the tilt ends, where Explore opens the map unclipped.
  const strata = story.strata = { split: 0, sink: 0, lost: 0 };
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#strata', start: 'top center', endTrigger: '#map', end: 'bottom bottom', scrub: 1 } })
    .fromTo(strata, { sink: 0 }, { sink: 1, duration: 0.06 }, 0)
    .fromTo(strata, { split: 0 }, { split: 1, duration: 0.27, ease: 'power1.inOut' }, 0.06)
    .fromTo(strata, { split: 1 }, { split: 0, duration: 0.25, ease: 'power1.inOut', immediateRender: false }, 0.52)
    .fromTo(strata, { sink: 1 }, { sink: 0, duration: 0.1, immediateRender: false }, 0.77)
    // Then the city as it stands rises through the tilt's last stretch (city.js loadModern, shading.js `today`), so
    // Explore, which waits for the tilt's end, always opens the map on it; scrolling back up takes it away again.
    .fromTo(modern.rise, { value: 0 }, { value: 1, duration: 0.12, immediateRender: false }, 0.88)
    .set({}, {}, 1); // the timeline's length, so its fractions are of the whole scroll
  const narrow = matchMedia('(max-width: 40rem)'), phone = matchMedia('(pointer: coarse)').matches;
  // Phones keep under 100 draw calls at the widest split: only the Temple and Constantine's church return, and two
  // landmarks that sit apart from the rest are hidden, and the layers get no outlines. Nea, St James, the Citadel and its
  // minaret fall outside the box.
  const BACK = phone ? new Set(['temple', 'holy-sepulchre']) : null;
  const HIDE = new Set(['nea', 'st-james', 'citadel', 'citadel-minaret', ...(phone ? ['st-mary-germans', 'christ-church'] : [])]);
  // Today the Herodian street and the southern stairs lie excavated, but phones keep them in their Ottoman state (hidden):
  // the map's whole city leaves no room for their 5 calls.
  const BURIED = new Set(phone ? ['herodian-street', 'southern-stairs'] : []);
  // The box, x0 x1 z0 z1 in scene metres, as four planes every era and landmark material below Ottoman shares. Set up once and parked far
  // out (a change in the number of planes would recompile every shader); tick() moves them in. The outlines aren't clipped:
  // they lie on the planes.
  const BOX = [-620, 250, -400, 320], edges = [-BOX[0], BOX[1], -BOX[2], BOX[3]];
  const planes = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].map(n => new THREE.Plane(new THREE.Vector3(...n), 1e6));
  renderer.localClippingEnabled = true;
  const clipTo = root => root.traverse(o => {
    for (const m of [].concat(o.material ?? [])) if (m.clippingPlanes !== planes) { m.clippingPlanes = planes; m.needsUpdate = true; }
  });
  for (const era of eras) if (era !== 'ottoman') clipTo(groups[era]); // the top layer stands whole: the full wall circuit
  const [x0, x1, z0, z1] = BOX, ring = [];
  const edge = (ax, az, bx, bz) => {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 15);
    for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; ring.push(new THREE.Vector3(x, heightAt(x, z) + 0.5, z)); }
  };
  edge(x0, z0, x1, z0); edge(x1, z0, x1, z1); edge(x1, z1, x0, z1); edge(x0, z1, x0, z0);
  const ringGeo = new THREE.BufferGeometry().setFromPoints(ring), palette = getComputedStyle(document.documentElement);
  const outlines = eras.map(era => {
    const line = new THREE.LineLoop(ringGeo, new THREE.LineBasicMaterial({ color: palette.getPropertyValue(`--${era}-ink`).trim() }));
    line.visible = false;
    groups[era].add(line); // after children 0 and 1, which tick() reads
    return line;
  });
  const section = document.getElementById('strata'), labels = [...section.querySelectorAll('.layers li')]; // bottom to top, as eras
  const middle = new THREE.Vector3((x0 + x1) / 2, heightAt((x0 + x1) / 2, (z0 + z1) / 2) + 15, (z0 + z1) / 2);

  story.tick = u => {
    const gap = (narrow.matches ? 120 : 90) * strata.split;
    strata.lost = Math.min(Math.max((gap - 60) / 15, 0), 1); // the lost buildings return once the layers are 60 m apart
    eras.forEach((era, i) => { groups[era].position.y = i * gap; outlines[i].visible = !phone && strata.split > 0.02 && era !== 'ottoman'; });
    const k = Math.min(strata.split / 0.2, 1); // the box closes in from 1.5 km out as the split begins
    planes.forEach((p, j) => p.constant = strata.split > 0 ? edges[j] + (1 - k) * 1500 : 1e6);
    // A flattened era would lie on the terrain as stray slabs and lines, so it isn't drawn until it starts to rise.
    // Its platform (city.js `keep`) takes the era's rise without the toggle, so it stands while the rest sinks.
    for (const [name, g] of Object.entries(groups)) {
      const own = riseOf[name].value * (name === 'later' ? 1 - strata.sink : 1), r = own * story.shown[name].value, lines = g.children[1];
      g.userData.rise.value = r;
      if (g.userData.keep) g.userData.keep.rise.value = own;
      g.visible = (g.userData.keep ? own : r) > 0;
      // The survey lines show only while the group rises, then give way to the stone.
      if (lines) { lines.material.opacity = 0.35 * Math.min((1 - r) * 5, 1); lines.visible = r > 0 && r < 1; }
    }
    // The city as it stands: past halfway through its rise, the landmarks take their 'today' state, the trees swap and
    // every era turns to limestone.
    const on = modern.rise.value > 0.5;
    if (on !== modern.on) { modern.on = on; modern.flip(on); paint(); document.documentElement.toggleAttribute('data-today', on); } // sound.js plays today's track
    modern.show(modern.rise.value > 0); // squashed under the ground, the modern city isn't drawn at all (nor hit by the map's rays)
    // Landmarks arrive after the first frame, so their sink and era state are applied here rather than once.
    // In the strata each shows its own era's state in its own layer (modules know the era ids and 'today', not 'strata':
    // it stands as Ottoman).
    const id = stops[story.active].id, now = on ? 'today' : id === 'strata' ? 'ottoman' : id, split = strata.split > 0;
    for (const l of landmarks) {
      if (l.until) l.sink.value = Math.max(sinks[l.until]?.value ?? 1, !BACK || BACK.has(l.name) ? strata.lost : 0);
      if (l.until) l.group.visible = l.sink.value > 0; // a sunk landmark isn't drawn at all
      if (HIDE.has(l.name)) l.group.visible = !split && (!l.until || l.sink.value > 0); // only these: herodian-street hides itself
      const state = strata.lost > 0 ? l.era : on && BURIED.has(l.name) ? 'ottoman' : now; // as they start back, not halfway: two states at once would cost the phone 2 draw calls
      if (l.setEra && l.state !== state) { l.setEra(l.state = state); l.clipped = false; } // switches with setActive, as the recede does
      if (!l.clipped) { if (l.era !== 'ottoman') clipTo(l.group); l.clipped = true; } // again after a switch, which may swap in a material not yet clipped
    }
    // The opening card is off-centre, so the view is shifted to centre the camera's look in it, back to centred as it opens.
    const shift = 1 - (clip.tween?.progress() ?? 1);
    if (shift > 0) camera.setViewOffset(innerWidth, innerHeight, (0.5 - clip.x) * shift * innerWidth, (0.5 - clip.y) * shift * innerHeight, innerWidth, innerHeight);
    else if (camera.view?.enabled) camera.clearViewOffset();
    camera.updateMatrixWorld(); // project with this frame's camera, not the last render's
    lists.forEach((ul, i) => {
      if (!ul) return; // the opening has no objects
      v.copy(anchors[i]).project(camera);
      let shown = i === story.active && v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1; // landmark in view, not behind the camera
      if (shown) {
        const k = Math.min(near[i] / camera.position.distanceTo(anchors[i]), 1.5);
        ul.style.transform = `translate(${(v.x + 1) / 2 * innerWidth}px, ${(1 - v.y) / 2 * innerHeight}px) scale(${k}) translate(var(--at))`;
        const r = ul.getBoundingClientRect(); // and the whole list on screen: as the camera flies on, it fades rather than slides off an edge
        shown = r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight;
      }
      ul.classList.toggle('shown', shown); // css/site.css fades it, then hides it from Tab
    });
    // The strata's labels, beside their layers (left on phones, at 80 % across on desktop), once the layers are far enough
    // apart for them not to overlap.
    const shown = Math.min(Math.max((strata.split - 0.75) / 0.2, 0), 1);
    labels.forEach(li => li.style.opacity = shown);
    if (shown) {
      const at = labels.map((li, i) => (1 - v.copy(middle).setY(middle.y + i * gap).project(camera).y) / 2 * innerHeight);
      // Seen from above, the layers stand closer on screen than a label is tall: stack the labels bottom up at least a label
      // apart, then centre the stack on the layers.
      const ys = [...at], hs = labels.map(li => li.offsetHeight + 4);
      for (let i = 1; i < ys.length; i++) ys[i] = Math.min(ys[i], ys[i - 1] - (hs[i - 1] + hs[i]) / 2);
      const shift = (at[0] + at.at(-1) - ys[0] - ys.at(-1)) / 2;
      labels.forEach((li, i) => li.style.transform = `translate(${narrow.matches ? 8 : innerWidth * 0.8}px, ${ys[i] + shift}px) translate(0, -50%)`);
    }

    const n = stops.length - 1, i = Math.min(Math.floor(u * n), n - 1), f = u * n - i, a = suns[i], b = suns[i + 1];
    sun.position.copy(dir.lerpVectors(a.dir, b.dir, f).normalize());
    sun.color.lerpColors(a.color, b.color, f);
    sun.intensity = a.intensity + (b.intensity - a.intensity) * f;
    sky.color.lerpColors(a.sky, b.sky, f);
    sky.groundColor.lerpColors(a.ground, b.ground, f);
    // Once the sky image has loaded it carries most of the fill, turned so its sun sits on ours; the hemisphere stays as a tint.
    const fill = a.fill + (b.fill - a.fill) * f;
    sky.intensity = scene.environment ? fill * 0.7 : fill;
    scene.environmentIntensity = fill * 0.45; // the noon image has its own sun, which would light the ground twice
    scene.environmentRotation.y = Math.atan2(dir.x, dir.z);
    scene.fog.color.copy(scene.background.lerpColors(a.haze, b.haze, f));
    // The sky's sun: the light's azimuth, at the stop's sky elevation, so dawn and sunset skies read as such.
    const elev = THREE.MathUtils.degToRad(a.elev + (b.elev - a.elev) * f);
    dome.material.uniforms.sunPosition.value.set(dir.x, 0, dir.z).normalize().multiplyScalar(Math.cos(elev)).setY(Math.sin(elev));
  };

  return story;
}
