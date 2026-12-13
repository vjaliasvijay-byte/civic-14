// Integration test of the REAL hands-free loop (src/voice/handsFree.js) against a REAL server,
// with a scripted microphone/speaker. Proves the conversation logic; does NOT test browser
// speech recognition quality or a real voice (that needs a human with Chrome).
import { build } from 'esbuild';
import { spawn } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const port = 3800 + Math.floor(Math.random() * 100);
const BASE = `http://localhost:${port}`;
const dbFile = path.join(os.tmpdir(), `hf-${Date.now()}.db`);
const srv = spawn('node', ['server/index.js'], { env: { ...process.env, PORT: String(port), DB_PATH: dbFile, NODE_ENV: 'production', LEGACY_PIN: '1' }, stdio: 'ignore' });
for (let i = 0; i < 40; i++) { try { if ((await fetch(BASE + '/api/health')).ok) break; } catch { /* wait */ } await new Promise((r) => setTimeout(r, 250)); }

const out = path.join(os.tmpdir(), `hf-bundle-${Date.now()}.mjs`);
await build({
  entryPoints: ['src/voice/handsFree.js'], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'silent',
  define: { 'import.meta.env': JSON.stringify({ VITE_API_BASE: BASE }) },
  plugins: [{ name: 'alias', setup(b) {
    b.onResolve({ filter: /^(?:@\/voice|\.)\/voiceAdapter$/ }, () => ({ path: path.resolve('scripts/stubs/voiceAdapter.stub.js') }));
    b.onResolve({ filter: /^@\// }, (a) => {
      const base = path.resolve('src', a.path.slice(2));
      for (const ext of ['', '.js', '/index.js']) if (fs.existsSync(base + ext) && fs.statSync(base + ext).isFile()) return { path: base + ext };
      return null;
    });
  } }],
});
const { startHandsFree } = await import(pathToFileURL(out).href);

let pass = 0, fail = 0;
const check = (n, ok, x = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  -> ' + String(x).slice(0, 400)}`); };
const get = async (p, clientId = null) => (await fetch(BASE + p, { headers: clientId ? { 'x-client-id': clientId } : {} })).json();
const post = async (p, d, clientId = null) => (await fetch(BASE + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(clientId ? { 'x-client-id': clientId } : {}) }, body: JSON.stringify(d || {}) })).json();

function setMockDevice(clientId) {
  const store = { 'civicladder.clientId': clientId };
  globalThis.localStorage = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
  };
}

async function converse(script, ids = [], lang = 'en', opts = {}) {
  if (opts.clientId) setMockDevice(opts.clientId);
  else delete globalThis.localStorage;
  globalThis.__hf = { script: [...script], said: [], chimes: [], hasVoice: opts.hasVoice };
  const state = { drafts: [], registered: [], exit: null, phases: [], prompts: [] };
  await new Promise((resolve) => {
    startHandsFree({
      lang,
      onScreen: opts.onScreen,
      getIds: () => ids,
      onPhase: (p) => state.phases.push(p),
      onPrompt: (p) => state.prompts.push(p),
      onInterim: () => {}, onLog: () => {},
      onDraft: (d) => state.drafts.push(d),
      register: async (d) => {
        const c = await post('/api/complaints', { category: d.category, location_text: d.locationText, city: d.city || 'Chennai', severity: d.severity, original_text: d.rawText || 'x', lang, input_mode: 'handsfree', time_to_file_ms: 4000 }, opts.clientId || null);
        state.registered.push(c); return c;
      },
      onExit: (r) => { state.exit = r; resolve(); },
    });
  });
  state.said = globalThis.__hf.said;
  state.chimes = globalThis.__hf.chimes;
  return state;
}
const said = (s, re) => s.said.some((l) => re.test(l));

// A: happy path + duplicate warning
let s = await converse(['pothole on Anna Nagar 5th Street', 'confirm', 'stop']);
check('A: reads the draft back and warns about the nearby duplicate', said(s, /pothole at Anna Nagar 5th Street.*already reported/i), s.said.join(' | '));
check('A: "confirm" registers it as input_mode handsfree and speaks the ID', s.registered.length === 1 && s.registered[0].input_mode === 'handsfree' && said(s, /Registered\. Your complaint ID is C L 1 0 \d \d/), JSON.stringify(s.registered[0]));
check('A: "stop" leaves hands-free politely', s.exit === 'ended' && said(s, /leaving hands-free/i));

