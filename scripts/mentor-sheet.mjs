// Mentor sheet (Batch 7): automated pass/fail for the "off-script" behaviours a
// mentor would try when the demo does not go to plan. Each check names the scenario.
// Run via scripts/run-all.mjs (BASE_URL provided) or against a dev server on :3000.
const BASE = process.env.BASE_URL || 'http://localhost:3000';
let pass = 0, fail = 0;
const check = (name, ok, extra = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + String(extra).slice(0, 300)}`); };

const call = async (path, opts = {}) => {
  const res = await fetch(BASE + path, { headers: { 'Content-Type': 'application/json' }, ...opts });
  const text = await res.text();
  let body = null; try { body = JSON.parse(text); } catch { /* not json */ }
  return { status: res.status, body, headers: res.headers };
};
const post = (path, data, headers = {}) => call(path, { method: 'POST', body: JSON.stringify(data || {}), headers: { 'Content-Type': 'application/json', ...headers } });
const interp = (text, lang = 'en', knownIds = [], context) => post('/api/interpret', { text, lang, knownIds, ...(context ? { context } : {}) });

// ---- 1. refresh mid-flow: a draft that was never confirmed files nothing ----
{
  const before = (await call('/api/analytics')).body?.totals?.all ?? 0;
  await interp('pothole on Anna Nagar 5th Street');   // draft shown
  // "refresh" = the client simply never calls /api/complaints; nothing is filed.
  const after = (await call('/api/analytics')).body?.totals?.all ?? 0;
  check('refresh mid-flow: an unconfirmed draft files nothing', after === before, `${before} -> ${after}`);
}

// ---- 2. offline queue then reconnect: request_id replay, no duplicate ----
{
  const reqId = 'mentor-' + Date.now();
  const payload = { category: 'POTHOLE', location_text: 'Queue Test Street', severity: 'MEDIUM', original_text: 'pothole queue', lang: 'en', request_id: reqId };
  const first = await post('/api/complaints', payload);
  const replay = await post('/api/complaints', payload);
  check('offline queue reconnect: retry with the same request_id replays, no duplicate', first.status === 201 && replay.status === 200 && replay.body?.id === first.body?.id && replay.body?.replay === true, JSON.stringify({ first: first.body?.id, replay: replay.body?.id, r: replay.body?.replay }));
  await post(`/api/complaints/${first.body?.id}/resolve`, {});
}

// ---- 3. silence fallback: empty speech -> clear question, not a crash ----
{
  const r = await interp('   ');
  check('silence fallback: blank text gets a clear JSON reply (EMPTY_TEXT), never a 5xx', r.status < 500 && r.body?.error === 'EMPTY_TEXT', JSON.stringify(r.body).slice(0, 150));
}

// ---- 4. status without an ID -> the app asks for the ID ----
{
  const r = await interp('status of my complaint');
  check('status without an ID: asked for the ID', r.body?.needId === true, JSON.stringify(r.body).slice(0, 150));
}

// ---- 5. 30 complaints at once (per-device burst) ----
{
  const cid = 'mentor-burst-' + Date.now();
  const results = await Promise.all(Array.from({ length: 30 }, (_, i) => post('/api/complaints', { category: i % 2 ? 'GARBAGE' : 'POTHOLE', location_text: `Burst Street ${i}`, severity: 'LOW', original_text: `burst ${i}`, lang: 'en' }, { 'x-client-id': cid })));
  const created = results.filter((r) => r.status === 201).length;
  const limited = results.filter((r) => r.status === 429).length;
  const bad = results.filter((r) => r.status >= 500).length;
  check('30 complaints at once: no 5xx, limit or replay answers only', bad === 0 && created + limited === 30, JSON.stringify({ created, limited, bad }));
  check('30 complaints at once: burst is capped (some 429)', limited > 0, `created=${created} limited=${limited}`);
}

// ---- 6. non-Chennai place kept, not rewritten to Chennai ----
{
  const r = await interp('pothole near Hebbal Bengaluru');
  check('non-Chennai place: draft keeps Bengaluru', r.body?.draft?.city === 'Bengaluru' || /Bengaluru|Hebbal/.test(r.body?.draft?.locationText || ''), JSON.stringify(r.body?.draft));
}

// ---- 7. garbage input: gibberish, emoji soup, 5000 chars ----
{
  let r = await interp('asdf qwerty banana phone');
  check('garbage: gibberish gets a clean JSON reply (unknown or EMPTY_TEXT), never 5xx', r.status < 500 && (r.body?.intent === 'unknown' || r.body?.error === 'EMPTY_TEXT'), JSON.stringify(r.body).slice(0, 120));
  r = await interp('🕳️🗑️💡🚧👋🎃 udhf ss99 !@#');
  check('garbage: emoji soup gets a clean JSON reply, never 5xx', r.status < 500 && (r.body?.intent === 'unknown' || r.body?.error === 'EMPTY_TEXT'), JSON.stringify(r.body).slice(0, 120));
  r = await interp('x'.repeat(5000));
  check('garbage: 5000-char text answered without a crash', r.status < 500, String(r.status));
}

// ---- 8. double submit: same request twice -> one complaint, second is a replay or 409 ----
{
  const payload = { category: 'GARBAGE', location_text: 'Double Submit Street', severity: 'LOW', original_text: 'double', lang: 'en', request_id: 'mentor-dbl-' + Date.now() };
  const a = await Promise.all([post('/api/complaints', payload), post('/api/complaints', payload)]);
  const ids = a.map((r) => r.body?.id);
  const statuses = a.map((r) => r.status).sort();
  check('double submit: same id both times (replay), never two rows', ids[0] === ids[1] && statuses[0] === 200 && statuses[1] === 201, JSON.stringify({ ids, statuses }));
  await post(`/api/complaints/${ids[0]}/resolve`, {});
}

// ---- 9. unsupported-language browser: no SpeechRecognition and/or no TTS voice ----
{
  const prevWin = globalThis.window;
  globalThis.window = {
    speechSynthesis: {
      getVoices: () => [{ lang: 'en-US', name: 'English Only' }],
      cancel: () => {},
      speak: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
    },
  };
  const { recognitionSupported, hasVoice, speak, listen } = await import('../src/voice/voiceAdapter.js');
  const recMissing = !recognitionSupported('kn') && !recognitionSupported('en');
  const ttsMissingKn = !hasVoice('kn');
  const ttsSpokeWrong = speak('ನಮಸ್ಕಾರ', 'kn') !== false;
  let listenErr = null;
  listen({ lang: 'kn', onError: (e) => { listenErr = e; } });

  const fbEv = await post('/api/events', { event: 'fallback_to_typed', mode: 'typed', meta: { lang: 'kn', reason: 'recognition_missing' } });
  const osEv = await post('/api/events', { event: 'handsfree_started', mode: 'on-screen', meta: { lang: 'kn' } });
  const typedKn = await interp('ಕೋರಮಂಗಲ ಬೆಂಗಳೂರು ನಲ್ಲಿ ಗುಂಡಿ ಇದೆ', 'kn');
  if (prevWin === undefined) delete globalThis.window;
  else globalThis.window = prevWin;

  check('unsupported browser (no SpeechRecognition): recognitionSupported=false, listen emits unsupported, typed fallback works',
    recMissing && listenErr === 'unsupported' && fbEv.status === 201 && typedKn.body?.intent === 'file' && typedKn.body?.draft?.category === 'POTHOLE',
    JSON.stringify({ recMissing, listenErr, fb: fbEv.status, intent: typedKn.body?.intent }));
  check('unsupported TTS voice (kn): hasVoice(kn)=false, speak returns false (no gibberish TTS), on-screen event logged',
    ttsMissingKn && !ttsSpokeWrong && osEv.status === 201,
    JSON.stringify({ ttsMissingKn, ttsSpokeWrong, os: osEv.status }));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
