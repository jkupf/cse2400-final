// The upper platform's Mamluk arcades (1321, 1325, 1376, 1472), after docs/research/early-islamic.md §4; built by
// arcades.js, placed in the Mamluk group so they rise at that chapter.
import { buildArcades, ANCHOR } from './arcades.js';

export function build(kit) {
  const group = buildArcades(kit, ['north', 'northEast', 'northWest', 'southWest']);
  return { group, era: 'mamluk', anchor: ANCHOR, heading: 351, base: kit.platformTop };
}
