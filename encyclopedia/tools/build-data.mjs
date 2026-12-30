/* ===================================================================
   FORTE EA — data builder
   Regenerates the bundled open datasets that the encyclopedia ships:
     data/world.js     facts for every country and territory
     data/geo.js       pre-projected SVG map paths (world, Africa, locators)
     data/holidays.js  public holidays for the coming year
     flags/*.svg       national flags
   Usage (from this folder):
     npm install
     node build-data.mjs            # writes into ../
   Sources and licences are listed in ../SOURCES.md.
   =================================================================== */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import * as topo from 'topojson-client';
import * as simp from 'topojson-simplify';
import { geoNaturalEarth1, geoPath } from 'd3-geo';

const require = createRequire(import.meta.url);
const countries = require('world-countries');
const Holidays = require('date-holidays');

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(process.argv[2] || path.join(here, '..'));
const NM = path.dirname(require.resolve('world-atlas/package.json'));
const FLAGS = path.join(path.dirname(require.resolve('flag-icons/package.json')), 'flags', '4x3');
const HOLIDAY_YEAR = Number(process.env.HOLIDAY_YEAR || new Date().getFullYear() + (new Date().getMonth() >= 10 ? 1 : 0));

/* The 55 African entries keep the ids the encyclopedia already uses. */
const AFRICA = {
  EG:['egypt','North Africa'], SD:['sudan','North Africa'], LY:['libya','North Africa'], TN:['tunisia','North Africa'],
  DZ:['algeria','North Africa'], MA:['morocco','North Africa'], MR:['mauritania','North Africa'], EH:['western-sahara','North Africa'],
  NG:['nigeria','West Africa'], GH:['ghana','West Africa'], SN:['senegal','West Africa'], ML:['mali','West Africa'],
  BF:['burkina-faso','West Africa'], CI:['cote-divoire','West Africa'], GN:['guinea','West Africa'], GW:['guinea-bissau','West Africa'],
  SL:['sierra-leone','West Africa'], LR:['liberia','West Africa'], GM:['gambia','West Africa'], BJ:['benin','West Africa'],
  TG:['togo','West Africa'], CV:['cabo-verde','West Africa'], NE:['niger','West Africa'],
  CM:['cameroon','Central Africa'], TD:['chad','Central Africa'], CF:['car','Central Africa'], CD:['drc','Central Africa'],
  CG:['congo-brazzaville','Central Africa'], GA:['gabon','Central Africa'], GQ:['equatorial-guinea','Central Africa'],
  ST:['sao-tome','Central Africa'], AO:['angola','Central Africa'],
  ET:['ethiopia','East Africa'], ER:['eritrea','East Africa'], DJ:['djibouti','East Africa'], SO:['somalia','East Africa'],
  KE:['kenya','East Africa'], UG:['uganda','East Africa'], TZ:['tanzania','East Africa'], RW:['rwanda','East Africa'],
  BI:['burundi','East Africa'], SS:['south-sudan','East Africa'], MG:['madagascar','East Africa'], MU:['mauritius','East Africa'],
  SC:['seychelles','East Africa'], KM:['comoros','East Africa'],
  ZA:['south-africa','Southern Africa'], ZW:['zimbabwe','Southern Africa'], ZM:['zambia','Southern Africa'],
  MW:['malawi','Southern Africa'], MZ:['mozambique','Southern Africa'], NA:['namibia','Southern Africa'],
  BW:['botswana','Southern Africa'], LS:['lesotho','Southern Africa'], SZ:['eswatini','Southern Africa']
};
/* African territories that are not AU members: shown with the nearest region. */
const AFRICA_TERR = { RE:'East Africa', YT:'East Africa', IO:'East Africa', SH:'West Africa' };
/* Names the encyclopedia already uses, where they differ from the dataset. */
const NAME_FIX = { CI:"Côte d'Ivoire", CV:'Cabo Verde', CD:'Democratic Republic of the Congo', GM:'The Gambia' };

