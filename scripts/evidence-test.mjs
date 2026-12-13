// Tests for /api/evidence, /api/insights/series (filters), and /api/map/points (3-decimal rounding, no free text).
// Run: node scripts/evidence-test.mjs (uses BASE_URL if provided by run-all, else boots its own server).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let pass = 0;
let fail = 0;
const check = (name, ok, extra = '') => {
  if (ok) pass++;
  else fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + String(extra).slice(0, 300)}`);
};

let ownSrv = null;
let tmpDb = null;
let BASE = process.env.BASE_URL;
if (!BASE) {
  const port = 3992;
  BASE = `http://localhost:${port}`;
  tmpDb = path.join(os.tmpdir(), `cl-evidence-${Date.now()}.db`);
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
  const res = await fetch(BASE + p, { headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) }, ...opts });
  const text = await res.text();
  let body = null; try { body = JSON.parse(text); } catch { /* ignore */ }
  return { status: res.status, body };
};
const post = (p, d = {}) => call(p, { method: 'POST', body: JSON.stringify(d) });

try {
  // Seed a couple of real complaints across categories, languages, and GPS coordinates.
  const secretLoc = 'Secret Free Text Street 42 Near Temple';
  const c1 = await post('/api/complaints', {
    category: 'GARBAGE',
    location_text: secretLoc,
    city: 'Bengaluru',
    severity: 'HIGH',
    original_text: 'कचरा ' + secretLoc,
    lang: 'hi',
    input_mode: 'voice',
    lat: 12.935289,
    lng: 77.624589,
  });
  check('real Hindi complaint with high-precision GPS created', c1.status === 201, JSON.stringify(c1.body));

  const c2 = await post('/api/complaints', {
    category: 'STREETLIGHT',
    location_text: 'Banjara Hills Road 5',
    city: 'Hyderabad',
    severity: 'LOW',
    original_text: 'వీధి దీపం లేదు',
    lang: 'te',
    input_mode: 'typed',
    lat: 17.415611,
    lng: 78.434711,
  });
  check('real Telugu complaint created', c2.status === 201, JSON.stringify(c2.body));

  await post('/api/events', { event: 'draft_shown', mode: 'full', meta: { category: 'GARBAGE', lang: 'hi' } });

  // 1. GET /api/evidence
  const ev = await call('/api/evidence');
  check('GET /api/evidence returns 200', ev.status === 200);
  check('evidence explicitly states speech recognition NOT measured', /not measured:\s*speech recognition accuracy/i.test(ev.body?.notMeasured || ''), JSON.stringify(ev.body?.notMeasured));
  check('evidence includes accuracy.json with scope, n, realVsSample',
    ev.body?.accuracy?.n > 0 && Boolean(ev.body?.accuracy?.scope) && Boolean(ev.body?.accuracy?.realVsSample),
    JSON.stringify(ev.body?.accuracy));
  check('evidence includes accuracy-multilang.json for hi/kn/te',
    ['hi', 'kn', 'te'].every((l) => (ev.body?.accuracyMultilang?.languages?.[l]?.phrases || 0) >= 12) && Boolean(ev.body?.accuracyMultilang?.realVsSample),
    JSON.stringify(ev.body?.accuracyMultilang));
  check('evidence includes liveCorrectionRate with n and realVsSample',
    typeof ev.body?.liveCorrectionRate?.n === 'number' && ev.body?.liveCorrectionRate?.realVsSample?.real >= 2,
    JSON.stringify(ev.body?.liveCorrectionRate));

  // 2. GET /api/insights/series + filters
  const sAll = await call('/api/insights/series');
  check('insights/series returns 14-day trend, buckets, area, level, modes, funnel, lang, city',
    sAll.status === 200 &&
    sAll.body?.trend14d?.length === 14 &&
    sAll.body?.resolutionBuckets?.length === 4 &&
    Array.isArray(sAll.body?.categoryByArea) &&
    sAll.body?.backlogByLevel?.length === 4 &&
    typeof sAll.body?.inputModes?.voice === 'number' &&
    typeof sAll.body?.funnel?.shown === 'number' &&
    sAll.body?.byLanguage?.length >= 5 &&
    sAll.body?.byCity?.length >= 4,
    JSON.stringify(sAll.body));

  const sCat = await call('/api/insights/series?category=STREETLIGHT');
  check('insights/series ?category=STREETLIGHT filters down cleanly',
    sCat.status === 200 && sCat.body?.n?.total > 0 && sCat.body?.n?.total < sAll.body?.n?.total &&
    sCat.body?.categoryByArea?.every((a) => (a.POTHOLE || 0) === 0 && (a.GARBAGE || 0) === 0 && a.STREETLIGHT > 0),
    JSON.stringify(sCat.body?.n));

  const sLang = await call('/api/insights/series?lang=hi');
  check('insights/series ?lang=hi returns Hindi-only count and 100% voice share',
    sLang.status === 200 && sLang.body?.n?.total === 1 && sLang.body?.byLanguage?.find((x) => x.lang === 'hi')?.voiceSharePct === 100,
    JSON.stringify(sLang.body?.byLanguage));

  const today = new Date().toISOString().slice(0, 10);
  const sFuture = await call('/api/insights/series?from=2099-01-01&to=2099-01-02');
  check('insights/series date filter excludes out-of-range dates', sFuture.status === 200 && sFuture.body?.n?.total === 0, JSON.stringify(sFuture.body?.n));
  const sToday = await call(`/api/insights/series?from=${today}&to=${today}&lang=te`);
  check('insights/series combined date + lang filter matches today Telugu filing', sToday.status === 200 && sToday.body?.n?.total === 1, JSON.stringify(sToday.body?.n));

  // 3. GET /api/map/points: 3-decimal rounding + NO free text + filters
  const mp = await call('/api/map/points');
  const pts = mp.body?.points || [];
  check('map/points returns points with 3-decimal precision', mp.status === 200 && mp.body?.precisionDecimals === 3 && pts.length > 0);

  const blrPt = pts.find((p) => p.city === 'Bengaluru' && p.category === 'GARBAGE');
  check('map/points rounds coordinates to 3 decimals (12.935289 -> 12.935, 77.624589 -> 77.625)',
    blrPt && blrPt.lat === 12.935 && blrPt.lng === 77.625 && typeof blrPt.overdue === 'boolean' && Boolean(blrPt.status),
    JSON.stringify(blrPt));

  const ALLOWED_KEYS = new Set(['lat', 'lng', 'category', 'status', 'overdue', 'city', 'isDemo', 'approximate']);
  const noFreeText = pts.every((p) => Object.keys(p).every((k) => ALLOWED_KEYS.has(k)));
  const serialized = JSON.stringify(pts);
  check('map/points contains NO free text or identifiers',
    noFreeText && !serialized.includes('Secret Free Text') && !serialized.includes('Banjara Hills Road 5'),
    serialized.slice(0, 300));

  const mpLang = await call('/api/map/points?lang=hi');
  check('map/points supports ?lang filter', mpLang.status === 200 && mpLang.body?.n === 1 && mpLang.body?.points?.[0]?.lat === 12.935, JSON.stringify(mpLang.body));
} finally {
  if (ownSrv) ownSrv.kill('SIGTERM');
  if (tmpDb) { try { fs.unlinkSync(tmpDb); } catch { /* ignore */ } }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
