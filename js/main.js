const probe = document.createElement('canvas');
const hasWebGL = !!(probe.getContext('webgl2') || probe.getContext('webgl'));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!hasWebGL || reducedMotion) {
  document.documentElement.classList.add('no-3d');
} else {
  const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
    import('lenis'), import('gsap'), import('gsap/ScrollTrigger'),
  ]);
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis(); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);

  // Seam for the 3D city: later, start js/city.js and js/route.js here, passing them lenis, gsap and ScrollTrigger.
}