const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const byCca3 = {};
countries.forEach(c => { byCca3[c.cca3] = c; });

const used = new Set(Object.values(AFRICA).map(x => x[0]));
const world = countries.map(c => {
  const a = AFRICA[c.cca2];
  let id = a ? a[0] : slug(c.name.common);
  if (!a && used.has(id)) id = id + '-' + c.cca2.toLowerCase();
  used.add(id);
  const continent = c.region === 'Antarctic' ? 'Antarctica' : c.region;
  const region = a ? a[1] : (AFRICA_TERR[c.cca2] || c.subregion || c.region);
  const native = Object.values(c.name.native || {}).map(n => n.common).filter(n => n && n !== c.name.common);
  return {
    id, iso2: c.cca2, iso3: c.cca3, num: c.ccn3 || '',
    name: NAME_FIX[c.cca2] || c.name.common,
    official: c.name.official,
    native: [...new Set(native)].slice(0, 4),
    fr: (c.translations.fra || {}).common || '',
    capital: c.capital || [],
    continent, region, subregion: c.subregion || '',
    au: !!a, sovereign: !!c.independent, un: !!c.unMember,
    status: c.independent ? 'Sovereign state' : 'Territory or dependency',
    languages: Object.values(c.languages || {}),
    currencies: Object.entries(c.currencies || {}).map(([k, v]) => ({ code: k, name: v.name, symbol: v.symbol || '' })),
    area: c.area, latlng: c.latlng, landlocked: !!c.landlocked,
    borders: (c.borders || []).map(b => b),
    demonym: (c.demonyms && c.demonyms.eng && c.demonyms.eng.m) || '',
    tld: (c.tld || [])[0] || '',
    calling: c.idd && c.idd.root ? c.idd.root + ((c.idd.suffixes || []).length === 1 ? c.idd.suffixes[0] : '') : '',
    emoji: c.flag || ''
  };
});
const idBy3 = {}; world.forEach(w => { idBy3[w.iso3] = w.id; });
world.forEach(w => { w.borders = w.borders.map(b => idBy3[b]).filter(Boolean); });

/* ---------- maps ---------- */
let t = JSON.parse(fs.readFileSync(path.join(NM, 'countries-50m.json')));
t = simp.simplify(simp.presimplify(t), 0.004);
const fc = topo.feature(t, t.objects.countries);
const W = 2000, H = 1040;
const proj = geoNaturalEarth1().fitSize([W, H], { type: 'Sphere' });
const gp = geoPath(proj).digits(1);
const byNum = {}; countries.forEach(c => { if (c.ccn3) byNum[c.ccn3] = c.cca3; });
const NAME_TO3 = { 'Somaliland':'SOM', 'Kosovo':'UNK', 'N. Cyprus':'CYP', 'Siachen Glacier':'IND', 'Indian Ocean Ter.':'AUS' };
const geoPaths = {}, boxes = {}, cents = {};
fc.features.forEach(f => {
  const iso3 = byNum[f.id] || NAME_TO3[f.properties.name];
  if (!iso3 || !idBy3[iso3]) return;
  const d = gp(f); if (!d) return;
  geoPaths[iso3] = (geoPaths[iso3] ? geoPaths[iso3] : '') + d;
});
/* Bounds and label points come from the unsimplified mainland polygon. */
fc.features.forEach(f => {
  const iso3 = byNum[f.id] || NAME_TO3[f.properties.name];
  if (!iso3 || !idBy3[iso3] || boxes[iso3]) return;
  let geom = f.geometry;
  if (geom.type === 'MultiPolygon') {
    let best = null, bestA = -1;
    geom.coordinates.forEach(poly => { const g = { type:'Polygon', coordinates: poly }; const a = gp.area(g); if (a > bestA) { bestA = a; best = g; } });
    geom = best;
  }
  const b = gp.bounds(geom); boxes[iso3] = b.flat().map(v => Math.round(v * 10) / 10);
  const cc = gp.centroid(geom); cents[iso3] = cc.map(v => Math.round(v * 10) / 10);
});
/* Countries too small for the map get a dot at their coordinates. */
world.forEach(w => {
  if (!cents[w.iso3] && w.latlng && w.latlng.length === 2) {
    const p = proj([w.latlng[1], w.latlng[0]]);
    if (p) { cents[w.iso3] = p.map(v => Math.round(v * 10) / 10); boxes[w.iso3] = [p[0]-8, p[1]-8, p[0]+8, p[1]+8].map(v => Math.round(v*10)/10); }
  }
});
const sphere = gp({ type: 'Sphere' });
const grat = []; for (let lon = -180; lon <= 180; lon += 30) grat.push({ type:'LineString', coordinates: Array.from({length:37}, (_, i) => [lon, -90 + i * 5]) });
for (let lat = -60; lat <= 60; lat += 30) grat.push({ type:'LineString', coordinates: Array.from({length:73}, (_, i) => [-180 + i * 5, lat]) });
const graticule = grat.map(g => gp(g)).join('');
const geo = { w: W, h: H, k: Math.round(proj.scale() * 1000) / 1000, t: proj.translate(), sphere, graticule, paths: {}, boxes: {}, cents: {} };
world.forEach(w => { if (geoPaths[w.iso3]) geo.paths[w.id] = geoPaths[w.iso3]; if (boxes[w.iso3]) geo.boxes[w.id] = boxes[w.iso3]; if (cents[w.iso3]) geo.cents[w.id] = cents[w.iso3]; });

