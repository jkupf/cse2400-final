const probe = document.createElement('canvas');
const hasWebGL = !!(probe.getContext('webgl2') || probe.getContext('webgl'));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!hasWebGL || reducedMotion) {
  document.documentElement.classList.add('no-3d');
} else {
  try {
    const [{ default: Lenis }, { gsap }, { ScrollTrigger }, THREE, { buildCity }, { stops, makeTour }] = await Promise.all([
      import('lenis'), import('gsap'), import('gsap/ScrollTrigger'), import('three'), import('./city.js'), import('./route.js'),
    ]);
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis(); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);

    const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('scene'), antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight, false);
    renderer.shadowMap.enabled = matchMedia('(pointer: fine)').matches;
    const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 2, 6000);
    const scene = new THREE.Scene();
    const { groups } = await buildCity(scene);

    const { path, look } = makeTour(stops);
    const tour = { t: 0 };
    const tween = gsap.to(tour, { t: 1, ease: 'none', scrollTrigger: { trigger: '#story', start: 'top top', end: 'bottom bottom', scrub: 1 } });

    // Where each chapter starts in scroll progress, so every chapter's start lands exactly on its stop.
    let starts = [];
    const measure = () => {
      const st = tween.scrollTrigger;
      starts = stops.map(s => (document.getElementById(s.id).getBoundingClientRect().top + scrollY - st.start) / (st.end - st.start));
    };
    ScrollTrigger.addEventListener('refresh', measure);
    measure();
    const curveU = t => {
      const n = stops.length - 1;
      for (let i = 0; i < n; i++) if (t < starts[i + 1]) return (i + Math.max(0, (t - starts[i]) / (starts[i + 1] - starts[i]))) / n;
      return 1;
    };

    renderer.setAnimationLoop(() => {
      const u = curveU(tour.t);
      camera.position.copy(path.getPoint(u));
      camera.lookAt(look.getPoint(u));
      renderer.render(scene, camera);
    });

    addEventListener('resize', () => {
      renderer.setSize(innerWidth, innerHeight, false);
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
    });
  } catch (err) {
    document.documentElement.classList.add('no-3d');
    console.error(err);
  }
}
