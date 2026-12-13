// GPS + duplicates tests: npm run test:geo   (starts its own server on a scratch port)
import { spawn } from 'node:child_process';
import fsSync from 'node:fs';

const PORT = process.env.GEO_TEST_PORT || '3961';
const BASE = `http://localhost:${PORT}`;
let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + extra}`); };
const J = { 'Content-Type': 'application/json' };
const call = async (path, opts = {}) => {
  const res = await fetch(BASE + path, { headers: J, ...opts });
  const text = await res.text();
  let body = null; try { body = JSON.parse(text); } catch { /* html */ }
  return { status: res.status, body };
};
const post = (path, data) => call(path, { method: 'POST', body: JSON.stringify(data) });

const server = spawn(process.execPath, ['server/index.js'], {
  env: { ...process.env, PORT, FILE_LIMIT_PER_HOUR: '100', ACTION_LIMIT_PER_HOUR: '200', DB_PATH: './data/geo-test.db' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let log = '';
server.stdout.on('data', (d) => { log += d; });
server.stderr.on('data', (d) => { log += d; });
// Scratch database: start clean (the previous run's file would join duplicate checks).
try { fsSync.rmSync('./data/geo-test.db', { force: true }); } catch { /* best effort */ }

const up = await new Promise((resolve) => {
  let n = 0;
  const tick = async () => {
    try { const r = await fetch(`${BASE}/api/health`); if (r.ok) return resolve(true); } catch { /* not yet */ }
    if (++n > 50) return resolve(false);
    setTimeout(tick, 200);
  };
  tick();
});

try {
  check('server starts', up, log.slice(-300));
  if (!up) throw new Error('server did not start');

  // ---- POST /api/geo/nearest ----

  let r = await post('/api/geo/nearest', { lat: 13.0418, lng: 80.2341 });
  check('geo/nearest T Nagar probe -> T Nagar within 4 km', r.body?.nearest?.area === 'T Nagar' && r.body?.nearest?.distanceM < 500 && r.body?.city === 'Chennai', JSON.stringify(r.body));
  check('geo/nearest labels the gazetteer approximate', r.body?.approximate === true);

  r = await post('/api/geo/nearest', { lat: 13.0878, lng: 80.2165 });
  check('geo/nearest Anna Nagar probe -> Anna Nagar', r.body?.nearest?.area === 'Anna Nagar', JSON.stringify(r.body));

  r = await post('/api/geo/nearest', { lat: 12.5000, lng: 79.0000 });
  check('out-of-Chennai point -> no nearest', r.status === 200 && r.body?.nearest === null && r.body?.city === null, JSON.stringify(r.body));

  r = await post('/api/geo/nearest', { lat: 99, lng: 999 });
  check('invalid coords -> 400 BAD_COORDS', r.status === 400 && r.body?.error === 'BAD_COORDS', JSON.stringify(r.body));

  r = await post('/api/geo/nearest', { lat: 'abc', lng: null });
  check('non-numeric coords -> 400 BAD_COORDS', r.status === 400 && r.body?.error === 'BAD_COORDS', JSON.stringify(r.body));

  r = await post('/api/geo/nearest', { lat: 13.0418, lng: 80.2341, maxMeters: 50 });
  check('tiny maxMeters -> no nearest', r.status === 200 && r.body?.nearest === null, JSON.stringify(r.body));

  // ---- POST /api/duplicates/check ----

  // File two complaints at fixed, nearby coordinates in the same category.
  const base = { category: 'POTHOLE', city: 'Chennai', severity: 'MEDIUM', original_text: 'pothole near the bus stop', lang: 'en' };
  r = await post('/api/complaints', { ...base, location_text: 'Anna Nagar 5th Street', lat: 13.0878, lng: 80.2165 });
  check('first filing with lat/lng -> 201 and coords stored', r.status === 201 && r.body?.lat === 13.0878 && r.body?.lng === 80.2165, JSON.stringify(r.body));
  const firstId = r.body?.id;

  r = await post('/api/complaints', { ...base, location_text: 'Anna Nagar 5th Street near the park', lat: 13.0882, lng: 80.2169 });
  const secondId = r.body?.id;
  check('second filing ~55 m away -> 201 (filing is allowed, duplicate is advisory)', r.status === 201, JSON.stringify(r.body));

  r = await post('/api/duplicates/check', { category: 'POTHOLE', location_text: 'Anna Nagar 5th Street', lat: 13.0879, lng: 80.2166 });
  check('duplicates/check at same spot finds both as exact', r.body?.duplicates?.filter((d) => d.id === firstId || d.id === secondId).length === 2 && r.body?.duplicates?.every((d) => d.exact === true), JSON.stringify(r.body));
  check('GPS rows carry a distance in metres', r.body?.duplicates?.filter((d) => d.id === firstId || d.id === secondId).every((d) => typeof d.distance_m === 'number' && d.distance_m <= 100), JSON.stringify(r.body?.duplicates));
  check('duplicate rows carry the ids we just filed', r.body?.duplicates?.some((d) => d.id === firstId) && r.body?.duplicates?.some((d) => d.id === secondId), JSON.stringify(r.body?.duplicates));

  r = await post('/api/duplicates/check', { category: 'GARBAGE', location_text: 'Anna Nagar 5th Street', lat: 13.0879, lng: 80.2166 });
  check('different category at same spot -> no duplicates', r.body?.duplicates?.length === 0, JSON.stringify(r.body));

  r = await post('/api/duplicates/check', { category: 'POTHOLE', location_text: 'Tambaram bus stand', lat: 12.9240, lng: 80.1000 });
  check('far away point -> no duplicates', r.body?.duplicates?.length === 0, JSON.stringify(r.body));

  r = await post('/api/duplicates/check', { category: 'POTHOLE', location_text: 'Anna Nagar 5th Street' });
  check('text-only check still works (no lat/lng)', r.status === 200 && Array.isArray(r.body?.duplicates), JSON.stringify(r.body));

  r = await post('/api/duplicates/check', { category: 'POTHOLE', location_text: 'Anna Nagar 5th Street', lat: 13.0879, lng: 'not-a-number' });
  check('bad lng on duplicates/check -> 400 BAD_COORDS', r.status === 400 && r.body?.error === 'BAD_COORDS', JSON.stringify(r.body));

  r = await post('/api/duplicates/check', { category: 'POTHOLE' });
  check('missing location -> 400 BAD_LOCATION', r.status === 400 && r.body?.error === 'BAD_LOCATION', JSON.stringify(r.body));

  // ---- optional lat/lng on /api/interpret ----

  r = await post('/api/interpret', { text: 'Huge pothole in Anna Nagar 5th Street', lang: 'en', knownIds: [], lat: 13.0878, lng: 80.2165 });
  check('interpret with lat/lng returns a gps block', r.body?.gps?.lat === 13.0878 && r.body?.gps?.lng === 80.2165 && r.body?.gps?.approximate === true, JSON.stringify(r.body?.gps));
  check('interpret gps resolves nearest area', r.body?.gps?.nearest?.area === 'Anna Nagar', JSON.stringify(r.body?.gps));
  check('interpret with gps still finds exact duplicates', (r.body?.draft?.duplicates || []).some((d) => d.exact && typeof d.distance_m === 'number'), JSON.stringify(r.body?.draft?.duplicates));

  r = await post('/api/interpret', { text: 'Huge pothole in Anna Nagar 5th Street', lang: 'en', knownIds: [], lat: 12.5000, lng: 79.0000 });
  check('interpret out-of-Chennai: gps present with no nearest, no crash', r.body?.gps?.nearest === null && r.body?.intent === 'file', JSON.stringify(r.body?.gps));

  r = await post('/api/interpret', { text: 'Huge pothole in Anna Nagar 5th Street', lang: 'en', knownIds: [], lat: 'x', lng: 80 });
  check('interpret invalid lat -> 400 BAD_COORDS', r.status === 400 && r.body?.error === 'BAD_COORDS', JSON.stringify(r.body));

  // ---- filing guards still hold ----

  r = await post('/api/complaints', { ...base, location_text: 'Anna Nagar 5th Street', lat: 1300, lng: 80.2165 });
  check('filing with out-of-range lat -> 400 BAD_COORDS', r.status === 400 && r.body?.error === 'BAD_COORDS', JSON.stringify(r.body));

  // ---- hands-free command: "use my location" ----

  const { parseCommand } = await import('../server/nlp/commands.js');
  let cmd = parseCommand(['use my location'], { state: 'need_location' }, 'en');
  check('need_location "use my location" -> use_my_location', cmd?.type === 'use_my_location', JSON.stringify(cmd));
  cmd = parseCommand(['right here'], { state: 'confirm' }, 'en');
  check('confirm "right here" -> use_my_location', cmd?.type === 'use_my_location', JSON.stringify(cmd));
  cmd = parseCommand(['என் இடத்தை பயன்படுத்து'], { state: 'need_location' }, 'ta');
  check('[ta] "என் இடத்தை பயன்படுத்து" -> use_my_location', cmd?.type === 'use_my_location', JSON.stringify(cmd));
  cmd = parseCommand(['yes'], { state: 'need_location' }, 'en');
  check('need_location "yes" is not a GPS answer (falls through)', cmd === null || cmd.type === 'set_location', JSON.stringify(cmd));
  cmd = parseCommand(['change location to Adyar'], { state: 'confirm' }, 'en');
  check('confirm "change location to Adyar" still a set_location', cmd?.type === 'set_location', JSON.stringify(cmd));
  cmd = parseCommand(['cancel'], { state: 'need_location' }, 'en');
  check('need_location "cancel" still cancels', cmd?.type === 'cancel', JSON.stringify(cmd));
} catch (e) {
  check('test run completes without throwing', false, String(e));
} finally {
  server.kill('SIGTERM');
  // Scratch database: remove it so the next run starts clean (file + WAL sidecars).
  for (const p of ['./data/geo-test.db', './data/geo-test.db.bak']) {
    try { fsSync.rm(p, { force: true }); } catch { /* best effort */ }
  }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
