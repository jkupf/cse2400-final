// The Bab al-Silsila minaret (1329, Tankiz), after docs/research/mamluk.md §4: a Syrian square stone tower with 80
// internal steps, its balcony closed and carried on stone columns, then an octagonal lantern, a circular drum and a
// bulbous stone dome, now leaded. About 35 m (Wikipedia, "citation needed"; Madain's 23 m is the Fakhriyya's). It
// rises from the western portico just north of the Chain Gate (way/291836687) [est.]; storey heights [est.] from the
// Commons photo. Built with minaret() from minaret-ghawanima.js, so it fails with that module.
// Model frame: the Haram's skew (heading 351) from the Dome of the Rock's centre, x along azimuth 81°, z along 171°;
// y = 0 is the court.
import { HARAM_ANCHOR } from '../geo.js';
import { minaret, meshes } from './minaret-ghawanima.js';

export function build(kit) {
  const G = -1, AT = [-102.3, 54]; // [est.]
  const parts = minaret(kit, {
    G,
    stages: [{ w: 5.2, top: 12.6 }, { w: 5, top: 18.4 }, { w: 5, top: 24 }],
    galleries: [24],
    balcony: { y: 24.4, w: 6, closed: true },
    lantern: { r: 1.6, top: 30 },
    drum: { r: 1.35, top: 31.2 },
    dome: { r: 1.45 },
    tip: 35,
  });
  const group = meshes(kit, parts, G);
  for (const m of group.children) m.geometry.translate(AT[0], 0, AT[1]);
  return { group, anchor: HARAM_ANCHOR, heading: 351, base: kit.platformTop };
}
