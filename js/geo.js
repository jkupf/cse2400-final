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

// The Haram's frame, shared by the landmark modules built on it (js/landmarks/): anchored at the Dome of the Rock's
// centre, turned to heading 351, so model x runs along azimuth 81° and z along 171° (the platform's ~9° skew).
export const HARAM_ANCHOR = [35.23529538474411, 31.778017676859054]; // scene (-9.9, 9.1)
const [hx, hz] = project(...HARAM_ANCHOR), hc = Math.cos(9 * Math.PI / 180), hs = Math.sin(9 * Math.PI / 180);
// lon, lat → [x, z] in that frame.
export function haramModel(lon, lat) {
  const [x, z] = project(lon, lat), dx = x - hx, dz = z - hz;
  return [dx * hc - dz * hs, dx * hs + dz * hc];
}
// [x, z] in that frame → scene [x, z].
export function haramScene(x, z) {
  return [hx + x * hc + z * hs, hz - x * hs + z * hc];
}
// The Haram's outline (the OSM way, kind "haram", in data/oldcity.geojson), lon/lat, unclosed: it runs west along
// the south wall from index 0, so 2 is the south-west corner, 29 the north-west, 48 the north-east and 61 the south-east.
export const HARAM_RING = [
  [35.2357969, 31.7758433], [35.2349954, 31.7757223], [35.2346228, 31.7756683], [35.2345776, 31.7759201],
  [35.2344908, 31.7763297], [35.2344789, 31.7763864], [35.2344719, 31.7764203], [35.2344244, 31.7766141],
  [35.2343641, 31.776946], [35.2343073, 31.7771923], [35.2343059, 31.7772216], [35.2342969, 31.7772718],
  [35.2342826, 31.7773513], [35.2341979, 31.7778217], [35.2341779, 31.7779152], [35.2341631, 31.7779846],
  [35.2341479, 31.7780561], [35.2340796, 31.7783762], [35.2340737, 31.7784001], [35.2340504, 31.7785068],
  [35.234035, 31.7785784], [35.2340259, 31.7786203], [35.2340191, 31.7786518], [35.2339234, 31.7790976],
  [35.2339092, 31.7791504], [35.2338355, 31.779479], [35.2337595, 31.7797835], [35.233725, 31.7799481],
  [35.233705, 31.7799645], [35.2337015, 31.7799965], [35.2336977, 31.7800306], [35.2337698, 31.7800363],
  [35.2337734, 31.7800036], [35.2338687, 31.7800115], [35.2345347, 31.7800689], [35.2346738, 31.7800798],
  [35.234809, 31.780092], [35.2351099, 31.7801199], [35.2351411, 31.780123], [35.2351899, 31.7801279],
  [35.2356122, 31.7801692], [35.2356333, 31.7801705], [35.2356591, 31.7801721], [35.235831, 31.7801852],
  [35.2361858, 31.7802196], [35.2369148, 31.7802844], [35.2369405, 31.7802869], [35.2369677, 31.7802887],
  [35.2370561, 31.7802965], [35.2370849, 31.7800935], [35.2370879, 31.7800725], [35.2370619, 31.7800703],
  [35.2371399, 31.7794609], [35.2371539, 31.7793433], [35.2371895, 31.7790522], [35.2371913, 31.779041],
  [35.2372175, 31.7790432], [35.2372346, 31.778894], [35.2372085, 31.7788918], [35.2372916, 31.7782271],
  [35.2372982, 31.7781805], [35.2375555, 31.7760818], [35.2375337, 31.7760791], [35.2365296, 31.775954],
  [35.2362398, 31.775911]
];

// [x, dx, dz] on a polyline of [x, z] at z: its x there and its run's direction there (e.g. the Haram's west face in
// the Haram frame, HARAM_RING.slice(2, 30) through haramModel, which runs north along -z).
export function along(line, z) {
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1];
    if ((az - z) * (bz - z) <= 0 && az !== bz) {
      const t = (z - az) / (bz - az), len = Math.hypot(bx - ax, bz - az);
      return [ax + (bx - ax) * t, (bx - ax) / len, (bz - az) / len];
    }
  }
  throw new Error(`no wall at z ${z}`);
}
