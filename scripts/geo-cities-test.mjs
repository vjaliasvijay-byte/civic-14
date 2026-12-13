// Multi-city geo & gazetteer tests: Bengaluru, Hyderabad, Delhi, and Chennai.
// Run: node scripts/geo-cities-test.mjs (uses BASE_URL if provided by run-all, else boots its own server).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { nearestCity, nearestArea, findAreaInText, CITIES, haversineM } from '../server/geo.js';
import bengaluru from '../server/geo/cities/bengaluru.js';
import hyderabad from '../server/geo/cities/hyderabad.js';
import delhi from '../server/geo/cities/delhi.js';
import * as chennai from '../server/geo/cities/chennai.js';
import { extract } from '../server/nlp/extract.js';
import { levelLabelsForCity } from '../server/config.js';

let pass = 0;
let fail = 0;
const check = (name, ok, extra = '') => {
  if (ok) pass++;
  else fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + String(extra).slice(0, 300)}`);
};

// 1. City file shape, 20 areas each, plausible coordinates, approximate labels
for (const c of [bengaluru, hyderabad, delhi]) {
  check(`${c.name}: has 20 major areas`, c.areas.length === 20, `got=${c.areas.length}`);
  check(`${c.name}: marked approximate, verify`, c.approximate === true && /approximate/i.test(c.note || ''));
  const allPlausible = c.areas.every((a) =>
    Number.isFinite(a.lat) && Number.isFinite(a.lng) &&
    haversineM(c.centre.lat, c.centre.lng, a.lat, a.lng) <= c.radiusM &&
    Array.isArray(a.aliases) && a.aliases.length >= 2
  );
  check(`${c.name}: all 20 area coords lie within bounding radius and have local-script aliases`, allPlausible);
}
check('chennai.js re-exports nearestArea and CHENNAI_AREA_CENTRES', typeof chennai.nearestArea === 'function' && Array.isArray(chennai.CHENNAI_AREA_CENTRES) && chennai.CHENNAI_AREA_CENTRES.length > 50);
check('CITIES covers Chennai, Bengaluru, Hyderabad, Delhi', CITIES.map((c) => c.name).join(',') === 'Chennai,Bengaluru,Hyderabad,Delhi');

// 2. GPS city + area resolution for every city, and out-of-region -> null
const gpsProbes = [
  ['Chennai', 'T Nagar', 13.0410, 80.2340],
  ['Bengaluru', 'Koramangala', 12.9352, 77.6245],
  ['Bengaluru', 'Indiranagar', 12.9784, 77.6408],
  ['Hyderabad', 'Banjara Hills', 17.4156, 78.4347],
  ['Hyderabad', 'Gachibowli', 17.4401, 78.3489],
  ['Delhi', 'Connaught Place', 28.6315, 77.2167],
  ['Delhi', 'Dwarka', 28.5921, 77.0460],
];
for (const [city, area, lat, lng] of gpsProbes) {
  const c = nearestCity(lat, lng);
  const a = nearestArea(lat, lng, 4000);
  check(`GPS (${lat},${lng}) -> city ${city}, area ${area}`, c?.city === city && a?.area === area && a?.city === city, JSON.stringify({ c, a }));
}
check('out-of-region GPS (Ahmedabad 23.0225,72.5714) -> null city & null area', nearestCity(23.0225, 72.5714) === null && nearestArea(23.0225, 72.5714) === null);
check('out-of-region GPS (12.5,79.0) -> null city & null area', nearestCity(12.5, 79.0) === null && nearestArea(12.5, 79.0) === null);

// 3. Native-script area name resolution
const nativeProbes = [
  ['ಕೋರಮಂಗಲ', 'Bengaluru', 'Koramangala'],
  ['ಇಂದಿರಾನಗರ', 'Bengaluru', 'Indiranagar'],
  ['బంజారాహిల్స్', 'Hyderabad', 'Banjara Hills'],
  ['గచ్చిబౌలి', 'Hyderabad', 'Gachibowli'],
  ['कनॉट प्लेस', 'Delhi', 'Connaught Place'],
  ['करोल बाग', 'Delhi', 'Karol Bagh'],
  ['द्वारका', 'Delhi', 'Dwarka'],
];
for (const [phrase, wantCity, wantArea] of nativeProbes) {
  const hit = findAreaInText(phrase, wantCity);
  check(`native-script "${phrase}" resolves to ${wantArea} (${wantCity})`, hit?.area === wantArea && hit?.city === wantCity, JSON.stringify(hit));
}

// 4. Unknown place in a known city kept as free text + unverifiedPlace flag
const unkBlr = extract('pothole on Lavelle Extension Road Bengaluru', 'en', []);
check('unknown place in Bengaluru kept as free text and flagged unverified place',
  unkBlr.city === 'Bengaluru' && /Lavelle Extension Road/i.test(unkBlr.locationText || '') && unkBlr.unverifiedPlace === true && unkBlr.placeStatus === 'unverified place',
  JSON.stringify(unkBlr));

const knownBlr = extract('pothole in Koramangala 4th Block Bengaluru', 'en', []);
check('known place in Bengaluru verified in gazetteer',
  knownBlr.city === 'Bengaluru' && /Koramangala/i.test(knownBlr.locationText || '') && knownBlr.unverifiedPlace === false && knownBlr.placeStatus === 'verified',
  JSON.stringify(knownBlr));

const fallbackBlr = extract('pothole near Hebbal Bengaluru', 'en', []);
check('non-Chennai fallback Hebbal Bengaluru still works', fallbackBlr.city === 'Bengaluru' && /Hebbal/i.test(fallbackBlr.locationText || ''), JSON.stringify(fallbackBlr));

// 5. Generic ladder labels ("Level 1 to 4", simulated)
const labels = levelLabelsForCity('Bengaluru');
check('city ladder labels stay generic Level 1 to 4', labels[1] === 'Level 1' && labels[4] === 'Level 4', JSON.stringify(labels));

// 6. Server API integration: GPS city priority, device last-used city fallback, complaint persistence
let ownSrv = null;
let tmpDb = null;
let BASE = process.env.BASE_URL;
if (!BASE) {
  const port = 3972;
  BASE = `http://localhost:${port}`;
  tmpDb = path.join(os.tmpdir(), `cl-geocities-${Date.now()}.db`);
  ownSrv = spawn(process.execPath, ['server/index.js'], {
    env: { ...process.env, PORT: String(port), DB_PATH: tmpDb, LOG: '0', FILE_LIMIT_PER_HOUR: '100', ACTION_LIMIT_PER_HOUR: '200' },
    stdio: 'ignore',
  });
  for (let i = 0; i < 40; i++) {
    try { if ((await fetch(`${BASE}/api/health`)).ok) break; } catch { /* waiting */ }
    await new Promise((r) => setTimeout(r, 200));
  }
}

