/* ===================================================================
   FORTE EA — builds the deeper country profiles and city coordinates.

   Inputs (all open):
   - data/world.js, made by build-data.mjs (run that first)
   - CIA World Factbook country profiles (public domain), from the weekly
     factbook/factbook.json repository (CC0). Clone it and point FACTBOOK_DIR at it:
       git clone --depth 1 https://github.com/factbook/factbook.json /tmp/factbook
       FACTBOOK_DIR=/tmp/factbook node build-profiles.mjs
     Without FACTBOOK_DIR the old 2015 snapshot in the npm package is used.
   - world-factbook: only its table that links Factbook codes to ISO codes (MIT)
   - all-the-cities: GeoNames places with 1,000+ people (MIT code, CC BY 4.0 data)
   - countries-and-timezones: time zones per country (MIT)

   Outputs:
   - data/cities.js          main cities of every country, with coordinates
   - data/profiles/<id>.js   one file per country, loaded when its page opens

   Run:  cd tools && npm install && node build-profiles.mjs
   =================================================================== */
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(process.argv[2] || path.join(here, '..'));

/* ---------- load world.js ---------- */
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(OUT, 'data', 'world.js'), 'utf8'), ctx);
const WORLD = ctx.window.FORTE_WORLD;
const byId = Object.fromEntries(WORLD.map(c => [c.id, c]));

