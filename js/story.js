// The scroll choreography over the city: eras rise and recede as their chapters pass.

export function initStory({ gsap, stops, groups }) {
  const chapters = stops.map(s => document.getElementById(s.id));
  const eras = stops.slice(1).map(s => s.id); // eras[j] is chapter j + 1

  // Each era rises as its chapter arrives and finishes as the camera lands. The later city fabric rises with Ottoman.
  for (const g of Object.values(groups)) g.userData.rise.value = 0;
  for (const era of eras) {
    const rises = era === 'ottoman' ? [groups.ottoman.userData.rise, groups.later.userData.rise] : groups[era].userData.rise;
    gsap.fromTo(rises, { value: 0 }, { value: 1, ease: 'none', scrollTrigger: { trigger: '#' + era, start: 'top 70%', end: 'top top', scrub: 1 } });
  }

  return {};
}
