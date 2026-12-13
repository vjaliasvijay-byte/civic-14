// Batch 7 API tests: fuzz payloads, security headers, per-route limits, CORS,
// privacy deletion, officer login at API level. Run via scripts/run-all.mjs
// (BASE_URL is provided) or against a dev server on :3000.
const BASE = process.env.BASE_URL || 'http://localhost:3000';
let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + String(extra).slice(0, 300)}`); };

const call = async (path, opts = {}) => {
  const res = await fetch(BASE + path, { headers: { 'Content-Type': 'application/json' }, ...opts });
  const text = await res.text();
  let body = null; try { body = JSON.parse(text); } catch { /* html/csv */ }
  return { status: res.status, body, headers: res.headers };
};
const post = (path, data, headers = {}) => call(path, { method: 'POST', body: typeof data === 'string' ? data : JSON.stringify(data), headers: { 'Content-Type': 'application/json', ...headers } });
const J = { 'Content-Type': 'application/json' };

// ---------- security headers ----------
{
  const r = await call('/api/health');
  check('CSP present with script-src self', /script-src 'self'/.test(r.headers.get('content-security-policy') || ''), r.headers.get('content-security-policy'));
  check('CSP frame-ancestors none', /frame-ancestors 'none'/.test(r.headers.get('content-security-policy') || ''));
  check('nosniff', r.headers.get('x-content-type-options') === 'nosniff');
  check('referrer-policy set', (r.headers.get('referrer-policy') || '') !== '');
  check('permissions-policy allows mic+geo self only', /microphone=\(self\)/.test(r.headers.get('permissions-policy') || '') && /geolocation=\(self\)/.test(r.headers.get('permissions-policy') || ''));
  check('frame-ancestors enforced via X-Frame-Options DENY', r.headers.get('x-frame-options') === 'DENY');
}

// ---------- CORS from env ORIGINS (server under test runs with ORIGINS unset + production) ----------
{
  const r = await call('/api/health', { headers: { Origin: 'https://evil.example' } });
  check('disallowed cross-origin browser call -> 403', r.status === 403, JSON.stringify(r.body));
  const pre = await call('/api/health', { method: 'OPTIONS', headers: { Origin: 'https://evil.example' } });
  check('CORS preflight from disallowed origin -> 403', pre.status === 403);
}

// ---------- central validation: fuzz payloads ----------
{
  const huge = 'x'.repeat(100000);
  let r = await post('/api/complaints', { category: 'POTHOLE', location_text: huge, severity: 'HIGH', original_text: 'x', lang: 'en' });
  check('fuzz: 100 KB location -> 400 (not a crash)', r.status === 400, JSON.stringify(r.body));

  r = await post('/api/complaints', { category: 'POTHOLE', location_text: null, severity: 'HIGH', original_text: null, lang: null });
  check('fuzz: null fields -> 400', r.status === 400, JSON.stringify(r.body));

  r = await post('/api/complaints', { category: ['POTHOLE'], location_text: { $gt: '' }, severity: { ne: null }, original_text: 42, lang: 'en' });
  check('fuzz: wrong types (arrays/objects/numbers) -> 400', r.status === 400, JSON.stringify(r.body));

  r = await post('/api/interpret', { text: '(height): ١٢٣ 😷 — குழி emoji unicode ünïcödéAnna Nagar', lang: 'en' });
  check('fuzz: unicode + emoji accepted and sanitised, draft returned', r.status === 200 && (r.body?.draft || r.body?.intent), JSON.stringify(r.body).slice(0, 200));

  // __proto__/constructor keys must be sent as raw JSON (a JS object literal would
  // set the prototype instead of creating the key).
  r = await post('/api/complaints', '{"category":"POTHOLE","location_text":"Anna Nagar","severity":"HIGH","original_text":"x","lang":"en","__proto__":{"polluted":"yes"}}');
  check('fuzz: __proto__ key in body -> 400 BAD_BODY_KEYS', r.status === 400 && r.body?.error === 'BAD_BODY_KEYS', JSON.stringify(r.body));

  r = await post('/api/complaints', '{"category":"POTHOLE","location_text":"Anna Nagar","severity":"HIGH","original_text":"x","lang":"en","constructor":{"prototype":{}}}');
  check('fuzz: constructor key in body -> 400 BAD_BODY_KEYS', r.status === 400 && r.body?.error === 'BAD_BODY_KEYS', JSON.stringify(r.body));

  r = await post('/api/complaints', '{"category":"POTHOLE","location_text":"Anna Nagar","severity":"HIGH","original_text":"x","lang":"en","nested":{"deep":{"__proto__":{}}}}');
  check('fuzz: nested __proto__ key -> 400 BAD_BODY_KEYS', r.status === 400 && r.body?.error === 'BAD_BODY_KEYS', JSON.stringify(r.body));

  r = await post('/api/complaints', { category: 'POTHOLE', location_text: 'Anna\u0000Nagar\u0007x', severity: 'HIGH', original_text: 'ctrl\u001Fchars', lang: 'en' });
  check('fuzz: control characters stripped, filing succeeds', r.status === 201 && !/[\u0000-\u001F]/.test(r.body?.location_text || '\u0000'), JSON.stringify(r.body).slice(0, 200));
  const cleanId = r.body?.id;

  r = await post('/api/interpret', JSON.stringify('{invalid json'), {});
  check('fuzz: malformed JSON body -> 400 BAD_JSON', r.status === 400 && r.body?.error === 'BAD_JSON', JSON.stringify(r.body));

  if (cleanId) await post(`/api/complaints/${cleanId}/resolve`, {});
}

// ---------- officer login flow (API level) ----------
{
  let r = await post('/api/officer/login', { username: 'officer1', password: process.env.DEMO_PASSWORD || 'civicdemo2026' });
  check('login: correct credentials -> token + officer', r.status === 200 && typeof r.body?.token === 'string' && r.body?.officer?.username === 'officer1', JSON.stringify(r.body));

  const bad = await post('/api/officer/login', { username: 'officer1', password: 'definitely-wrong' });
  check('login: wrong password -> 401 BAD_CREDENTIALS', bad.status === 401 && bad.body?.error === 'BAD_CREDENTIALS', JSON.stringify(bad.body));

  const me = await call('/api/officer/me', { headers: { Authorization: `Bearer ${r.body.token}` } });
  check('Bearer token works on /officer/me', me.status === 200 && me.body?.officer?.username === 'officer1', JSON.stringify(me.body));

  const forged = await call('/api/officer/me', { headers: { Authorization: 'Bearer abc.def' } });
  check('forged token -> 401 BAD_TOKEN', forged.status === 401 && forged.body?.error === 'BAD_TOKEN', JSON.stringify(forged.body));

  const noAuth = await call('/api/officer/me', {});
  check('no auth + LEGACY_PIN off -> 401 (token-only)', noAuth.status === 401, JSON.stringify(noAuth.body));
}

// ---------- per-route limits ----------
{
  let last;
  for (let i = 0; i < 12; i++) last = await post('/api/officer/login', { username: 'nobody', password: 'wrong' });
  check('login limit: 11+/min -> 429', last.status === 429, JSON.stringify(last.body));

  let l2;
  for (let i = 0; i < 121; i++) l2 = await post('/api/interpret', { text: 'pothole in Adyar', lang: 'en' });
  check('interpret limit: 121/min -> 429', l2.status === 429, JSON.stringify(l2.body));
}

// ---------- privacy: DELETE /api/me/data ----------
{
  const cid = 'b7-del-' + Date.now();
  const filed = await post('/api/complaints', { category: 'GARBAGE', location_text: 'Privacy Street', severity: 'LOW', original_text: 'my house address details here', lang: 'en' }, { 'x-client-id': cid });
  check('privacy: complaint filed with device id', filed.status === 201, JSON.stringify(filed.body).slice(0, 150));

  await post('/api/events', { event: 'confirmed', mode: 'typed' }, { 'x-client-id': cid });

  const peek = await call('/api/me/data', { method: 'DELETE', headers: { 'x-client-id': cid } });
  check('privacy: peek reports complaints without deleting', peek.status === 200 && peek.body?.confirmRequired === true && peek.body?.complaints >= 1, JSON.stringify(peek.body));

  const r = await call('/api/me/data?confirm=yes', { method: 'DELETE', headers: { 'x-client-id': cid } });
  check('privacy: confirm=yes anonymises the complaint', r.status === 200 && r.body?.deleted?.complaints >= 1, JSON.stringify(r.body));

  const after = await call(`/api/complaints/${filed.body?.id}`);
  check('privacy: text replaced, device id removed, record intact', after.body?.client_id === null && !/my house address/.test(after.body?.original_text || '') && after.body?.category === 'GARBAGE', JSON.stringify(after.body).slice(0, 200));

  const again = await call('/api/me/data?confirm=yes', { method: 'DELETE', headers: { 'x-client-id': cid } });
  check('privacy: second delete finds nothing left', again.status === 200 && again.body?.deleted?.complaints === 0, JSON.stringify(again.body));

  const noCid = await call('/api/me/data?confirm=yes', { method: 'DELETE' });
  check('privacy: delete without x-client-id -> 400 BAD_CLIENT', noCid.status === 400 && noCid.body?.error === 'BAD_CLIENT', JSON.stringify(noCid.body));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