const call = async (p, opts = {}) => {
  const res = await fetch(BASE + p, { ...opts, headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) } });
  const text = await res.text();
  let body = null; try { body = JSON.parse(text); } catch { /* ignore */ }
  return { status: res.status, body };
};
const post = (p, d, headers = {}) => call(p, { method: 'POST', body: JSON.stringify(d), headers });

try {
  // /api/geo/nearest for Bengaluru, Hyderabad, Delhi, and out-of-region
  let r = await post('/api/geo/nearest', { lat: 12.9352, lng: 77.6245 });
  check('API geo/nearest Bengaluru -> Koramangala', r.body?.city === 'Bengaluru' && r.body?.nearest?.area === 'Koramangala', JSON.stringify(r.body));

  r = await post('/api/geo/nearest', { lat: 17.4156, lng: 78.4347 });
  check('API geo/nearest Hyderabad -> Banjara Hills', r.body?.city === 'Hyderabad' && r.body?.nearest?.area === 'Banjara Hills', JSON.stringify(r.body));

  r = await post('/api/geo/nearest', { lat: 28.6315, lng: 77.2167 });
  check('API geo/nearest Delhi -> Connaught Place', r.body?.city === 'Delhi' && r.body?.nearest?.area === 'Connaught Place', JSON.stringify(r.body));

  r = await post('/api/geo/nearest', { lat: 23.0225, lng: 72.5714 });
  check('API geo/nearest out-of-region -> null', r.status === 200 && r.body?.city === null && r.body?.nearest === null, JSON.stringify(r.body));

  // City priority: GPS -> text -> last used city for device -> Chennai default
  const cid = 'geo-city-dev-' + Date.now();
  // Step A: No GPS, no city, new device -> Chennai default
  r = await post('/api/interpret', { text: 'pothole on Unknown Lane', lang: 'en', knownIds: [] }, { 'x-client-id': cid });
  check('city priority: new device defaults to Chennai', r.body?.draft?.city === 'Chennai' && r.body?.draft?.unverifiedPlace === true, JSON.stringify(r.body?.draft));

  // Step B: File a complaint in Hyderabad via GPS (even if text has no city)
  r = await post('/api/complaints', { category: 'POTHOLE', location_text: 'Banjara Hills Road 12', severity: 'MEDIUM', original_text: 'pothole on Road 12', lang: 'en', lat: 17.4156, lng: 78.4347 }, { 'x-client-id': cid });
  check('API filing with Hyderabad GPS stores city=Hyderabad', r.status === 201 && r.body?.city === 'Hyderabad' && r.body?.unverifiedPlace === false, JSON.stringify(r.body));

  // Step C: Next interpret for same device with no GPS and no city name -> remembers Hyderabad!
  r = await post('/api/interpret', { text: 'garbage near Unknown Colony', lang: 'en', knownIds: [] }, { 'x-client-id': cid });
  check('city priority: falls back to device last-used city (Hyderabad)', r.body?.draft?.city === 'Hyderabad' && r.body?.draft?.unverifiedPlace === true && r.body?.draft?.placeStatus === 'unverified place', JSON.stringify(r.body?.draft));

  // Step D: Explicit city in text overrides device last-used city
  r = await post('/api/interpret', { text: 'streetlight broken in Connaught Place Delhi', lang: 'en', knownIds: [] }, { 'x-client-id': cid });
  check('city priority: city name in text (Delhi) overrides device history', r.body?.draft?.city === 'Delhi' && /Connaught Place/i.test(r.body?.draft?.locationText || '') && r.body?.draft?.unverifiedPlace === false, JSON.stringify(r.body?.draft));

  // Step E: GPS overrides city name in text
  r = await post('/api/interpret', { text: 'pothole in Koramangala Delhi', lang: 'en', knownIds: [], lat: 12.9352, lng: 77.6245 }, { 'x-client-id': cid });
  check('city priority: GPS (Bengaluru) overrides text city', r.body?.draft?.city === 'Bengaluru' && r.body?.gps?.city === 'Bengaluru', JSON.stringify(r.body));

  // Step F: Filing unknown place in Bengaluru stores unverified_place=1 and placeStatus="unverified place"
  r = await post('/api/complaints', { category: 'GARBAGE', location_text: 'Lavelle Extension Road', city: 'Bengaluru', severity: 'LOW', original_text: 'garbage on Lavelle Extension Road Bengaluru', lang: 'en' }, { 'x-client-id': cid });
  check('API filing unknown place stores city=Bengaluru and unverifiedPlace=true', r.status === 201 && r.body?.city === 'Bengaluru' && r.body?.unverifiedPlace === true && r.body?.placeStatus === 'unverified place', JSON.stringify(r.body));
} finally {
  if (ownSrv) ownSrv.kill('SIGTERM');
  if (tmpDb) { try { fs.unlinkSync(tmpDb); } catch { /* ignore */ } }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