// B: missing location -> asks, then severity change, then confirm
s = await converse(['pothole', 'Guindy', 'make it urgent', 'confirm', 'stop']);
check('B: asks "Where is it?" when location is missing', said(s, /Where is it\?/));
const b = s.registered[0];
check('B: files with spoken location and changed severity', b && b.location_text === 'Guindy' && b.severity === 'HIGH', JSON.stringify(b));

// C: change category + location by voice, then cancel -> nothing filed
s = await converse(['garbage in Tambaram', 'change category to streetlight', 'change location to Adyar', 'cancel', 'stop']);
const last = s.drafts.filter(Boolean).pop();
check('C: category and location can be changed by voice', last && last.category === 'STREETLIGHT' && last.locationText === 'Adyar', JSON.stringify(last));
check('C: "cancel" files nothing', s.registered.length === 0 && said(s, /Cancelled/));

// D: non-Chennai city is kept
s = await converse(['pothole near Hebbal Bengaluru', 'yes', 'stop']);
check('D: files in the real city (Bengaluru), not Chennai', s.registered[0]?.city === 'Bengaluru' && /Hebbal/.test(s.registered[0]?.location_text), JSON.stringify(s.registered[0]));

// E: "add my voice" supports the existing complaint instead of filing a new one
const before = (await get('/api/complaints/CL-1001')).support_count || 0;
s = await converse(['pothole on Anna Nagar 5th Street', 'add my voice', 'stop']);
const after = (await get('/api/complaints/CL-1001')).support_count;
check('E: "add my voice" raises support on the duplicate and files nothing new', s.registered.length === 0 && after === before + 1, `${before}->${after}`);

