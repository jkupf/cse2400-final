// The scroll choreography over the city: eras rise and recede as their chapters pass.

export function initStory({ gsap, ScrollTrigger, THREE, lenis, camera, stops, groups, sun }) {
  const chapters = stops.map(s => document.getElementById(s.id));
  const eras = stops.slice(1).map(s => s.id); // eras[j] is chapter j + 1

  // The opening: the scene starts as a framed card beside the opening text and grows to fill the page.
  gsap.matchMedia().add({ narrow: '(max-width: 40rem)', wide: 'not (max-width: 40rem)' }, ({ conditions }) => {
    gsap.fromTo('#scene', { clipPath: conditions.narrow ? 'inset(45% 6% 4% 6%)' : 'inset(30% 6% 6% 42%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '#opening', start: 'top top', end: 'bottom bottom', scrub: 1 } });
  });

  // Each era rises as its chapter arrives and finishes as the camera lands. The later city fabric rises with Ottoman.
  for (const g of Object.values(groups)) g.userData.rise.value = 0;
  for (const era of eras) {
    const rises = era === 'ottoman' ? [groups.ottoman.userData.rise, groups.later.userData.rise] : groups[era].userData.rise;
    gsap.fromTo(rises, { value: 0 }, { value: 1, ease: 'none', scrollTrigger: { trigger: '#' + era, start: 'top 70%', end: 'top top', scrub: 1 } });
  }

  // One ornament frame per era. Earlier frames stay underneath as later ones lock on over them.
  const frames = eras.map(era => {
    const f = document.createElement('div');
    f.className = 'frame';
    f.innerHTML = ['top', 'right', 'bottom', 'left'].map(side => `<i class="${side}" style="background-image: url(ornament/border/${era}-border.svg)"></i>`).join('') +
      ['tl', 'tr', 'br', 'bl'].map(c => `<img class="corner ${c}" src="ornament/corner/${era}-corner.svg" width="48" height="48" alt="">`).join('');
    document.querySelector('#frames .box').append(f);
    return f;
  });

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
  function setActive(i) {
    if (i === story.active) return;
    story.active = i;
    document.documentElement.dataset.era = stops[i].id;
    pill.forEach((a, j) => j + 1 === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'));
    eras.forEach((era, j) => {
      const on = j + 1 <= i;
      if (on !== (frames[j].dataset.on === '1')) {
        frames[j].dataset.on = on ? '1' : '';
        if (on) gsap.fromTo(frames[j], { scale: 1.04, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: 'power2.out', overwrite: true });
        else gsap.to(frames[j], { opacity: 0, duration: 0.4, overwrite: true });
      }
      const mesh = groups[era].children[0];
      if (!mesh) return; // an era with no buildings yet
      const c = j + 1 < i ? limestone : groups[era].userData.color;
      gsap.to(mesh.material.color, { r: c.r, g: c.g, b: c.b, duration: 1, overwrite: true });
    });
  }
  setActive(0); // the header can push the opening below the centre line at the top of the page
  chapters.forEach((el, i) => ScrollTrigger.create({ trigger: el, start: 'top center', end: 'bottom center', onToggle: self => self.isActive && setActive(i) }));

  // The light: the sun swings between the two stops around u, at a fixed distance so its shadow camera stays valid.
  const suns = stops.map(s => ({ dir: new THREE.Vector3(...s.sun.dir).normalize(), color: new THREE.Color(s.sun.color), intensity: s.sun.intensity }));
  const dir = new THREE.Vector3();
  // The objects: each chapter's list hangs at its landmark, at full size when the camera is at its stop.
  const lists = chapters.map(el => el.querySelector('.fragments'));
  const anchors = stops.map(s => new THREE.Vector3(...s.look));
  const near = stops.map((s, i) => anchors[i].distanceTo(new THREE.Vector3(...s.cam)));
  const v = new THREE.Vector3();

  story.tick = u => {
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
    sun.position.copy(sun.target.position).addScaledVector(dir.lerpVectors(a.dir, b.dir, f).normalize(), 1200);
    sun.color.lerpColors(a.color, b.color, f);
    sun.intensity = a.intensity + (b.intensity - a.intensity) * f;
  };

  return story;
}
