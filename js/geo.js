// Local metres around the Dome of the Rock: +x east, +z south (equirectangular is exact enough at 2 km).
const lat0 = 31.7781, lon0 = 35.2354;
const kx = 111320 * Math.cos(lat0 * Math.PI / 180), kz = 110540;

export function project(lon, lat) {
  return [(lon - lon0) * kx, -(lat - lat0) * kz];
}

export function unproject(x, z) {
  return [lon0 + x / kx, lat0 - z / kz];
}

// The Haram's upper platform round the Dome of the Rock, 4 m over the court (docs/research/early-islamic.md §4), as
// scene [x, z]. [est.] outline: drawn in the Haram's 9° skew (u along azimuth 81°, v along 171°, from the Dome of the
// Rock's centre at (-9.9, 9.1)), each edge 1.2 m outside one of the eight OSM arcades at its stair heads. About
// 141 × 169 m; the brief has ~125 × 170. Shared by city.js (the slab) and the landmark modules on it.
export const UPPER_PLATFORM = { height: 4, centre: [-9.9, 9.1], ring: [
  [-47.2, -103.3], [84.2, -103.3], [84.2, 65.9], [-56.6, 65.9], [-56.6, 30], [-39.7, 30], [-39.7, -20], [-47.2, -20],
].map(([u, v]) => [-9.9 + 0.988 * u + 0.156 * v, 9.1 - 0.156 * u + 0.988 * v]) };
