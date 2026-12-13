// Multilingual NLP test for Hindi (hi), Kannada (kn), and Telugu (te) + script detection.
// Tests typed transcripts only (native script, romanised, mixed-script) through the real
// extract() and parseCommand() parsers. Speech recognition accuracy is NOT measured.
// Writes per-language accuracy with n to docs/accuracy-multilang.json.
import fs from 'node:fs';
import { detectScript } from '../server/nlp/script.js';
import { extract, getPack } from '../server/nlp/extract.js';
import { parseCommand } from '../server/nlp/commands.js';

let pass = 0;
let fail = 0;
const check = (name, ok, extra = '') => {
  if (ok) pass++;
  else fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + String(extra).slice(0, 300)}`);
};

// 1. Script detection
const scriptCases = [
  ['अन्ना नगर में गड्ढा है', 'devanagari'],
  ['ಅಣ್ಣಾ ನಗರದಲ್ಲಿ ಗುಂಡಿ ಇದೆ', 'kannada'],
  ['అన్నా నగర్‌లో గుంత ఉంది', 'telugu'],
  ['அண்ணா நகரில் குழி', 'tamil'],
  ['pothole in Anna Nagar', 'latin'],
  ['Anna Nagar 5th Street में गड्ढा है', 'latin'],
  ['', null],
];
for (const [text, want] of scriptCases) {
  const got = detectScript(text);
  check(`detectScript("${text}") === ${want}`, got === want, `got=${got}`);
}

// Script-first routing: Hindi/Kannada/Telugu script works even when request lang is 'en'.
check('script-first extract: Devanagari with lang=en', extract('अड्यार में कचरा है', 'en', []).category === 'GARBAGE');
check('script-first extract: Kannada with lang=en', extract('ಅಡ್ಯಾರ್ ನಲ್ಲಿ ಗುಂಡಿ ಇದೆ', 'en', []).category === 'POTHOLE');
check('script-first extract: Telugu with lang=en', extract('అడయార్ లో వీధి దీపం వెలగడం లేదు', 'en', []).category === 'STREETLIGHT');
check('script-first command: Devanagari confirm with lang=en', parseCommand(['हाँ'], { state: 'confirm' }, 'en')?.type === 'confirm');
check('script-first command: Kannada cancel with lang=en', parseCommand(['ಬೇಡ'], { state: 'confirm' }, 'en')?.type === 'cancel');
check('script-first command: Telugu fixed with lang=en', parseCommand(['సరిపోయింది'], { state: 'verify' }, 'en')?.type === 'fixed');

// 2. Typed extraction sets (>= 12 phrases per new language)
const EXTRACT_CASES = {
  hi: [
    ['अन्ना नगर 5वीं गली में बड़ा गड्ढा है', 'POTHOLE', 'अन्ना नगर', { sev: 'HIGH' }],
    ['अड्यार बस स्टॉप के पास कचरा पड़ा है', 'GARBAGE', 'अड्यार', {}],
    ['टी नगर में स्ट्रीट लाइट बंद है', 'STREETLIGHT', 'टी नगर', {}],
    ['वेलाचेरी में सड़क टूटी है', 'POTHOLE', 'वेलाचेरी', {}],
    ['मायलापुर में गंदगी फैली है', 'GARBAGE', 'मायलापुर', {}],
    ['तांबरम में बत्ती नहीं जल रही', 'STREETLIGHT', 'तांबरम', {}],
    ['गिंडी में छोटा गड्ढा है', 'POTHOLE', 'गिंडी', { sev: 'LOW' }],
    ['इंदिरानगर बेंगलुरु में गड्ढा है', 'POTHOLE', 'इंदिरानगर', { city: 'Bengaluru' }],
    ['Anna Nagar 5th Street में गड्ढा है', 'POTHOLE', 'anna nagar', {}],
    ['Velachery Main Road में कचरा है', 'GARBAGE', 'velachery', { sev: 'HIGH' }],
    ['Adyar mein gaddha hai', 'POTHOLE', 'adyar', {}],
    ['T Nagar mein sadak tooti hai', 'POTHOLE', 't nagar', {}],
    ['Koramangala mein kachra hai', 'GARBAGE', 'koramangala', {}],
    ['Porur mein batti band hai', 'STREETLIGHT', 'porur', {}],
    ['मेरी शिकायत की स्थिति क्या है', null, null, { intent: 'status' }],
    ['सी एल एक शून्य शून्य तीन स्थिति', null, null, { intent: 'status', spokenId: 'CL-1003' }],
    ['नमस्ते कैसे हैं आप', null, null, { intent: 'unknown' }],
  ],
  kn: [
    ['ಅಣ್ಣಾ ನಗರ 5ನೇ ಬೀದಿಯಲ್ಲಿ ದೊಡ್ಡ ಗುಂಡಿ ಇದೆ', 'POTHOLE', 'ಅಣ್ಣಾ ನಗರ', { sev: 'HIGH' }],
    ['ಅಡ್ಯಾರ್ ಬಸ್ ನಿಲ್ದಾಣದಲ್ಲಿ ಕಸ ಇದೆ', 'GARBAGE', 'ಅಡ್ಯಾರ್', {}],
    ['ಟಿ ನಗರದಲ್ಲಿ ಬೀದಿ ದೀಪ ಕೆಲಸ ಮಾಡುತ್ತಿಲ್ಲ', 'STREETLIGHT', 'ಟಿ ನಗರ', {}],
    ['ವೇಲಾಚೇರಿಯಲ್ಲಿ ರಸ್ತೆ ಗುಂಡಿ ಇದೆ', 'POTHOLE', 'ವೇಲಾಚೇರಿ', {}],
    ['ಮೈಲಾಪುರದಲ್ಲಿ ಕಸದ ರಾಶಿ ಇದೆ', 'GARBAGE', 'ಮೈಲಾಪುರ', {}],
    ['ತಾಂಬರಂನಲ್ಲಿ ದೀಪ ಉರಿಯುತ್ತಿಲ್ಲ', 'STREETLIGHT', 'ತಾಂಬರಂ', {}],
    ['ಗಿಂಡಿಯಲ್ಲಿ ಚಿಕ್ಕ ಗುಂಡಿ ಇದೆ', 'POTHOLE', 'ಗಿಂಡಿ', { sev: 'LOW' }],
    ['ಕೋರಮಂಗಲ ಬೆಂಗಳೂರು ನಲ್ಲಿ ಗುಂಡಿ ಇದೆ', 'POTHOLE', 'ಕೋರಮಂಗಲ', { city: 'Bengaluru' }],
    ['Indiranagar ನಲ್ಲಿ ಕಸ ಇದೆ', 'GARBAGE', 'indiranagar', {}],
    ['Velachery Main Road ನಲ್ಲಿ ಬೀದಿ ದೀಪ ಇಲ್ಲ', 'STREETLIGHT', 'velachery', { sev: 'HIGH' }],
    ['Adyar nalli gundi ide', 'POTHOLE', 'adyar', {}],
    ['Mylapore dalli kasa ide', 'GARBAGE', 'mylapore', {}],
    ['T Nagar nalli beedi deepa illa', 'STREETLIGHT', 't nagar', {}],
    ['ನನ್ನ ದೂರಿನ ಸ್ಥಿತಿ ಏನು', null, null, { intent: 'status' }],
    ['ಸಿ ಎಲ್ ಒಂದು ಸೊನ್ನೆ ಸೊನ್ನೆ ಎರಡು ಸ್ಥಿತಿ', null, null, { intent: 'status', spokenId: 'CL-1002' }],
    ['ನಮಸ್ಕಾರ ಹೇಗಿದ್ದೀರಿ', null, null, { intent: 'unknown' }],
  ],
  te: [
    ['అన్నా నగర్ 5వ వీధిలో పెద్ద గుంత ఉంది', 'POTHOLE', 'అన్నా నగర్', { sev: 'HIGH' }],
    ['అడయార్ బస్ స్టాప్ వద్ద చెత్త ఉంది', 'GARBAGE', 'అడయార్', {}],
    ['టి నగర్‌లో వీధి దీపం వెలగడం లేదు', 'STREETLIGHT', 'టి ನగర్' === 'టి నగర్' ? 'టి నగర్' : 'టి నగర్', {}],
    ['వేలాచేరిలో రోడ్డు గుంత ఉంది', 'POTHOLE', 'వేలాచేరి', {}],
    ['మైలాపూర్‌లో చెత్త కుప్ప ఉంది', 'GARBAGE', 'మైలాపూర్', {}],
    ['తాంబరంలో లైట్ వెలగడం లేదు', 'STREETLIGHT', 'తాంబరం', {}],
    ['గిండిలో చిన్న గుంత ఉంది', 'POTHOLE', 'గిండి', { sev: 'LOW' }],
    ['బంజారా హిల్స్ హైదరాబాద్ లో గుంత ఉంది', 'POTHOLE', 'బంజారా హిల్స్', { city: 'Hyderabad' }],
    ['Madhapur లో చెత్త ఉంది', 'GARBAGE', 'madhapur', {}],
    ['Velachery Main Road లో వీధి దీపం లేదు', 'STREETLIGHT', 'velachery', { sev: 'HIGH' }],
    ['Adyar lo guntha undi', 'POTHOLE', 'adyar', {}],
    ['Mylapore lo chetta undi', 'GARBAGE', 'mylapore', {}],
    ['T Nagar lo veedhi deepam pani cheyatledu', 'STREETLIGHT', 't nagar', {}],
    ['నా ఫిర్యాదు స్థితి ఏమిటి', null, null, { intent: 'status' }],
    ['సి ఎల్ ఒకటి సున్నా సున్నా నాలుగు స్థితి', null, null, { intent: 'status', spokenId: 'CL-1004' }],
    ['నమస్కారం ఎలా ఉన్నారు', null, null, { intent: 'unknown' }],
  ],
};

// Fix typo in te case 3 expected string to clean Telugu 'టి నగర్'
EXTRACT_CASES.te[2][2] = 'టి నగర్';

// 3. Command phrases (native + romanised) per new language
const COMMAND_CASES = {
  hi: [
    ['confirm', 'हाँ', { type: 'confirm' }],
    ['confirm', 'ठीक है', { type: 'confirm' }],
    ['confirm', 'haan', { type: 'confirm' }],
    ['confirm', 'theek hai', { type: 'confirm' }],
    ['confirm', 'नहीं', { type: 'cancel' }],
    ['confirm', 'रद्द', { type: 'cancel' }],
    ['confirm', 'nahi', { type: 'cancel' }],
    ['confirm', 'radd', { type: 'cancel' }],
    ['confirm', 'रुकें', { type: 'cancel' }],
    ['confirm', 'दोबारा बोलो', { type: 'repeat' }],
    ['confirm', 'dobara bolo', { type: 'repeat' }],
    ['verify', 'ठीक हो गया', { type: 'fixed', value: true }],
    ['verify', 'नहीं हुआ', { type: 'fixed', value: false }],
    ['verify', 'theek nahi hua', { type: 'fixed', value: false }],
    ['idle', 'मेरी शिकायतें', { type: 'list' }],
    ['idle', 'मेरी शिकायत की स्थिति', { type: 'status_last' }],
    ['confirm', 'गंभीरता ज्यादा', { type: 'set_severity', value: 'HIGH' }],
    ['confirm', 'कम', { type: 'set_severity', value: 'LOW' }],
    ['need_location', 'मेरा स्थान उपयोग करें', { type: 'use_my_location' }],
    ['need_location', 'रद्द', { type: 'cancel' }],
  ],
  kn: [
    ['confirm', 'ಹೌದು', { type: 'confirm' }],
    ['confirm', 'ಸರಿ', { type: 'confirm' }],
    ['confirm', 'houdu', { type: 'confirm' }],
    ['confirm', 'sari', { type: 'confirm' }],
    ['confirm', 'ಇಲ್ಲ', { type: 'cancel' }],
    ['confirm', 'ಬೇಡ', { type: 'cancel' }],
    ['confirm', 'ರದ್ದು', { type: 'cancel' }],
    ['confirm', 'illa', { type: 'cancel' }],
    ['confirm', 'raddu', { type: 'cancel' }],
    ['confirm', 'ನಿಲ್ಲಿಸು', { type: 'cancel' }],
    ['confirm', 'ಮತ್ತೆ ಹೇಳಿ', { type: 'repeat' }],
    ['confirm', 'matte heli', { type: 'repeat' }],
    ['verify', 'ಸರಿಹೋಗಿದೆ', { type: 'fixed', value: true }],
    ['verify', 'ಸರಿಹೋಗಿಲ್ಲ', { type: 'fixed', value: false }],
    ['verify', 'sarihogilla', { type: 'fixed', value: false }],
    ['idle', 'ನನ್ನ ದೂರುಗಳು', { type: 'list' }],
    ['idle', 'ಕೊನೆಯ ದೂರು', { type: 'status_last' }],
    ['confirm', 'ತೀವ್ರತೆ ಹೆಚ್ಚು', { type: 'set_severity', value: 'HIGH' }],
    ['confirm', 'ಕಡಿಮೆ', { type: 'set_severity', value: 'LOW' }],
    ['need_location', 'ನನ್ನ ಸ್ಥಳ ಬಳಸಿ', { type: 'use_my_location' }],
    ['need_location', 'ರದ್ದು', { type: 'cancel' }],
  ],
  te: [
    ['confirm', 'అవును', { type: 'confirm' }],
    ['confirm', 'సరే', { type: 'confirm' }],
    ['confirm', 'avunu', { type: 'confirm' }],
    ['confirm', 'sare', { type: 'confirm' }],
    ['confirm', 'కాదు', { type: 'cancel' }],
    ['confirm', 'వద్దు', { type: 'cancel' }],
    ['confirm', 'రద్దు', { type: 'cancel' }],
    ['confirm', 'kaadu', { type: 'cancel' }],
    ['confirm', 'vaddu', { type: 'cancel' }],
    ['confirm', 'ఆపు', { type: 'cancel' }],
    ['confirm', 'మళ్లీ చెప్పు', { type: 'repeat' }],
    ['confirm', 'malli cheppu', { type: 'repeat' }],
    ['verify', 'సరిపోయింది', { type: 'fixed', value: true }],
    ['verify', 'సరిపోలేదు', { type: 'fixed', value: false }],
    ['verify', 'saripoledu', { type: 'fixed', value: false }],
    ['idle', 'నా ఫిర్యాదులు', { type: 'list' }],
    ['idle', 'చివరి ఫిర్యాదు', { type: 'status_last' }],
    ['confirm', 'తీవ్రత ఎక్కువ', { type: 'set_severity', value: 'HIGH' }],
    ['confirm', 'తక్కువ', { type: 'set_severity', value: 'LOW' }],
    ['need_location', 'నా స్థలాన్ని ఉపయోగించు', { type: 'use_my_location' }],
    ['need_location', 'రద్దు', { type: 'cancel' }],
  ],
};

const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const byLanguage = {};

for (const lang of ['hi', 'kn', 'te']) {
  const cases = EXTRACT_CASES[lang];
  let n = 0;
  let fileN = 0;
  let catOk = 0;
  let locOk = 0;
  let sevN = 0;
  let sevOk = 0;
  let allOk = 0;
  const failures = [];

  for (const [text, cat, loc, extra = {}] of cases) {
    n++;
    const r = extract(text, lang, ['CL-1003']);
    const wantIntent = extra.intent || 'file';
    let ok = r.intent === wantIntent;
    const why = [];
    if (r.intent !== wantIntent) why.push(`intent ${r.intent}!=${wantIntent}`);

    if (wantIntent === 'file') {
      fileN++;
      const cOk = r.category === cat;
      if (cOk) catOk++;
      else why.push(`cat ${r.category}!=${cat}`);

      const gotLoc = (r.locationText || '').toLowerCase();
      const lOk = loc === null ? !r.locationText : gotLoc.includes(loc.toLowerCase());
      if (lOk) locOk++;
      else why.push(`loc "${r.locationText}"!=${loc}`);
      ok = ok && cOk && lOk;

      if (extra.sev) {
        sevN++;
        if (r.severity === extra.sev) sevOk++;
        else { ok = false; why.push(`sev ${r.severity}!=${extra.sev}`); }
      }
      if (extra.city && r.city !== extra.city) {
        ok = false;
        why.push(`city ${r.city}!=${extra.city}`);
      }
    } else if (extra.spokenId && r.spokenId !== extra.spokenId) {
      ok = false;
      why.push(`spokenId ${r.spokenId}!=${extra.spokenId}`);
    }

    if (ok) allOk++;
    else failures.push(`${text} -> ${why.join('; ')}`);
    check(`[${lang}] extract "${text}"`, ok, why.join('; '));
  }

  const cmds = COMMAND_CASES[lang];
  let cmdOk = 0;
  for (const [state, phrase, want] of cmds) {
    const got = parseCommand([phrase], { state }, lang);
    const ok = JSON.stringify(got) === JSON.stringify(want);
    if (ok) cmdOk++;
    else failures.push(`cmd[${state}] "${phrase}" -> ${JSON.stringify(got)} != ${JSON.stringify(want)}`);
    check(`[${lang}/${state}] cmd "${phrase}"`, ok, `got=${JSON.stringify(got)} want=${JSON.stringify(want)}`);
  }

  // Exit regex check on pack
  const exitWord = { hi: 'रुकें', kn: 'ನಿಲ್ಲಿಸು', te: 'ఆపు' }[lang];
  const exitOk = getPack(lang).commands.exit.test(exitWord);
  check(`[${lang}] pack exit matches "${exitWord}"`, exitOk);

  byLanguage[lang] = {
    phrases: n,
    filePhrases: fileN,
    categoryAccuracyPct: pct(catOk, fileN),
    locationAccuracyPct: pct(locOk, fileN),
    severityTested: sevN,
    severityAccuracyPct: pct(sevOk, sevN),
    fullyCorrectPct: pct(allOk, n),
    commandsTested: cmds.length,
    commandsPassed: cmdOk,
    failures,
  };
}

const report = {
  date: new Date().toISOString().slice(0, 10),
  scope: 'typed transcripts only (native script, romanised, and mixed-script); speech recognition accuracy NOT measured',
  languages: byLanguage,
};
fs.mkdirSync('docs', { recursive: true });
fs.writeFileSync('docs/accuracy-multilang.json', JSON.stringify(report, null, 2) + '\n', 'utf8');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
