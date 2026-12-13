// i18n helper: t(key, params) with nested keys and {placeholder} interpolation.
import en from './en.json';
import hi from './hi.json';
import ta from './ta.json';
import kn from './kn.json';
import te from './te.json';

export const SUPPORTED_LANGS = ['en', 'hi', 'ta', 'kn', 'te'];

const DICTS = { en, hi, ta, kn, te };

const INTL_LOCALES = {
  en: 'en-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
  te: 'te-IN',
};

const ID_PREFIXES = {
  en: 'C L',
  hi: 'सी एल',
  ta: 'சி எல்',
  kn: 'ಸಿ ಎಲ್',
  te: 'సి ఎల్',
};

export function detectDefaultLang() {
  try {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('civicladder.lang') : null;
    if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
  } catch { /* storage unavailable */ }
  try {
    const nav = typeof navigator !== 'undefined' && navigator.language ? String(navigator.language).toLowerCase() : '';
    const base = nav.split(/[-_]/)[0];
    if (SUPPORTED_LANGS.includes(base)) return base;
  } catch { /* navigator unavailable */ }
  return 'en';
}

export function translate(lang, key, params = {}) {
  const dict = DICTS[lang] || DICTS.en;
  const fallback = DICTS.en;
  let v = key.split('.').reduce((o, k) => (o ? o[k] : null), dict);
  if (v === null || v === undefined) v = key.split('.').reduce((o, k) => (o ? o[k] : null), fallback);
  if (v === null || v === undefined) return key;
  return String(v).replace(/\{(\w+)\}/g, (_, p) => (params[p] !== undefined ? String(params[p]) : `{${p}}`));
}

// Build a t() bound to a language.
export function makeT(lang) {
  return (key, params) => translate(lang, key, params);
}

export function friendlyDate(iso, lang = 'en') {
  const locale = INTL_LOCALES[lang] || 'en-IN';
  return new Date(iso).toLocaleString(locale, {
    weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

// "C L 1 0 0 1" for spoken replies.
export function spellId(id, lang = 'en') {
  const digits = id.replace(/^CL-?/i, '').split('').join(' ');
  const prefix = ID_PREFIXES[lang] || ID_PREFIXES.en;
  return `${prefix} ${digits}`;
}

// Countdown like "2d 4h" or "3h 12m" or "45m".
export function countdown(ms) {
  if (ms <= 0) return null;
  const mins = Math.floor(ms / 60000);
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}