// F: asked "was it fixed?" at start when something is resolved and unconfirmed
const f = await post('/api/complaints', { category: 'GARBAGE', location_text: 'Verify Lane', city: 'Chennai', severity: 'LOW', original_text: 'garbage', lang: 'en' });
await fetch(`${BASE}/api/officer/complaints/${f.id}/resolve`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-officer-pin': '2026' }, body: JSON.stringify({ note: 'cleared' }) });
s = await converse(['no it is still there', 'stop'], [f.id]);
const fv = await get(`/api/complaints/${f.id}`);
check('F: asks "Was it fixed?" and "no" reopens it by voice', said(s, /Was it fixed/) && fv.status !== 'RESOLVED' && fv.reopen_count === 1, JSON.stringify({ st: fv.status, rc: fv.reopen_count }));

// G: list by voice
s = await converse(['list my complaints', 'stop'], [f.id, 'CL-1001']);
check('G: "list my complaints" reads them out', said(s, /You have 2 complaints/), s.said.join(' | '));

// H: gibberish never crashes; silence x3 hands control back to taps
s = await converse(['banana banana', 'pothole in Mylapore', 'blah', 'stop']);
check('H: gibberish gets a helpful reprompt, loop survives', said(s, /Say confirm to file it|I can report/) && s.exit === 'ended');
s = await converse(['<silence>', '<silence>', '<silence>']);
check('H: three silences switch back to tap mode', s.exit === 'ended' && said(s, /tap mode/i), s.said.join(' | '));

// I: Tamil conversation (scripted Tamil text through the REAL loop + server).
// Text-level only: proves the Tamil command pack, prompts and i18n wiring end to end.
// It does NOT prove real Tamil speech recognition works — that needs a human + device.
s = await converse([
  'அண்ணா நகர் 5வது தெருவில் குழி',   // file: pothole in Anna Nagar 5th Street (Tamil)
  'உறுதி',                              // confirm
  'நிறுத்து',                            // stop/exit
], [], 'ta');
check('I: Tamil file+confirm registers it', s.registered.length === 1 && s.registered[0].category === 'POTHOLE', JSON.stringify(s.registered[0]));
check('I: Tamil prompts are spoken (welcome, confirm hint)', said(s, /கையில்லாமல் பேசும்/) && said(s, /உறுதி/), s.said.join(' | '));
check('I: Tamil exit word leaves hands-free', s.exit === 'ended' && said(s, /வெளியேறுகிறேன்/), s.said.join(' | '));

// J: Tanglish confirm + Tamil cancel mid-flow
s = await converse(['kuppai in Adyar', 'seri', 'stop'], [], 'ta');
check('J: Tanglish "seri" confirms', s.registered.length === 1 && s.registered[0].category === 'GARBAGE', JSON.stringify(s.registered[0]));
s = await converse(['வேளச்சேரியில் குப்பை', 'ரத்து', 'நிறுத்து'], [], 'ta');
check('J: Tamil "ரத்து" cancels the draft', s.registered.length === 0 && said(s, /ரத்து செய்யப்பட்டது/), s.said.join(' | '));

// K: low-confidence category -> clarifying question -> bare-category answer -> location ask
s = await converse(['there is a road problem', 'garbage', 'Guindy', 'confirm', 'stop']);
check('K: low-confidence report asks "pothole, garbage or streetlight?"', said(s, /Is it a pothole, garbage or a streetlight problem\?/), s.said.join(' | '));
check('K: bare-category answer "garbage" completes the draft and asks for the place', said(s, /Got it, a garbage problem\. Where is it\?/), s.said.join(' | '));
check('K: files GARBAGE at the spoken place after clarify', s.registered.length === 1 && s.registered[0].category === 'GARBAGE' && s.registered[0].location_text === 'Guindy', JSON.stringify(s.registered[0]));

// L: two problems in one sentence -> first filed, then a separate confirmation for the second
s = await converse(['pothole and garbage on Anna Nagar 5th Street', 'confirm', 'confirm', 'confirm', 'stop']);
check('L: reads back the first problem and mentions the second', said(s, /You also mentioned garbage problem/), s.said.join(' | '));
check('L: offers to file the second problem at the same location', said(s, /Shall I file the garbage problem too/), s.said.join(' | '));
check('L: "confirm" answers the offer and reads the second draft back', said(s, /garbage problem at Anna Nagar 5th Street/), s.said.join(' | '));
check('L: each complaint is confirmed and registered separately (2 filings)', s.registered.length === 2 && s.registered[0].category === 'POTHOLE' && s.registered[1].category === 'GARBAGE' && s.registered[1].location_text === s.registered[0].location_text, JSON.stringify(s.registered.map((c) => ({ c: c.category, l: c.location_text }))));

// M: multi-issue offer declined -> nothing extra filed
s = await converse(['pothole and garbage in Adyar', 'confirm', 'no', 'stop']);
check('M: declining the offer files only the first complaint', s.registered.length === 1 && s.registered[0].category === 'POTHOLE' && said(s, /Tell me another problem/), JSON.stringify(s.registered.map((c) => c.category)));

// N: Hindi full conversation (scripted Devanagari text -> real server + i18n prompts)
s = await converse([
  'अन्ना नगर 5वीं गली में बड़ा गड्ढा है',
  'हाँ',
  'रुकें',
], [], 'hi');
check('N: Hindi file+confirm registers POTHOLE (HIGH)', s.registered.length === 1 && s.registered[0].category === 'POTHOLE' && s.registered[0].severity === 'HIGH', JSON.stringify(s.registered[0]));
check('N: Hindi prompts spoken with Devanagari ID and exit', said(s, /हैंड्स-फ़्री चालू/) && said(s, /सी एल/) && s.exit === 'ended' && said(s, /हैंड्स-फ़्री बंद/), s.said.join(' | '));

// O: Kannada full conversation in on-screen prompt mode (no TTS voice -> chime + prompt text)
s = await converse([
  'ಅಡ್ಯಾರ್ ಬಸ್ ನಿಲ್ದಾಣದಲ್ಲಿ ಕಸ ಇದೆ',
  'ಹೌದು',
  'ನಿಲ್ಲಿಸು',
], [], 'kn', { hasVoice: () => false });
check('O: Kannada on-screen mode registers GARBAGE', s.registered.length === 1 && s.registered[0].category === 'GARBAGE', JSON.stringify(s.registered[0]));
check('O: on-screen mode uses prompt phase + chime instead of TTS', s.said.length === 0 && s.chimes.length >= 3 && s.phases.includes('prompt') && !s.phases.includes('speaking') && s.prompts.some((p) => /ಸಿ ಎಲ್/.test(p)) && s.exit === 'ended', JSON.stringify({ said: s.said.length, chimes: s.chimes.length, phases: s.phases }));

// P: Telugu full conversation
s = await converse([
  'టి నగర్‌లో వీధి దీపం వెలగడం లేదు',
  'అవును',
  'ఆపు',
], [], 'te');
check('P: Telugu file+confirm registers STREETLIGHT', s.registered.length === 1 && s.registered[0].category === 'STREETLIGHT', JSON.stringify(s.registered[0]));
check('P: Telugu prompts spoken with Telugu ID and exit', said(s, /హ్యాండ్స్-ఫ్రీ ఆన్‌లో/) && said(s, /సి ఎల్/) && s.exit === 'ended' && said(s, /బయటకు వస్తున్నాను/), s.said.join(' | '));

// Q: script detection mismatch + extended event modes (full / on-screen / typed)
const mismatch = await post('/api/interpret', { text: 'अड्यार में कचरा है', lang: 'en', knownIds: [] });
check('Q: server returns detectedScript + detectedLang when script differs from UI lang', mismatch.detectedScript === 'devanagari' && mismatch.detectedLang === 'hi' && mismatch.draft?.category === 'GARBAGE', JSON.stringify(mismatch));
const evFull = await fetch(`${BASE}/api/events`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event: 'handsfree_started', mode: 'full', meta: { lang: 'hi' } }) });
const evScreen = await fetch(`${BASE}/api/events`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event: 'draft_shown', mode: 'on-screen', meta: { lang: 'kn' } }) });
const evSwitch = await fetch(`${BASE}/api/events`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event: 'lang_switched', mode: 'typed', meta: { from: 'en', to: 'hi' } }) });
check('Q: usage events accept full, on-screen, typed modes and new events', evFull.status === 201 && evScreen.status === 201 && evSwitch.status === 201, `${evFull.status}/${evScreen.status}/${evSwitch.status}`);

