// Route smoke check: verifies HTTP 200 and zero 5xx responses across every SPA page route
// (/, /demo, /insights, /evidence, /officer, /privacy) and every API route called by the UI.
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

const PASSWORD = process.env.DEMO_PASSWORD || 'civicdemo2026';
let ownSrv = null;
let tmpDb = null;
let BASE = process.env.BASE_URL;

// Windows start check: `npm start` must not rely on a shell-only env prefix
// ("NODE_ENV=production node ..." fails on Windows PowerShell/cmd).
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const startScript = pkg.scripts?.start || '';
const windowsSafe = !startScript.includes('NODE_ENV=') && fs.existsSync('server/start.js');
check(`package.json start is Windows-safe ("${startScript}")`, windowsSafe, 'must be "node server/start.js" with no env prefix');

if (!BASE) {
  const port = 3985;
  BASE = `http://localhost:${port}`;
  tmpDb = path.join(os.tmpdir(), `cl-routes-${Date.now()}.db`);
  // Boot via the same entry point `npm start` uses, WITHOUT NODE_ENV pre-set, so this
  // also proves server/start.js sets production mode itself (Windows-safe startup).
  const spawnEnv = { ...process.env, PORT: String(port), DB_PATH: tmpDb, LOG: '0' };
  delete spawnEnv.NODE_ENV;
  ownSrv = spawn(process.execPath, ['server/start.js'], {
    env: { ...spawnEnv,
      LEGACY_PIN: '1',
      SESSION_SECRET: 'smoke-routes-secret',
      DEMO_PASSWORD: PASSWORD,
    },
    stdio: 'ignore',
  });
  for (let i = 0; i < 40; i++) {
    try { if ((await fetch(`${BASE}/api/health`)).ok) break; } catch { /* waiting */ }
    await new Promise((r) => setTimeout(r, 200));
  }
}

async function req(p, opts = {}) {
  const res = await fetch(`${BASE}${p}`, opts);
  const text = await res.text();
  return { status: res.status, headers: res.headers, text };
}