/* ---------- Factbook ---------- */
const FB = process.env.FACTBOOK_DIR || path.dirname(require.resolve('factbook.json/package.json'));
const he = require('he');
let FB_DATE = '2015';
try { FB_DATE = (await import('child_process')).execSync('git -C "' + FB + '" log -1 --format=%cs', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || FB_DATE; } catch (e) {}
const fbFile = {};
for (const r of fs.readdirSync(FB)) {
  const p = path.join(FB, r);
  if (fs.statSync(p).isDirectory()) for (const f of fs.readdirSync(p)) if (f.endsWith('.json')) fbFile[f.slice(0, -5)] = path.join(p, f);
}
const WF = path.join(path.dirname(require.resolve('world-factbook/package.json')), 'src', 'data', 'factbook');
const gec = { UNK: 'kv' };
for (const f of fs.readdirSync(WF)) {
  try { const d = JSON.parse(fs.readFileSync(path.join(WF, f), 'utf8')); if (d.iso_a3 && d.fips && !gec[d.iso_a3]) gec[d.iso_a3] = d.fips.toLowerCase(); } catch (e) {}
}

function txt(v, depth = 0) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (v.text && Object.keys(v).filter(k => k !== 'note').length === 1) return v.text;
  const parts = [];
  if (v.text) parts.push(v.text);
  for (const [k, x] of Object.entries(v)) {
    if (k === 'text' || k === 'note') continue;
    const t = txt(x, depth + 1);
    if (t) parts.push(k + ': ' + t);
  }
  return parts.join('; ');
}
function clean(s, max = 520) {
  s = he.decode(String(s || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')).replace(/\s*\+\+\s*/g, '; ').replace(/\s+/g, ' ').trim();
  s = s.replace(/^description: /i, '').replace(/ meaning: /i, '. Meaning: ').replace(/\.\. /g, '. ');
  if (s.length > max) s = s.slice(0, s.lastIndexOf(' ', max)) + '…';
  return s;
}
/* For blocks keyed by year ("Real GDP per capita 2024": …) keep the newest; for blocks
   with a total, keep the total. */
function first(v) {
  if (!v || typeof v !== 'object' || v.text) return v;
  const keys = Object.keys(v).filter(k => k !== 'note');
  const tot = keys.find(k => /^total( population)?$/.test(k) || k === 'urban population' || /total population$/.test(k));
  if (tot) return v[tot];
  const yr = keys.filter(k => /\b(19|20)\d\d$/.test(k)).sort().reverse()[0];
  return yr ? v[yr] : v;
}
const PICK = [
  ['geo', 'Location', 'Geography', 'Location'],
  ['geo', 'Size compared', 'Geography', 'Area - comparative'],
  ['geo', 'Coastline', 'Geography', 'Coastline'],
  ['geo', 'Climate', 'Geography', 'Climate'],
  ['geo', 'Terrain', 'Geography', 'Terrain'],
  ['geo', 'Natural resources', 'Geography', 'Natural resources'],
  ['geo', 'Major lakes', 'Geography', 'Major lakes (area sq km)'],
  ['geo', 'Natural hazards', 'Geography', 'Natural hazards'],
  ['geo', 'Geography note', 'Geography', 'Geography - note'],
  ['people', 'Population', 'People and Society', 'Population', true],
  ['people', 'Median age', 'People and Society', 'Median age', true],
  ['people', 'Life expectancy', 'People and Society', 'Life expectancy at birth', true],
  ['people', 'Living in towns and cities', 'People and Society', 'Urbanization', true],
  ['people', 'Largest urban areas', 'People and Society', 'Major urban areas - population'],
  ['people', 'Literacy', 'People and Society', 'Literacy', true],
  ['people', 'Ethnic groups', 'People and Society', 'Ethnic groups'],
  ['people', 'Languages', 'People and Society', 'Languages'],
  ['people', 'Religions', 'People and Society', 'Religions'],
  ['state', 'Government type', 'Government', 'Government type'],
  ['state', 'Independence', 'Government', 'Independence'],
  ['state', 'National holiday', 'Government', 'National holiday'],
  ['state', 'National symbols', 'Government', 'National symbol(s)'],
  ['state', 'National colours', 'Government', 'National color(s)'],
  ['state', 'National anthem', 'Government', 'National anthem(s)'],
  ['state', 'National anthem', 'Government', 'National anthem'],
  ['state', 'Flag', 'Government', 'Flag'],
  ['state', 'Flag', 'Government', 'Flag description'],
  ['state', 'World Heritage Sites', 'Government', 'National heritage'],
  ['state', 'Legal system', 'Government', 'Legal system'],
  ['econ', 'GDP per person (PPP)', 'Economy', 'Real GDP per capita', true],
  ['econ', 'Farm products', 'Economy', 'Agricultural products'],
  ['econ', 'Farm products', 'Economy', 'Agriculture - products'],
  ['econ', 'Industries', 'Economy', 'Industries'],
  ['econ', 'Main exports', 'Economy', 'Exports - commodities'],
  ['econ', 'Export partners', 'Economy', 'Exports - partners'],
  ['econ', 'Main imports', 'Economy', 'Imports - commodities'],
  ['econ', 'Electricity access', 'Energy', 'Electricity access', true],
  ['econ', 'Internet users', 'Communications', 'Internet users', true],
  ['econ', 'Key ports', 'Transportation', 'Ports', 'key ports'],
  ['econ', 'Ports', 'Transportation', 'Ports and terminals']
];
function factbook(c) {
  const g = gec[c.iso3], f = g && fbFile[g];
  if (!f) return null;
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  const out = { groups: {} };
  const seen = new Set();
  for (const [grp, label, sec, key, mode] of PICK) {
    let v = d[sec] && d[sec][key];
    if (!v || seen.has(label)) continue;
    if (mode === true) v = first(v);
    else if (typeof mode === 'string') v = v[mode];
    if (!v) continue;
    let t = /^National anthem/.test(key) ? txt(v.title || v.name) : txt(v);
    if (key === 'National heritage') t = [txt(v['total World Heritage Sites']), txt(v['selected World Heritage Site locales'])].filter(Boolean).join(': ');
    if (key === 'Languages' && v.Languages) t = txt(v.Languages);
    if (key === 'Internet users') t = txt(d[sec][key]['percent of population'] || v);
    if (t) seen.add(label);
    t = clean(t);
    if (t && !/^NA$/i.test(t)) (out.groups[grp] = out.groups[grp] || []).push([label, t]);
  }
  const el = d.Geography && (d.Geography['Elevation'] || d.Geography['Elevation extremes']);
  if (el) {
    out.high = clean(txt(el['highest point']), 140);
    out.low = clean(txt(el['lowest point']), 140);
    const mean = el['mean elevation'] && txt(el['mean elevation']);
    if (mean) out.mean = clean(mean, 60);
  }
  const coast = d.Geography && d.Geography.Coastline && txt(d.Geography.Coastline);
  if (coast) { const m = coast.replace(/,/g, '').match(/([\d.]+)\s*km/); out.coastKm = m ? +m[1] : (/^0\b/.test(coast) ? 0 : null); }
  const bg = d.Introduction && d.Introduction.Background && txt(d.Introduction.Background);
  if (bg) out.background = clean(bg, 1600);
  const pop = d['People and Society'] && d['People and Society'].Population && first(d['People and Society'].Population);
  if (pop) { const m = clean(txt(pop)).replace(/,/g, '').match(/^([\d.]+)( million)?.*?\((\d{4})/); if (m) { out.pop = Math.round(+m[1] * (m[2] ? 1e6 : 1)); out.popYear = m[3]; } }
  const ua = d['People and Society'] && d['People and Society']['Major urban areas - population'];
  if (ua) {
    const t = clean(txt(ua)), yr = (t.match(/\((\d{4})\)/) || [])[1];
    const re = /(\d[\d.,]*)\s*(million|thousand)?\s+([^,;()]+?)\s*((?:\([^)]*\)\s*)*)(?=,\s*\d|;|$)/g;
    let m, best = null;
    while ((m = re.exec(t))) {
      const n = Math.round(parseFloat(m[1].replace(/,/g, '')) * (m[2] === 'million' ? 1e6 : m[2] === 'thousand' ? 1e3 : 1));
      const raw = m[3].trim(), paren = m[4] || '';
      const isCap = /capital/i.test(paren) || (/[A-Z]{3}/.test(raw) && raw === raw.toUpperCase());
      const ey = (paren.match(/\((\d{4})\)/) || [])[1];
      if (!best || n > best.pop) best = { raw: raw, pop: n, cap: isCap, ey: ey };
    }
    if (best) {
      const lastYr = (t.match(/\((\d{4})\)(?!.*\(\d{4}\))/) || [])[1];
      const SMALL = { ES: 'es', DE: 'de', DU: 'du', LA: 'la', EL: 'el', DA: 'da', DOS: 'dos', DO: 'do' };
      const name = best.raw.split(' ').map((w, i) => i > 0 && SMALL[w] ? SMALL[w] : (w === w.toUpperCase() && /[A-Z]{2}/.test(w) ? w.charAt(0) + w.slice(1).toLowerCase() : w)).join(' ').replace(/-([a-z])/g, (x, y) => '-' + y.toUpperCase());
      out.bigUrban = { name: name, pop: best.pop, cap: best.cap, year: best.ey || lastYr || yr };
    }
  }
  out.date = FB_DATE;
  return out;
}

/* ---------- cities ---------- */
const CITIES = require('all-the-cities');
const byIso2 = {};
for (const x of CITIES) (byIso2[x.country] = byIso2[x.country] || []).push(x);
function citiesFor(c) {
  const list = (byIso2[c.iso2] || []).slice().sort((a, b) => b.population - a.population);
  const cap = list.find(x => x.featureCode === 'PPLC');
  const top = list.slice(0, 12);
  if (cap && !top.includes(cap)) top.push(cap);
  return top.map(x => ({ n: x.name, lat: +x.loc.coordinates[1].toFixed(4), lng: +x.loc.coordinates[0].toFixed(4), pop: x.population, cap: x === cap || undefined }));
}

/* ---------- time zones ---------- */
const ct = require('countries-and-timezones');
function zones(c) {
  const k = ct.getCountry(c.iso2, { deprecated: false });
  if (!k) return [];
  const offs = [...new Set(k.timezones.map(z => { const t = ct.getTimezone(z); return t ? t.utcOffsetStr : null; }).filter(Boolean))];
  const mins = s => { const m = s.match(/([+-])(\d+):(\d+)/); return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0; };
  return offs.sort((a, b) => mins(a) - mins(b));
}

/* ---------- driving side (traffic keeps left) ---------- */
const LEFT = new Set('AG AI AU BB BD BM BN BS BT BW CC CK CX CY DM FJ FK GB GD GG GY HK ID IE IM IN JE JM JP KE KI KN KY LC LK LS MO MS MT MU MV MW MY MZ NA NF NP NR NU NZ PG PK PN SB SC SG SH SR SZ TC TH TK TL TO TT TV TZ UG VC VG VI WS ZA ZM ZW'.split(' '));

/* ---------- build ---------- */
const prof = {};
for (const c of WORLD) {
  prof[c.id] = { fb: factbook(c), cities: citiesFor(c), tz: zones(c), drive: c.iso2 ? (LEFT.has(c.iso2) ? 'left' : 'right') : null };
}

/* ---------- computed standout facts ---------- */
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const sov = WORLD.filter(c => c.sovereign || c.au);
function rankBy(list, key, desc = true) {
  const s = list.filter(c => key(c) != null).sort((a, b) => desc ? key(b) - key(a) : key(a) - key(b));
  const r = {}; s.forEach((c, i) => { r[c.id] = { i: i + 1, n: s.length }; }); return r;
}
const fmt = n => n.toLocaleString('en-US');
const scopeOf = c => c.au ? 'Africa' : c.continent;
const inS = s => (s === 'Americas' ? 'the Americas' : s);
const THE = /^(United |Republic |Democratic |Central African|Dominican|Czech|Netherlands|Philippines|Bahamas|Maldives|Comoros|Seychelles|Vatican|Falkland|Faroe|British |Northern Mariana)|Islands$/;
const nm = c => (THE.test(c.name) && !/^The /.test(c.name) ? 'The ' + c.name : c.name);
const groups = {};
sov.forEach(c => { (groups[scopeOf(c)] = groups[scopeOf(c)] || []).push(c); });
const capOf = id => (prof[id].cities.find(x => x.cap) || null);

const ranks = {};
for (const [scope, list] of Object.entries(groups)) {
  ranks[scope] = {
    area: rankBy(list, c => c.area),
    areaSmall: rankBy(list, c => c.area, false),
    nb: rankBy(list, c => (c.borders || []).length || null),
    coast: rankBy(list, c => prof[c.id].fb && prof[c.id].fb.coastKm ? prof[c.id].fb.coastKm : null),
    capN: rankBy(list, c => capOf(c.id) ? capOf(c.id).lat : null),
    capS: rankBy(list, c => capOf(c.id) ? capOf(c.id).lat : null, false)
  };
}
const worldArea = rankBy(sov, c => c.area);
const popOf = c => prof[c.id].fb && prof[c.id].fb.pop ? prof[c.id].fb.pop : null;
const worldPop = rankBy(sov, popOf);
for (const [scope, list] of Object.entries(groups)) ranks[scope].pop = rankBy(list, popOf);
const LANDLOCKED = new Set(WORLD.filter(c => c.landlocked).map(c => c.id));

for (const c of WORLD) {
  const p = prof[c.id], f = [];
  const scope = scopeOf(c), R = ranks[scope], inScope = (c.sovereign || c.au) && R;
  if (inScope) {
    const wa = worldArea[c.id];
    if (wa && wa.i <= 10) f.push(`${nm(c)} is the ${wa.i === 1 ? '' : ord(wa.i) + ' '}largest country in the world by area.`.replace('the  ', 'the '));
    else if (R.area[c.id] && R.area[c.id].i <= 5) f.push(`It is the ${R.area[c.id].i === 1 ? '' : ord(R.area[c.id].i) + ' '}largest country in ${inS(scope)} by area.`.replace('the  ', 'the '));
    else if (R.areaSmall[c.id] && R.areaSmall[c.id].i <= 5) f.push(`It is the ${R.areaSmall[c.id].i === 1 ? '' : ord(R.areaSmall[c.id].i) + ' '}smallest country in ${inS(scope)} by area.`.replace('the  ', 'the '));
    const wp = worldPop[c.id], P0 = p.fb && p.fb.pop;
    if (wp && wp.i <= 10) f.push(`${nm(c)} is the ${wp.i === 1 ? '' : ord(wp.i) + ' '}most populous country in the world, with about ${P0 >= 1e9 ? (P0 / 1e9).toFixed(2) + ' billion' : Math.round(P0 / 1e6) + ' million'} people (${p.fb.popYear} estimate).`.replace('the  ', 'the '));
    else if (R.pop[c.id] && R.pop[c.id].i <= 3) f.push(`It is the ${R.pop[c.id].i === 1 ? '' : ord(R.pop[c.id].i) + ' '}most populous country in ${inS(scope)}, with about ${P0 >= 1e9 ? (P0 / 1e9).toFixed(2) + ' billion' : Math.round(P0 / 1e6) + ' million'} people (${p.fb.popYear} estimate).`.replace('the  ', 'the '));
    const nb = (c.borders || []).length;
    if (nb && R.nb[c.id] && R.nb[c.id].i <= 3) f.push(`It shares land borders with ${nb} countries, ${R.nb[c.id].i === 1 ? 'the most' : 'among the most'} in ${inS(scope)}.`);
    if (R.coast[c.id] && R.coast[c.id].i <= 3) f.push(`Its coastline of about ${fmt(p.fb.coastKm)} km is ${R.coast[c.id].i === 1 ? 'the longest' : 'among the longest'} in ${inS(scope)}.`);
    if (R.capN[c.id] && R.capN[c.id].i === 1) f.push(`${capOf(c.id).n} is the northernmost national capital in ${inS(scope)}.`);
    if (R.capS[c.id] && R.capS[c.id].i === 1) f.push(`${capOf(c.id).n} is the southernmost national capital in ${inS(scope)}.`);
  }
  if (c.landlocked) {
    const nbs = (c.borders || []);
    if (nbs.length && nbs.every(b => LANDLOCKED.has(b))) f.push(`${nm(c)} is doubly landlocked: every country around it is landlocked too, so reaching the sea means crossing at least two borders.`);
    else f.push(`${nm(c)} is landlocked, with no coast on any sea or ocean.`);
  } else if (!(c.borders || []).length && c.area) f.push(`${nm(c)} has no land borders with any other country.`);
  if (p.fb && p.fb.high) f.push(`Highest point: ${p.fb.high}.`);
  if (p.fb && p.fb.low && /-\s?\d/.test(p.fb.low)) f.push(`Lowest point: ${p.fb.low}, below sea level.`);
  const cap = capOf(c.id), big = p.cities.slice().sort((a, b) => b.pop - a.pop)[0], bu = p.fb && p.fb.bigUrban;
  if (bu && !bu.cap && cap && bu.pop > 0) f.push(`Its largest urban area is ${bu.name}, with about ${bu.pop >= 1e6 ? (bu.pop / 1e6).toFixed(1).replace('.0', '') + ' million' : fmt(bu.pop)} people${bu.year ? ' in ' + bu.year : ''}, bigger than the capital ${cap.n}.`);
  else if (!bu && cap && big && big !== cap && !big.cap && big.pop > cap.pop * 1.15) f.push(`Its largest city is ${big.n}, bigger than the capital ${cap.n}.`);
  if (p.tz.length > 1) f.push(`It spans ${p.tz.length} time zones, from UTC${p.tz[0].replace(':00', '')} to UTC${p.tz[p.tz.length - 1].replace(':00', '')}.`);
  if (p.drive === 'left') f.push('Traffic keeps to the left.');
  if ((c.languages || []).length >= 4) f.push(`It has ${c.languages.length} official or national languages.`);
  p.facts = f.map(s => s.replace(/\.\.$/, '.').replace(/UTC([+-])0(\d)/g, 'UTC$1$2'));
}

/* ---------- write ---------- */
const stamp = new Date().toISOString().slice(0, 10);
const head = t => `/* FORTE EA — ${t}\n   Generated by tools/build-profiles.mjs on ${stamp}. Do not edit by hand.\n   Sources: CIA World Factbook as of ${FB_DATE} (public domain); GeoNames via all-the-cities (CC BY 4.0); countries-and-timezones (MIT). See SOURCES.md. */\n`;
const dir = path.join(OUT, 'data', 'profiles');
fs.mkdirSync(dir, { recursive: true });
for (const f of fs.readdirSync(dir)) if (f.endsWith('.js')) fs.unlinkSync(path.join(dir, f));
for (const [id, p] of Object.entries(prof)) {
  fs.writeFileSync(path.join(dir, id + '.js'), head('profile of ' + byId[id].name) +
    `(window.FORTE_PROFILE = window.FORTE_PROFILE || {})[${JSON.stringify(id)}] = ${JSON.stringify(p)};\n`);
}
const cities = {};
for (const [id, p] of Object.entries(prof)) cities[id] = p.cities.slice(0, 8).map(x => [x.n, x.lat, x.lng, x.pop, x.cap ? 1 : 0]);
fs.writeFileSync(path.join(OUT, 'data', 'cities.js'), head('main cities with coordinates') + `window.FORTE_CITIES = ${JSON.stringify(cities)};\n`);
const nFb = Object.values(prof).filter(p => p.fb).length, nC = Object.values(prof).filter(p => p.cities.length).length;
console.log(`profiles: ${Object.keys(prof).length}, with Factbook: ${nFb}, with cities: ${nC}`);
