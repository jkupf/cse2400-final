// Local metres around the Dome of the Rock: +x east, +z south (equirectangular is exact enough at 2 km).
const lat0 = 31.7781, lon0 = 35.2354;
const kx = 111320 * Math.cos(lat0 * Math.PI / 180), kz = 110540;

export function project(lon, lat) {
  return [(lon - lon0) * kx, -(lat - lat0) * kz];
}

export function unproject(x, z) {
  return [lon0 + x / kx, lat0 - z / kz];
}
