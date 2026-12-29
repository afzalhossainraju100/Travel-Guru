// Map position of every place we run trips to, keyed by the package's
// destinationName. Packages for places missing here still appear in lists and
// chips; they just have no pin on the map.
const COORDS = {
  dinajpur: [25.79, 88.67],
  monpura: [22.2, 90.95],
  hatiya: [22.37, 91.12],
  sitakunda: [22.63, 91.68],
  sonargaon: [23.65, 90.6],
  dohar: [23.6, 90.12],
  rajshahi: [24.37, 88.85],
  sunamganj: [25.07, 91.2],
  "nijhum dwip": [22.05, 91.0],
  kuakata: [21.86, 90.13],
  netrokona: [25.1, 90.65],
  bagerhat: [22.66, 89.79],
  dhaka: [23.78, 90.38],
  rangamati: [22.65, 92.19],
  barisal: [22.7, 90.36],
  bandarban: [22.1, 92.3],
  sylhet: [24.9, 91.87],
  bogra: [24.95, 89.35],
  "saint martin": [20.63, 92.32],
  "cox's bazar": [21.45, 92.02],
  sajek: [23.38, 92.22],
  sundarbans: [22.0, 89.35],
  sreemangal: [24.31, 91.72],
};

const titleCase = (text) => text.toLowerCase().replace(/(^|[\s-])\S/g, (c) => c.toUpperCase());

/** One entry per destination, using its first (best-ranked) package. */
export function toDestinations(packages = []) {
  const byKey = new Map();
  packages.forEach((pkg) => {
    const raw = (pkg.destinationName || pkg.location || "").trim();
    const key = raw.toLowerCase();
    if (!key || byKey.has(key)) return;
    byKey.set(key, { key, name: titleCase(raw), coords: COORDS[key] || null, pkg });
  });
  return [...byKey.values()];
}

// Flat projection centred on Bangladesh; good enough at this scale.
const CENTER = { lat: 23.6, lon: 90.35 };
const LON_SCALE = Math.cos((CENTER.lat * Math.PI) / 180);

export const project = (lon, lat, scale = 1) => [
  (lon - CENTER.lon) * LON_SCALE * scale,
  (lat - CENTER.lat) * scale,
];
