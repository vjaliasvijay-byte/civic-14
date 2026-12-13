// Guided /demo judge scenario API tests across all 5 languages (en, hi, ta, kn, te).
// Verifies: start -> +3 days lazy escalation + outbox -> officer resolve -> resident not-fixed reopen -> reset,
// and proves non-demo (is_demo=0) and pre-seeded sample rows remain untouched.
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
  const port = 3982;
  BASE = `http://localhost:${port}`;
  tmpDb = path.join(os.tmpdir(), `cl-demo-${Date.now()}.db`);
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
  // Baseline sample count and one non-demo (real) complaint that must remain untouched.
  const beforeAnalytics = await call('/api/analytics');
  const initialSample = beforeAnalytics.body?.totals?.sample;

  const realCreate = await post('/api/complaints', {
    category: 'GARBAGE',
    location_text: 'Adyar',
    city: 'Chennai',
    severity: 'LOW',
    original_text: 'garbage in Adyar',
    lang: 'en',
  });
  const realId = realCreate.body?.id;
  check('baseline non-demo complaint created (is_demo=0)', realCreate.status === 201 && realCreate.body?.is_demo === 0 && /^CL-\d+$/.test(realId || ''), JSON.stringify(realCreate.body));

  const afterRealAnalytics = await call('/api/analytics');
  const initialReal = afterRealAnalytics.body?.totals?.real;

  // Step guard: /step must refuse non-demo complaints.
  const guardRes = await post('/api/demo/scenario/step', { id: realId, action: 'advance3' });
  check('scenario /step refuses non-demo complaint (403 NOT_DEMO_SCENARIO)', guardRes.status === 403 && guardRes.body?.error === 'NOT_DEMO_SCENARIO', JSON.stringify(guardRes));

  // Samples endpoint
  const samplesRes = await call('/api/demo/scenario/samples');
  check('GET /api/demo/scenario/samples returns all 5 languages', samplesRes.status === 200 && ['en', 'hi', 'ta', 'kn', 'te'].every((l) => Boolean(samplesRes.body?.samples?.[l])));

  // Run full lifecycle in all 5 languages
  for (const lang of ['en', 'hi', 'ta', 'kn', 'te']) {
    const startRes = await post('/api/demo/scenario/start', { lang });
    const c0 = startRes.body?.complaint;
    const id = c0?.id;
    check(`[${lang}] start creates is_demo=1 POTHOLE with deadline_reason`,
      startRes.status === 201 && startRes.body?.isDemo === true && c0?.is_demo === 1 && c0?.lang === lang &&
      c0?.category === 'POTHOLE' && c0?.severity === 'HIGH' && c0?.deadline_reason === 'near a school' &&
      c0?.current_level === 1 && c0?.status === 'OPEN',
      JSON.stringify(startRes.body));

    const escRes = await post('/api/demo/scenario/step', { id, action: 'advance3' });
    const c1 = escRes.body?.complaint;
    const notifs1 = escRes.body?.notifications || [];
    check(`[${lang}] step advance3 escalates lazily to level 4 and writes simulated outbox`,
      escRes.status === 200 && c1?.current_level === 4 && c1?.status === 'ESCALATED' &&
      (c1?.escalations || []).length === 3 && notifs1.some((n) => n.simulated === 1 && n.complaint_id === id),
      JSON.stringify({ lvl: c1?.current_level, st: c1?.status, esc: c1?.escalations?.length, notifs: notifs1.length }));

    const resRes = await post('/api/demo/scenario/step', { id, action: 'resolve' });
    const c2 = resRes.body?.complaint;
    check(`[${lang}] step resolve marks RESOLVED with note`,
      resRes.status === 200 && c2?.status === 'RESOLVED' && Boolean(c2?.resolution_note),
      JSON.stringify({ st: c2?.status, note: c2?.resolution_note }));

    const reoRes = await post('/api/demo/scenario/step', { id, action: 'not_fixed' });
    const c3 = reoRes.body?.complaint;
    const deadlineMs = new Date(c3?.level_deadline || 0).getTime();
    check(`[${lang}] step not_fixed reopens, increments reopen_count, and resets deadline`,
      reoRes.status === 200 && c3?.status === 'ESCALATED' && c3?.reopen_count === 1 &&
      c3?.resolved_at === null && c3?.verified === null && deadlineMs > Date.now(),
      JSON.stringify({ st: c3?.status, rc: c3?.reopen_count, dl: c3?.level_deadline }));

    const resetRes = await post('/api/demo/scenario/reset', {});
    const goneRes = await call(`/api/complaints/${id}`);
    check(`[${lang}] reset deletes scenario is_demo row (404 afterwards)`,
      resetRes.status === 200 && resetRes.body?.deleted >= 1 && goneRes.status === 404,
      JSON.stringify({ reset: resetRes.body, gone: goneRes.status }));
  }

  // Non-demo row and baseline sample rows must be completely untouched.
  const realCheck = await call(`/api/complaints/${realId}`);
  const endAnalytics = await call('/api/analytics');
  check('non-demo complaint untouched after all 5 scenario runs and resets',
    realCheck.status === 200 && realCheck.body?.status === 'OPEN' && realCheck.body?.current_level === 1 && realCheck.body?.is_demo === 0,
    JSON.stringify(realCheck.body));
  check('seeded sample count and real count unchanged after scenario reset',
    endAnalytics.body?.totals?.sample === initialSample && endAnalytics.body?.totals?.real === initialReal,
    JSON.stringify({ before: { initialSample, initialReal }, after: endAnalytics.body?.totals }));

  // Clock/demo reset (/api/demo/reset) also preserves real complaints and counts.
  const clockResetRes = await post('/api/demo/reset', {});
  const realAfterClockReset = await call(`/api/complaints/${realId}`);
  const afterClockAnalytics = await call('/api/analytics');
  check('POST /api/demo/reset preserves real complaint and totals',
    clockResetRes.status === 200 && realAfterClockReset.status === 200 &&
    realAfterClockReset.body?.is_demo === 0 && afterClockAnalytics.body?.totals?.real === initialReal,
    JSON.stringify({ status: clockResetRes.status, real: afterClockAnalytics.body?.totals?.real }));
} finally {
  if (ownSrv) ownSrv.kill('SIGTERM');
  if (tmpDb) { try { fs.unlinkSync(tmpDb); } catch { /* ignore */ } }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