// R: device-scoped status without ID (`x-client-id`), multi-complaint count + next/list in all 5 languages
const devA = 'device-alpha-test';
const devB = 'device-beta-test';
const cA1 = await post('/api/complaints', { category: 'POTHOLE', location_text: 'Adyar', severity: 'HIGH', original_text: 'pothole in Adyar', lang: 'en', input_mode: 'voice' }, devA);
const cA2 = await post('/api/complaints', { category: 'GARBAGE', location_text: 'Guindy', severity: 'MEDIUM', original_text: 'garbage in Guindy', lang: 'en', input_mode: 'voice' }, devA);
const cB1 = await post('/api/complaints', { category: 'STREETLIGHT', location_text: 'T Nagar', severity: 'LOW', original_text: 'streetlight in T Nagar', lang: 'en', input_mode: 'voice' }, devB);
const stEmpty = await post('/api/interpret', { text: 'what is the status of my complaint', lang: 'en', knownIds: [] }, 'device-empty-none');
check('R: empty device asks for ID when checking status without ID', stEmpty.intent === 'status' && stEmpty.needId === true && stEmpty.deviceCount === 0, JSON.stringify(stEmpty));
const stB = await post('/api/interpret', { text: 'what is the status of my complaint', lang: 'en', knownIds: [] }, devB);
check('R: device B only sees its own complaint', stB.complaint?.id === cB1.id && stB.deviceCount === 1, JSON.stringify(stB));
const stA_en = await post('/api/interpret', { text: 'what is the status of my complaint', lang: 'en', knownIds: [] }, devA);
check('R: device A sees its latest complaint, count=2, and next/list offer', stA_en.complaint?.id === cA2.id && stA_en.deviceCount === 2 && /2 complaints on this device.*next.*list/i.test(stA_en.spokenReply), JSON.stringify(stA_en));
const statusByLang = [
  ['hi', 'मेरी शिकायत की स्थिति क्या है', /इस डिवाइस पर आपकी 2 शिकायतें/],
  ['ta', 'என் புகாரின் நிலை என்ன', /இந்த சாதனத்தில் உங்களுக்கு 2 புகார்கள்/],
  ['kn', 'ನನ್ನ ದೂರಿನ ಸ್ಥಿತಿ ಏನು', /ಈ ಸಾಧನದಲ್ಲಿ ನಿಮ್ಮ 2 ದೂರುಗಳಿವೆ/],
  ['te', 'నా ఫిర్యాదు స్థితి ఏమిటి', /ఈ పరికరంలో మీకు 2 ఫిర్యాదులు/],
];
for (const [l, q, re] of statusByLang) {
  const r = await post('/api/interpret', { text: q, lang: l, knownIds: [] }, devA);
  check(`R (${l}): device status reads latest + mentions 2 complaints & next/list`, r.intent === 'status' && r.complaint?.id === cA2.id && re.test(r.spokenReply), JSON.stringify(r));
}
s = await converse(['what is the status of my complaint', 'next', 'stop'], [], 'en', { clientId: devA });
check('R: hands-free "next" cycles to second complaint on this device', said(s, new RegExp(cA2.id.slice(-4).split('').join(' '))) && said(s, new RegExp(cA1.id.slice(-4).split('').join(' '))), s.said.join(' | '));
delete globalThis.localStorage;

