// Unicode script detection for routing mixed-language Indian civic text to the right NLP pack.

export const SCRIPT_TO_LANG = {
  devanagari: 'hi',
  tamil: 'ta',
  kannada: 'kn',
  telugu: 'te',
  latin: 'en',
};

const RANGES = [
  ['devanagari', /[\u0900-\u097F]/g],
  ['tamil', /[\u0B80-\u0BFF]/g],
  ['telugu', /[\u0C00-\u0C7F]/g],
  ['kannada', /[\u0C80-\u0CFF]/g],
  ['latin', /[A-Za-z]/g],
];

// Count characters in each supported Unicode range.
export function countScripts(text) {
  const s = String(text || '');
  const counts = {};
  for (const [name, rx] of RANGES) {
    const m = s.match(rx);
    counts[name] = m ? m.length : 0;
  }
  return counts;
}

// Return the dominant script ('devanagari' | 'tamil' | 'kannada' | 'telugu' | 'latin') or null.
export function detectScript(text) {
  const counts = countScripts(text);
  let best = null;
  let max = 0;
  for (const [name] of RANGES) {
    if (counts[name] > max) {
      max = counts[name];
      best = name;
    }
  }
  return best;
}

// Ordered candidate language codes: detected dominant script FIRST, then other scripts present
// in the text (for mixed-script input), then request lang, then 'en'.
export function packOrder(text, reqLang = 'en') {
  const counts = countScripts(text);
  const byCount = Object.entries(counts)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([script]) => SCRIPT_TO_LANG[script]);
  const order = [];
  for (const code of [...byCount, reqLang, 'en']) {
    if (code && !order.includes(code)) order.push(code);
  }
  return order;
}
