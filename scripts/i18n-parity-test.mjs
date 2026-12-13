// Pure i18n parity check across all supported locales (en, hi, ta, kn, te).
// Fails if any locale is missing a key, has an extra key, has an empty/non-string value,
// or changes any {placeholder}. Run: node scripts/i18n-parity-test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const I18N_DIR = path.resolve(__dirname, '../src/i18n');
const LOCALES = ['en', 'hi', 'ta', 'kn', 'te'];

let pass = 0;
let fail = 0;
const check = (name, ok, extra = '') => {
  if (ok) pass++;
  else fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + String(extra).slice(0, 300)}`);
};

function flatten(obj, prefix = '') {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flatten(v, key));
    } else {
      out[key] = v;
    }
  }
  return out;
}

function placeholders(str) {
  return (String(str).match(/\{\w+\}/g) || []).sort();
}

const dicts = {};
for (const lang of LOCALES) {
  const file = path.join(I18N_DIR, `${lang}.json`);
  let parsed = null;
  let err = '';
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    err = e?.message || String(e);
  }
  const validObj = Boolean(parsed && typeof parsed === 'object' && !Array.isArray(parsed));
  check(`${lang}.json loads as valid JSON object`, validObj, err);
  if (validObj) dicts[lang] = flatten(parsed);
}

const base = dicts.en;
const baseKeys = base ? Object.keys(base).sort() : [];
check('en.json has translation keys', baseKeys.length > 0, `count=${baseKeys.length}`);

if (base) {
  const expectedNativeNames = {
    langEn: 'English',
    langHi: 'हिन्दी',
    langTa: 'தமிழ்',
    langKn: 'ಕನ್ನಡ',
    langTe: 'తెలుగు',
  };

  for (const lang of LOCALES) {
    const d = dicts[lang];
    if (!d) continue;

    const keys = Object.keys(d).sort();
    const missing = baseKeys.filter((k) => !(k in d));
    const extra = keys.filter((k) => !(k in base));
    check(`${lang}: no missing keys`, missing.length === 0, `missing: ${missing.join(', ')}`);
    check(`${lang}: no extra keys`, extra.length === 0, `extra: ${extra.join(', ')}`);

    const badValues = keys.filter((k) => typeof d[k] !== 'string' || d[k].trim().length === 0);
    check(`${lang}: all values are non-empty strings`, badValues.length === 0, `invalid: ${badValues.join(', ')}`);

    const phMismatches = [];
    for (const k of baseKeys) {
      if (!(k in d)) continue;
      const want = placeholders(base[k]);
      const got = placeholders(d[k]);
      if (JSON.stringify(want) !== JSON.stringify(got)) {
        phMismatches.push(`${k} (expected [${want.join(',')}], got [${got.join(',')}])`);
      }
    }
    check(`${lang}: placeholders match en.json`, phMismatches.length === 0, phMismatches.join('; '));

    const badNames = Object.entries(expectedNativeNames)
      .filter(([k, v]) => d[k] !== v)
      .map(([k, v]) => `${k}=${d[k]} (want ${v})`);
    check(`${lang}: native language names present`, badNames.length === 0, badNames.join(', '));

    const requiredHf = [
      'hf.spokenPOTHOLE', 'hf.spokenGARBAGE', 'hf.spokenSTREETLIGHT',
      'hf.severityLOW', 'hf.severityMEDIUM', 'hf.severityHIGH',
      'hf.digit0', 'hf.digit1', 'hf.digit2', 'hf.digit3', 'hf.digit4',
      'hf.digit5', 'hf.digit6', 'hf.digit7', 'hf.digit8', 'hf.digit9',
      'hf.recUnsupported',
    ];
    const missingHf = requiredHf.filter((k) => typeof d[k] !== 'string' || !d[k].trim());
    check(`${lang}: hf.* category, severity, and digit words present`, missingHf.length === 0, missingHf.join(', '));
  }
}

// Verify every static t('...') key referenced in src/ exists in en.json (and therefore all 5 locales by parity above).
if (base) {
  const srcFiles = ['src/App.tsx', 'src/voice/handsFree.js'];
  for (const dir of ['src/components']) {
    for (const f of fs.readdirSync(dir)) {
      if (/\.(js|jsx|ts|tsx)$/.test(f)) srcFiles.push(path.join(dir, f));
    }
  }
  const usedKeys = new Set();
  for (const f of srcFiles) {
    const content = fs.readFileSync(f, 'utf8');
    for (const m of content.matchAll(/\bt\(\s*['"]([a-zA-Z0-9_.]+)['"]/g)) {
      usedKeys.add(m[1]);
    }
  }
  const unresolved = [...usedKeys].filter((k) => !(k in base));
  check(`src/ static t() keys (${usedKeys.size}) all resolve cleanly (no raw keys)`, unresolved.length === 0, unresolved.join(', '));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
