// The scroll choreography over the city: eras rise and recede as their chapters pass.

export function initStory({ gsap, ScrollTrigger, THREE, lenis, camera, scene, stops, groups, sun, sky, landmarks }) {
  const chapters = stops.map(s => document.getElementById(s.id));
  const eras = stops.slice(1).map(s => s.id); // eras[j] is chapter j + 1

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
  for (const g of Object.values(groups)) g.userData.rise.value = 0;
  groups.herodian.userData.rise.value = 1;
  for (const era of eras.filter(e => e !== 'herodian')) {
    const rises = era === 'ottoman' ? [groups.ottoman.userData.rise, groups.later.userData.rise] : groups[era].userData.rise;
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

  // The timeline: Lenis glides to the chapter, whose top lands on its camera stop. Its own anchors option
  // would leave the browser's jump in place, since it never calls preventDefault.
  const pill = document.querySelectorAll('.eras a');
  document.querySelector('.eras').addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    e.preventDefault();
    lenis.scrollTo(a.hash);
  });

  // The active chapter: earlier eras recede to the limestone of the later city, the rest keep their own colour.
  const limestone = groups.later.userData.color;
  const story = { active: -1 };
  document.documentElement.classList.add('story'); // only now may css/site.css hide the inactive captions
  function setActive(i) {
    if (i === story.active) return;
    story.active = i;
    document.documentElement.dataset.era = stops[i].id;
    chapters.forEach((el, j) => el.classList.toggle('active', j === i));
    pill.forEach((a, j) => j + 1 === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
    eras.forEach((era, j) => {
      const mesh = groups[era].children[0];
      if (!mesh) return; // an era with no buildings yet
      const c = j + 1 < i ? limestone : groups[era].userData.color;
      gsap.to(mesh.material.color, { r: c.r, g: c.g, b: c.b, duration: 1, overwrite: true });
    });
  }
  setActive(0); // the header can push the opening below the centre line at the top of the page
  chapters.forEach((el, i) => ScrollTrigger.create({ trigger: el, start: 'top center', end: 'bottom center', onToggle: self => self.isActive && setActive(i) }));

  // The light: the sun swings between the two stops around u, at a fixed distance so its shadow camera stays valid,
  // and the fill and haze shift with it so the whole scene changes tone.
  const C = c => new THREE.Color(c);
  const suns = stops.map(({ sun: s }) => ({ dir: new THREE.Vector3(...s.dir).normalize(), color: C(s.color), intensity: s.intensity, sky: C(s.sky), ground: C(s.ground), fill: s.fill, haze: C(s.haze) }));
  const dir = new THREE.Vector3();
  // The objects: each chapter's list hangs at its landmark, at full size when the camera is at its stop.
  const lists = chapters.map(el => el.querySelector('.fragments'));
  const anchors = stops.map(s => new THREE.Vector3(...(s.card ?? s.look)));
  const near = stops.map((s, i) => anchors[i].distanceTo(new THREE.Vector3(...s.cam)));
  const v = new THREE.Vector3();

  story.tick = u => {
    // A flattened era would lie on the terrain as stray slabs and lines, so it isn't drawn until it starts to rise.
    for (const g of Object.values(groups)) {
      const r = g.userData.rise.value, lines = g.children[1];
      g.visible = r > 0;
      // The survey lines show only while the group rises, then give way to the stone.
      if (lines) { lines.material.opacity = 0.35 * Math.min((1 - r) * 5, 1); lines.visible = r < 1; }
    }
    // Landmarks arrive after the first frame, so their sink and era state are applied here rather than once.
    const id = stops[story.active].id;
    for (const l of landmarks) {
      if (l.until) l.group.visible = (l.sink.value = sinks[l.until]?.value ?? 1) > 0; // a sunk landmark isn't drawn at all
      if (l.setEra && l.state !== id) l.setEra(l.state = id); // switches with setActive, as the recede does
    }
    // The opening card is off-centre, so the view is shifted to centre the camera's look in it, back to centred as it opens.
    const shift = 1 - (clip.tween?.progress() ?? 1);
    if (shift > 0) camera.setViewOffset(innerWidth, innerHeight, (0.5 - clip.x) * shift * innerWidth, (0.5 - clip.y) * shift * innerHeight, innerWidth, innerHeight);
    else if (camera.view?.enabled) camera.clearViewOffset();
    camera.updateMatrixWorld(); // project with this frame's camera, not the last render's
    lists.forEach((ul, i) => {
      if (!ul) return; // the opening has no objects
      v.copy(anchors[i]).project(camera);
      const shown = i === story.active && v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1; // landmark in view, not behind the camera
      ul.style.visibility = shown ? 'visible' : 'hidden'; // hidden, not transparent, so Tab skips it
      if (!shown) return;
      const k = Math.min(near[i] / camera.position.distanceTo(anchors[i]), 1.5);
      ul.style.transform = `translate(${(v.x + 1) / 2 * innerWidth}px, ${(1 - v.y) / 2 * innerHeight}px) scale(${k}) translate(var(--at))`;
    });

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
  };

  return story;
}
