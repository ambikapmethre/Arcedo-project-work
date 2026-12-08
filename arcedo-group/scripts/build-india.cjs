// Builds src/data/indiaOfficial.json: India as shown on the official Survey of India map
// (whole of Jammu & Kashmir and Ladakh, incl. PoK, Gilgit-Baltistan, Shaksgam and Aksai Chin; Arunachal Pradesh),
// from the Natural Earth 50m outline with its northern de facto line replaced by the official boundary.
const fs = require('fs');
const { feature } = require('topojson-client');
const t = require('world-atlas/countries-50m.json');
const india = feature(t, t.objects.countries).features.find((f) => f.id === '356');
const polys = india.geometry.coordinates;
const mainIdx = polys.reduce((b, p, i) => (p[0].length > polys[b][0].length ? i : b), 0);
const ring = polys[mainIdx][0];
const near = (x, y) => ring.reduce((b, p, i) => (Math.hypot(p[0] - x, p[1] - y) < Math.hypot(ring[b][0] - x, ring[b][1] - y) ? i : b), 0);
// official northern boundary, west → north → east (lon, lat)
const OFFICIAL = [
  [74.62, 32.78], [74.3, 32.86], [74.05, 32.93], [73.78, 33.0], [73.6, 33.2], [73.5, 33.5], [73.42, 33.82], [73.4, 34.1],
  [73.43, 34.38], [73.5, 34.65], [73.6, 34.9], [73.35, 35.15], [73.05, 35.35], [72.8, 35.6], [72.55, 35.9], [72.52, 36.15],
  [72.75, 36.45], [73.1, 36.7], [73.6, 36.88], [74.1, 36.95], [74.55, 37.03], [74.9, 37.08], [75.2, 37.0], [75.42, 36.85],
  [75.75, 36.72], [76.1, 36.62], [76.5, 36.72], [76.9, 36.62], [77.3, 36.45], [77.65, 36.2], [77.95, 35.98], [78.35, 36.12],
  [78.8, 36.15], [79.3, 36.05], [79.8, 35.92], [80.25, 35.78], [80.35, 35.5], [80.28, 35.2], [80.15, 34.92], [79.95, 34.68],
  [79.6, 34.45], [79.25, 34.32],
];
const i0 = near(74.66, 32.52), j0 = near(78.98, 34.26);
if (!(i0 < j0)) throw new Error(`unexpected ring order ${i0} ${j0}`);
const r = (p) => [+p[0].toFixed(3), +p[1].toFixed(3)];
const official = [...ring.slice(0, i0 + 1), ...OFFICIAL, ...ring.slice(j0)].map(r);
const out = polys.map((p, i) => (i === mainIdx ? [official] : p.map((rg) => rg.map(r))));
fs.writeFileSync('src/data/indiaOfficial.json', JSON.stringify({ type: 'MultiPolygon', main: mainIdx, coordinates: out }));
console.log('ring', ring.length, '→', official.length, 'cut', i0, j0, 'polys', out.length, 'bytes', fs.statSync('src/data/indiaOfficial.json').size);
