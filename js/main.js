import { loadFragments } from './fragments.js';
import { loadSites } from './sites.js';
import { initSound } from './sound.js';

const fragmentsReady = loadFragments().catch(console.error); // outside the 3D try, so a museum failure never drops to no-3d
const sitesReady = loadSites().catch(e => { console.error(e); return []; }); // the map's landmark list, the plain page's map
try { initSound(); } catch (e) { console.error(e); } // the header's sound switch, in both modes

const probe = document.createElement('canvas');
const hasWebGL = !!(probe.getContext('webgl2') || probe.getContext('webgl'));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!hasWebGL || reducedMotion) {
  document.documentElement.classList.add('no-3d');
} else {
  // The opening looks at the Western Wall's skin in herodian-walls.js, which loads after the first frame, so the scene stays hidden until
  // that module has arrived, or for 4 s after the first frame at most: a slow or failed module never leaves it blank.
  const canvas = document.getElementById('scene');
  canvas.style.opacity = 0;
  // The loader steps through the six eras' corners as the boot passes each milestone, and fades out with the reveal, however it came.
  const loader = document.querySelector('.loader');
  loader.hidden = false;
  // Keep it in the inset story.js clips the scene to, clear of the opening card, which the inset runs under on phones and on narrow desktops.
  const card = document.querySelector('#opening .card').getBoundingClientRect();
  if (matchMedia('(max-width: 40rem)').matches) { // phones: the inset runs from 45% down, so take its larger free band above or below the card
    const top = innerHeight * 0.45, eras = document.querySelector('.eras').getBoundingClientRect().top;
    const [a, b] = card.top - top > eras - card.bottom ? [top, card.top] : [Math.max(card.bottom, top), eras];
    const scale = Math.min(0.85, Math.max(0, b - a - 8) / 150); // 150 px: the loader's 8rem box and the era name under it
    loader.style.setProperty('--y', `${(a + b) / 2 - 11 * scale}px`);
    loader.style.setProperty('--s', scale);
  } else { // desktop: the inset runs from 42% to 94% across
    const a = Math.max(card.right, innerWidth * 0.42), b = innerWidth * 0.94;
    loader.style.left = `${(a + b) / 2}px`;
    loader.style.scale = Math.min(1, Math.max(0, b - a - 8) / 128);
  }
  let stepped = 0;
  const step = n => {
    if (n <= stepped) return;
    stepped = n;
    loader.setAttribute('aria-valuenow', n);
    loader.querySelectorAll('.era').forEach((e, i) => { e.classList.toggle('on', i === Math.min(n, 5)); e.classList.toggle('past', i < Math.min(n, 5)); });
    loader.querySelectorAll('.ticks i').forEach((t, i) => t.classList.toggle('done', i < n));
    if (n === 6) loader.animate({ opacity: 0 }, { duration: 800, delay: 300, fill: 'forwards' }).finished.then(() => loader.remove());
  };
  const reveal = () => { canvas.style.opacity = ''; step(6); };
  try {
    const [{ default: Lenis }, { gsap }, { ScrollTrigger }, THREE, { buildCity, loadStone }, { stops, makeTour }, { initStory }, { initMap }] = await Promise.all([
      import('lenis'), import('gsap'), import('gsap/ScrollTrigger'), import('three'), import('./city.js'), import('./route.js'), import('./story.js'), import('./map.js'),
    ]);
    step(1);
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis(); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(pointer: coarse)').matches ? 1.5 : 2)); // fill rate is the phone's limit
    renderer.setSize(innerWidth, innerHeight, false);
    renderer.toneMapping = THREE.NeutralToneMapping; // keeps the era colours closest to their palette
    renderer.shadowMap.enabled = matchMedia('(pointer: fine)').matches;
    const camera = new THREE.PerspectiveCamera(80, innerWidth / innerHeight, 2, 6000);
    const scene = new THREE.Scene();
    const { groups, sun, sky, dome, terrain, landmarks, loadLandmarks, loadModern, modern, heightAt } = await buildCity(scene);
    step(2);
    const story = initStory({ gsap, ScrollTrigger, THREE, lenis, renderer, camera, scene, stops, groups, sun, sky, dome, landmarks, modern, heightAt });
    const map = initMap({ renderer, camera, scene, groups, landmarks, terrain, story, lenis, sun, rows: sitesReady });

    const dialog = document.getElementById('fragment');
    dialog.addEventListener('toggle', e => e.newState === 'open' ? lenis.stop() : lenis.start());
    Promise.all([fragmentsReady, sitesReady]).then(() => ScrollTrigger.refresh()); // the cards change chapter heights, which starts[] is measured from

    // Phones take a stop's `narrow` camera where it has one (the strata's); rebuilt when the width crosses over.
    const narrow = matchMedia('(max-width: 40rem)');
    // At the strata, the camera moves out to the split view as the layers part, and back as they settle.
    let path, look, apartCam, apartLook;
    const route = () => {
      ({ path, look } = makeTour(stops, narrow.matches));
      const last = stops.at(-1), apart = narrow.matches ? last.narrow.split : last.split;
      apartCam = new THREE.Vector3(...apart.cam); apartLook = new THREE.Vector3(...apart.look);
    };
    route();
    narrow.addEventListener('change', route);
    const tour = { t: 0 };
    const tween = gsap.to(tour, { t: 1, ease: 'none', scrollTrigger: { trigger: '#story', start: 'top top', end: 'bottom bottom', scrub: 1 } });

    // Where each chapter starts in scroll progress, so every chapter's start lands exactly on its stop.
    let starts = [];
    const measure = () => {
      const st = tween.scrollTrigger;
      starts = stops.map(s => {
        const el = document.getElementById(s.id);
        return (el.getBoundingClientRect().top + scrollY - st.start) / (st.end - st.start);
      });
    };
    ScrollTrigger.addEventListener('refresh', measure);
    measure();
    const curveU = t => {
      const n = stops.length - 1;
      for (let i = 0; i < n; i++) if (t < starts[i + 1]) return (i + Math.max(0, (t - starts[i]) / (starts[i + 1] - starts[i]))) / n;
      return 1;
    };

    let orbit = null;
    const debug = { renderer, camera, scene, tour, groups, lenis, sun, sky, dome, story, landmarks, map };
    const pos = new THREE.Vector3(), at = new THREE.Vector3();
    // Past the map, the fragments and about cover the whole canvas: drawing it then would only spend the phone's battery.
    let covered = false;
    ScrollTrigger.create({ trigger: '#fragments', start: 'top top', end: 'max', onToggle: self => { covered = self.isActive; } });
    renderer.setAnimationLoop(() => {
      const u = curveU(tour.t);
      if (!orbit?.enabled) {
        const s = story.strata.split;
        pos.copy(path.getPoint(u)).lerp(apartCam, s);
        at.copy(look.getPoint(u)).lerp(apartLook, s);
        map.pose(pos, at); // the tilt into the map, after the strata
        camera.position.copy(pos);
        camera.lookAt(at);
      }
      story.tick(u);
      map.update();
      if (!covered) renderer.render(scene, map.camera);
      if (debug.firstFrame === undefined) { debug.firstFrame = performance.now(); step(3); }
      // Checked per frame, not by a timer, which a slow device starves while it renders.
      if (canvas.style.opacity) {
        const walls = landmarks.some(l => l.name === 'herodian-walls');
        if (walls) step(5);
        if (walls || performance.now() - debug.firstFrame > 4000) reveal();
      }
    });

    // The sky image that lights the stone loads after the first frame. Until it arrives, or if it fails,
    // the hemisphere fill lights the city; a failure here never drops the page to no-3d.
    requestAnimationFrame(() => import('three/addons/loaders/HDRLoader.js')
      .then(({ HDRLoader }) => new HDRLoader().loadAsync('assets/hdri/qwantani_noon_1k.hdr'))
      .then(hdr => {
        const pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromEquirectangular(hdr).texture;
        hdr.dispose();
        pmrem.dispose();
      })
      .catch(console.error));
    requestAnimationFrame(() => loadStone().catch(console.error).finally(() => step(4))); // the stone textures, the same way
    requestAnimationFrame(() => loadLandmarks().catch(console.error).finally(reveal)); // the hand-built landmarks; a failed one is skipped
    requestAnimationFrame(() => loadModern().catch(console.error)); // the city as it stands, for the map; without it the map shows the Ottoman city

    addEventListener('resize', () => {
      renderer.setSize(innerWidth, innerHeight, false);
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      map.resize();
    });

    if (location.search.includes('debug')) {
      window.__palimpsest = debug;
      const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
      orbit = new OrbitControls(camera, document.body); // body, because the story sits above the canvas
      orbit.enabled = false;
      debug.controls = orbit;
      addEventListener('keydown', e => {
        if (e.key === 'o') {
          orbit.enabled = !orbit.enabled;
          if (orbit.enabled) { orbit.target.copy(look.getPoint(curveU(tour.t))); orbit.update(); lenis.stop(); } else lenis.start();
        }
        if (e.key === 'p') console.log(JSON.stringify({ cam: camera.position.toArray().map(Math.round), look: orbit.target.toArray().map(Math.round) }));
      });
    }
  } catch (err) {
    document.documentElement.classList.add('no-3d');
    console.error(err);
  }
}