// S: place disambiguation ("Did you mean X or Y?") using docs/accuracy-v2.json
const accV2 = JSON.parse(fs.readFileSync('docs/accuracy-v2.json', 'utf8'));
for (const tc of accV2.disambiguationPhrases) {
  const r1 = await post('/api/interpret', { text: tc.text, lang: tc.lang, knownIds: [] });
  if (tc.expectedClarify === 'location') {
    const r2 = await post('/api/interpret', {
      text: tc.reply, lang: tc.lang, knownIds: [],
      context: { state: 'clarify_location', options: r1.options, category: r1.draft?.category, city: r1.draft?.city, severity: r1.draft?.severity },
    });
    const okOpt = tc.expectedOptions.every((o) => (r1.options || []).includes(o));
    check(`S (v2): "${tc.text}" -> Did you mean X or Y? -> "${tc.reply}" resolves to ${tc.expectedResolved}`,
      r1.intent === 'clarify' && r1.clarify === 'location' && /Did you mean/i.test(r1.spokenReply) && okOpt && r2.intent === 'file' && r2.draft?.locationText === tc.expectedResolved,
      JSON.stringify({ r1, r2 }));
  } else {
    check(`S (v2): exact place "${tc.text}" does not trigger clarify`,
      r1.intent === 'file' && !(r1.placeCandidates || []).length && r1.draft?.locationText === tc.expectedResolved,
      JSON.stringify(r1));
  }
}
s = await converse(['pothole in Madavakkam', 'first', 'confirm', 'stop'], [], 'en');
check('S: hands-free asks "Did you mean ...?" and files chosen option by voice', said(s, /Did you mean Medavakkam or Madipakkam\?/) && s.registered.length === 1 && s.registered[0].location_text === 'Medavakkam', s.said.join(' | '));

// T: core_step logging & Insights analytics (sample data excluded)
const beforeSeries = await get('/api/insights/series');
const beforeCs = beforeSeries.coreSteps;
await post('/api/events', { event: 'core_step', mode: 'voice', meta: { step: 'file', channel: 'voice', is_demo: false, lang: 'en' } }, 'dev-t-1');
await post('/api/events', { event: 'core_step', mode: 'tap', meta: { step: 'confirm', channel: 'tap', is_demo: false, lang: 'en' } }, 'dev-t-2');
await post('/api/events', { event: 'core_step', mode: 'voice', meta: { step: 'correct', channel: 'voice', is_demo: true, lang: 'en' } }, 'dev-t-3'); // excluded sample!
const seriesRes = await get('/api/insights/series');
const cs = seriesRes.coreSteps;
check('T: /api/insights/series tracks coreSteps excluding is_demo events', cs && cs.sampleExcluded === true && cs.n === beforeCs.n + 2 && cs.tap === beforeCs.tap + 1 && cs.byStep.correct.voice === beforeCs.byStep.correct.voice, JSON.stringify({ beforeCs, cs }));

// U: distinct spoken & visible recovery i18n keys across all 5 languages
for (const l of ['en', 'hi', 'ta', 'kn', 'te']) {
  const dict = JSON.parse(fs.readFileSync(`src/i18n/${l}.json`, 'utf8'));
  const okKeys = dict.micDeniedSpoken && dict.noSpeechSpoken && dict.voiceNetworkSpoken && dict.voiceNetworkError && dict.readAloud && dict.statusSpoken && dict.didYouMeanPlace && dict.insights?.coreStepsLine;
  check(`U (${l}): recovery, read-aloud, disambiguation and coreSteps i18n keys exist`, Boolean(okKeys), l);
}

srv.kill(); try { fs.unlinkSync(dbFile); fs.unlinkSync(out); } catch { /* ignore */ }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