try {
  // 1. All SPA page routes -> HTTP 200 HTML (requires built dist/)
  for (const page of ['/', '/demo', '/insights', '/evidence', '/officer', '/privacy', '/pitch', '/architecture', '/risks']) {
    const r = await req(page);
    const ct = r.headers.get('content-type') || '';
    check(`GET ${page} -> 200 HTML`, r.status === 200 && ct.includes('text/html') && r.text.includes('root'), `${r.status} ${ct}`);
  }

  // 1b. Refresh-on-deep-route: a path never seen at build time must still fall back to
  // index.html (SPA fallback), never 404.
  for (const deep of ['/insights/team/report', '/officer/queue/42', '/some/unknown/path']) {
    const r = await req(deep);
    const ct = r.headers.get('content-type') || '';
    check(`refresh deep route ${deep} -> 200 HTML (SPA fallback)`, r.status === 200 && ct.includes('text/html') && r.text.includes('root'), `${r.status} ${ct}`);
  }

  // 2. Public GET API routes called by the UI -> HTTP 200 JSON
  for (const apiPath of ['/api/health', '/api/clock', '/api/analytics', '/api/accountability', '/api/evidence', '/api/insights/series', '/api/map/points', '/api/demo/scenario/samples']) {
    const r = await req(apiPath);
    check(`GET ${apiPath} -> 200`, r.status === 200 && r.status < 500, `${r.status}`);
  }

  // 3. Public POST API routes called by the UI -> 200/201, no 5xx
  const cid = `smoke-routes-${Date.now()}`;
  const jsonHeaders = { 'Content-Type': 'application/json', 'x-client-id': cid };

  let r = await req('/api/geo/nearest', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ lat: 13.085, lng: 80.210 }) });
  check('POST /api/geo/nearest -> 200', r.status === 200, `${r.status}`);

  r = await req('/api/duplicates/check', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ category: 'POTHOLE', location_text: 'Anna Nagar' }) });
  check('POST /api/duplicates/check -> 200', r.status === 200, `${r.status}`);

  r = await req('/api/interpret', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ text: 'pothole in Adyar', lang: 'en', knownIds: [] }) });
  check('POST /api/interpret -> 200', r.status === 200, `${r.status}`);

  r = await req('/api/events', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ event: 'draft_shown', mode: 'typed', meta: { lang: 'en' } }) });
  check('POST /api/events -> 201', r.status === 201, `${r.status}`);

  r = await req('/api/complaints', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ category: 'POTHOLE', location_text: 'Smoke Route Nagar', severity: 'MEDIUM', original_text: 'pothole on Smoke Route Nagar', lang: 'en', input_mode: 'typed' }),
  });
  const created = JSON.parse(r.text || '{}');
  check('POST /api/complaints -> 201', r.status === 201 && /^CL-\d+$/.test(created.id || ''), `${r.status}`);

  r = await req(`/api/complaints?ids=${encodeURIComponent(created.id)}`);
  check('GET /api/complaints?ids= -> 200', r.status === 200, `${r.status}`);

  r = await req(`/api/complaints/${encodeURIComponent(created.id)}`);
  check('GET /api/complaints/:id -> 200', r.status === 200, `${r.status}`);

  r = await req(`/api/complaints/${encodeURIComponent(created.id)}/advance`, { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ days: 1 }) });
  check('POST /api/complaints/:id/advance -> 200', r.status === 200, `${r.status}`);

  r = await req(`/api/complaints/${encodeURIComponent(created.id)}/support`, { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ clientId: `${cid}-2` }) });
  check('POST /api/complaints/:id/support -> 200', r.status === 200, `${r.status}`);

  r = await req(`/api/complaints/${encodeURIComponent(created.id)}/resolve`, { method: 'POST', headers: jsonHeaders, body: '{}' });
  check('POST /api/complaints/:id/resolve -> 200', r.status === 200, `${r.status}`);

  r = await req(`/api/complaints/${encodeURIComponent(created.id)}/verify`, { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ fixed: true }) });
  check('POST /api/complaints/:id/verify -> 200', r.status === 200, `${r.status}`);

  // 4. Demo routes
  r = await req('/api/demo/advance', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ days: 1 }) });
  check('POST /api/demo/advance -> 200', r.status === 200, `${r.status}`);

  r = await req('/api/demo/reset', { method: 'POST', headers: jsonHeaders, body: '{}' });
  check('POST /api/demo/reset -> 200', r.status === 200, `${r.status}`);

  r = await req('/api/demo/scenario/start', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ lang: 'en' }) });
  const demoStart = JSON.parse(r.text || '{}');
  check('POST /api/demo/scenario/start -> 201', r.status === 201 && Boolean(demoStart.complaint?.id), `${r.status}`);

  r = await req('/api/demo/scenario/step', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ id: demoStart.complaint?.id, action: 'advance3' }) });
  check('POST /api/demo/scenario/step -> 200', r.status === 200, `${r.status}`);

  r = await req('/api/demo/scenario/reset', { method: 'POST', headers: jsonHeaders, body: '{}' });
  check('POST /api/demo/scenario/reset -> 200', r.status === 200, `${r.status}`);

  // 5. Officer API routes called by OfficerConsole.jsx
  r = await req('/api/officer/login', { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ username: 'admin', password: PASSWORD }) });
  const login = JSON.parse(r.text || '{}');
  check('POST /api/officer/login -> 200', r.status === 200 && Boolean(login.token), `${r.status}`);
  const authHdr = { Authorization: `Bearer ${login.token}`, 'Content-Type': 'application/json' };

  for (const officerGet of ['/api/officer/me', '/api/officer/complaints', '/api/officer/audit', '/api/officer/notifications', '/api/officer/export.csv']) {
    r = await req(officerGet, { headers: { Authorization: `Bearer ${login.token}` } });
    check(`GET ${officerGet} -> 200`, r.status === 200, `${r.status}`);
  }

  r = await req('/api/complaints', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify({ category: 'GARBAGE', location_text: 'Officer Ack Test', severity: 'LOW', original_text: 'garbage at Officer Ack Test', lang: 'en' }),
  });
  const c2 = JSON.parse(r.text || '{}');
  r = await req(`/api/officer/complaints/${encodeURIComponent(c2.id)}/ack`, { method: 'POST', headers: authHdr, body: '{}' });
  check('POST /api/officer/complaints/:id/ack -> 200', r.status === 200, `${r.status}`);
  r = await req(`/api/officer/complaints/${encodeURIComponent(c2.id)}/resolve`, { method: 'POST', headers: authHdr, body: JSON.stringify({ note: 'smoke resolved' }) });
  check('POST /api/officer/complaints/:id/resolve -> 200', r.status === 200, `${r.status}`);

  // 6. Privacy DELETE routes called by Privacy.jsx
  r = await req('/api/me/data', { method: 'DELETE', headers: jsonHeaders });
  check('DELETE /api/me/data (dry run) -> 200', r.status === 200, `${r.status}`);
  r = await req('/api/me/data?confirm=yes', { method: 'DELETE', headers: jsonHeaders });
  check('DELETE /api/me/data?confirm=yes -> 200', r.status === 200, `${r.status}`);
} finally {
  if (ownSrv) ownSrv.kill('SIGTERM');
  if (tmpDb) { try { fs.unlinkSync(tmpDb); } catch { /* ignore */ } }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