/* ---------- holidays ---------- */
const hol = {};
world.forEach(w => {
  try {
    const h = new Holidays(w.iso2, { languages: ['en'] });
    const list = (h.getHolidays(HOLIDAY_YEAR) || []).filter(x => x.type === 'public');
    if (list.length) hol[w.id] = list.map(x => [x.date.slice(0, 10), x.name]);
  } catch (e) { /* no data for this territory */ }
});

/* ---------- write ---------- */
const stamp = new Date().toISOString().slice(0, 10);
const head = (title, src) => `/* FORTE EA — ${title}\n   Generated by tools/build-data.mjs on ${stamp}. Do not edit by hand.\n   ${src} */\n`;
fs.mkdirSync(path.join(OUT, 'data'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'data', 'world.js'),
  head('world facts', 'Source: mledoze/countries via the world-countries package (ODbL 1.0). See SOURCES.md.') +
  'window.FORTE_WORLD = ' + JSON.stringify(world) + ';\nwindow.FORTE_WORLD_META = ' + JSON.stringify({ built: stamp, count: world.length }) + ';\n');
fs.writeFileSync(path.join(OUT, 'data', 'geo.js'),
  head('map geometry', 'Source: Natural Earth 1:50m (public domain) via world-atlas (ISC), Natural Earth projection.') +
  'window.FORTE_GEO = ' + JSON.stringify(geo) + ';\n');
fs.writeFileSync(path.join(OUT, 'data', 'holidays.js'),
  head('public holidays ' + HOLIDAY_YEAR, 'Source: date-holidays package (ISC code, CC BY-SA 4.0 data). See SOURCES.md.') +
  'window.FORTE_HOLIDAYS = ' + JSON.stringify({ year: HOLIDAY_YEAR, list: hol }) + ';\n');
fs.mkdirSync(path.join(OUT, 'flags'), { recursive: true });
let nflags = 0;
world.forEach(w => { const src = path.join(FLAGS, w.iso2.toLowerCase() + '.svg'); if (fs.existsSync(src)) { fs.copyFileSync(src, path.join(OUT, 'flags', w.id + '.svg')); nflags++; } });
console.log(`world: ${world.length} entries, map paths: ${Object.keys(geo.paths).length}, holidays: ${Object.keys(hol).length} (${HOLIDAY_YEAR}), flags: ${nflags}`);
