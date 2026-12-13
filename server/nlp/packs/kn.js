// Kannada rule pack (kn-IN). Same shape as en.js / ta.js.
// Native-script (Kannada) and romanised (Kanglish) patterns.
// Draft vocabulary — marked for native-speaker review in docs/TRANSLATION_REVIEW.md.

const CHENNAI_AREAS = [
  ['ಅಣ್ಣಾ ನಗರ', 'Anna Nagar'], ['ಟಿ ನಗರ', 'T Nagar'], ['ತಿ ನಗರ', 'T Nagar'],
  ['ಅಡ್ಯಾರ್', 'Adyar'], ['ವೇಲಾಚೇರಿ', 'Velachery'], ['ಮೈಲಾಪುರ', 'Mylapore'],
  ['ತಾಂಬರಂ', 'Tambaram'], ['ಗಿಂಡಿ', 'Guindy'], ['ಕೋಡಂಬಾಕ್ಕಂ', 'Kodambakkam'],
  ['ಪೆರಂಬೂರು', 'Perambur'], ['ಬೆಸೆಂಟ್ ನಗರ', 'Besant Nagar'], ['ಪೋರೂರ್', 'Porur'],
  ['ಸೈದಾಪೇಟೆ', 'Saidapet'], ['ಎಗ್ಮೋರ್', 'Egmore'], ['ನುಂಗಂಬಾಕ್ಕಂ', 'Nungambakkam'],
  ['ತಿರುವನ್ಮಿಯೂರು', 'Thiruvanmiyur'], ['ವಡಪಳನಿ', 'Vadapalani'], ['ಅಂಬತ್ತೂರು', 'Ambattur'],
  ['ಮೌಂಟ್ ರೋಡ್', 'Mount Road'],
];

const OTHER_AREAS = [
  ['ಇಂದಿರಾನಗರ', 'Indiranagar'], ['ಕೋರಮಂಗಲ', 'Koramangala'], ['ಜಯನಗರ', 'Jayanagar'],
  ['ಮಲ್ಲೇಶ್ವರಂ', 'Malleshwaram'], ['ವೈಟ್‌ಫೀಲ್ಡ್', 'Whitefield'], ['ವೈಟ್ ಫೀಲ್ಡ್', 'Whitefield'],
  ['ಹೆಬ್ಬಾಳ', 'Hebbal'], ['ರಾಜಾಜಿನಗರ', 'Rajajinagar'], ['ಯಲಹಂಕ', 'Yelahanka'],
  ['ಬನಶಂಕರಿ', 'Banashankari'], ['ಎಂಜಿ ರಸ್ತೆ', 'MG Road'], ['ಎಂಜಿ ರೋಡ್', 'MG Road'],
];

const ALL_AREAS = [...CHENNAI_AREAS, ...OTHER_AREAS].sort((a, b) => b[0].length - a[0].length);

// Strip trailing virama/vowel sign when matching case-inflected Kannada names.
const stem = (s) => s.replace(/[್ುಾಿೀೆೇೊೋ]$/, '');

const TAIL_BASES = ['ಬೀದಿ', 'ರಸ್ತೆ', 'ರೋಡ್', 'ನಿಲ್ದಾಣ', 'ಕ್ರಾಸ್', 'ಮೇನ್', 'ಜಂಕ್ಷನ್', 'ಪಾರ್ಕ್', 'ಬಸ್', 'ರೈಲ್ವೆ', 'ದೇವಸ್ಥಾನ', 'ಆಸ್ಪತ್ರೆ', 'ಶಾಲೆ'];
const LOCATIVE = {
  ಬೀದಿಯಲ್ಲಿ: 'ಬೀದಿ', ರಸ್ತೆಯಲ್ಲಿ: 'ರಸ್ತೆ', ರೋಡಲ್ಲಿ: 'ರೋಡ್', ನಿಲ್ದಾಣದಲ್ಲಿ: 'ನಿಲ್ದಾಣ', ಜಂಕ್ಷನ್‌ನಲ್ಲಿ: 'ಜಂಕ್ಷನ್', ಪಾರ್ಕ್‌ನಲ್ಲಿ: 'ಪಾರ್ಕ್',
  ಹತ್ತಿರ: '', ಬಳಿ: '', ಮುಂದೆ: '', ಪಕ್ಕದಲ್ಲಿ: '',
};
const TAIL_EN = { ಬೀದಿ: 'Street', ರಸ್ತೆ: 'Road', ರೋಡ್: 'Road', ನಿಲ್ದಾಣ: 'Bus Stop', ಬಸ್: 'Bus', ಜಂಕ್ಷನ್: 'Junction', ಪಾರ್ಕ್: 'Park', ಮೇನ್: 'Main', ಕ್ರಾಸ್: 'Cross' };
const STOP = new Set([
  'ಇಲ್ಲಿ', 'ಅಲ್ಲಿ', 'ಒಂದು', 'ತುಂಬಾ', 'ದೊಡ್ಡ', 'ಚಿಕ್ಕ', 'ಸಣ್ಣ', 'ಅಪಾಯಕಾರಿ', 'ನನ್ನ', 'ನಮ್ಮ', 'ಮನೆ', 'ದಯವಿಟ್ಟು', 'ಮತ್ತು', 'ಈ', 'ಆ',
  'ಗುಂಡಿ', 'ಕಸ', 'ಬೀದಿ', 'ದೀಪ', 'ಸಮಸ್ಯೆ', 'ಇದೆ', 'ಇಲ್ಲ',
  'illi', 'alli', 'ondu', 'tumba', 'dodda', 'chikka', 'nanna', 'gundi', 'kasa', 'ide',
]);
const CITY_WORDS = new Set(['ಚೆನ್ನೈ', 'ಬೆಂಗಳೂರು', 'ಮೈಸೂರು', 'ಹೈದರಾಬಾದ್', 'ಮುಂಬೈ', 'ದೆಹಲಿ', 'chennai', 'bengaluru', 'bangalore', 'mysuru', 'hyderabad']);

function cleanCaptured(s) {
  const words = String(s || '').trim().split(/\s+/).filter(Boolean);
  while (words.length && STOP.has(words[0].toLowerCase())) words.shift();
  while (words.length && (STOP.has(words[words.length - 1].toLowerCase()) || CITY_WORDS.has(words[words.length - 1].toLowerCase()))) words.pop();
  return words.join(' ').replace(/^[,.\-]+|[,.\-]+$/g, '').trim();
}

function extractLocation(text, opts = {}) {
  const pool = opts.skipGazetteer ? OTHER_AREAS : ALL_AREAS;
  for (const [kn] of pool) {
    const s = stem(kn);
    const i = text.indexOf(s);
    if (i < 0) continue;
    const rest = text.slice(i + s.length);
    const tokens = rest.replace(/^[\p{M}\p{L}]*/u, '').split(/\s+/).filter(Boolean);
    const tail = [];
    for (let k = 0; k < Math.min(tokens.length, 4); k++) {
      const tok = tokens[k].replace(/[.,!?]+$/, '');
      if (tok.startsWith('ಬೀದಿ') && /^ದೀಪ/.test(tokens[k + 1] || '')) break;
      const base = tok in LOCATIVE ? LOCATIVE[tok] : tok;
      const isTail = /^\d/.test(tok) || TAIL_BASES.some((b) => base.startsWith(b));
      if (!isTail) break;
      if (base) tail.push(base);
      if (tok in LOCATIVE) break;
    }
    return [kn, ...tail].join(' ');
  }
  // "<name> ಬೀದಿಯಲ್ಲಿ / ರಸ್ತೆಯಲ್ಲಿ" (avoid matching "ಬೀದಿ ದೀಪ" = streetlight)
  const m1 = text.match(/((?:[\p{L}\p{M}\d]+\s+){1,3})(ಬೀದಿ(?!\s*ದೀಪ)|ರಸ್ತೆ|ರೋಡ್)(?:ಯಲ್ಲಿ|ಯ)?/u);
  if (m1) {
    const prefix = cleanCaptured(m1[1]);
    if (prefix) return `${prefix} ${m1[2]}`;
  }
  // Postposition capture: "<place> ನಲ್ಲಿ / ದಲ್ಲಿ / ಅಲ್ಲಿ / ಹತ್ತಿರ / ಬಳಿ" (mixed Latin + Kannada)
  const m2 = text.match(/([\p{L}\p{M}0-9'’\-]+(?:\s+[\p{L}\p{M}0-9'’\-]+){0,4})\s+(?:ನಲ್ಲಿ|ದಲ್ಲಿ|ಅಲ್ಲಿ|ಹತ್ತಿರ|ಬಳಿ|ಮುಂದೆ|ಪಕ್ಕದಲ್ಲಿ|nalli|dalli|alli|hattira|bali)(?=\s|$|[,.!?])/iu);
  if (m2) {
    const loc = cleanCaptured(m2[1]);
    if (loc && loc.length >= 2) return loc;
  }
  return null;
}

function toEnglish(text) {
  let t = text;
  for (const [kn, en] of ALL_AREAS) t = t.split(kn).join(en);
  t = t.replace(/ಬಸ್\s+ನಿಲ್ದಾಣ/g, 'Bus Stop');
  t = t.replace(/(\d+)ನೇ/g, (_, n) => {
    const v = Number(n) % 100;
    const suffix = v >= 11 && v <= 13 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[Number(n) % 10] || 'th';
    return `${n}${suffix}`;
  });
  for (const [kn, en] of Object.entries(TAIL_EN)) t = t.split(kn).join(en);
  return t;
}

export default {
  code: 'kn',
  speechLang: 'kn-IN',

  statusPatterns: [
    /ಸ್ಥಿತಿ/u, /ಸ್ಟೇಟಸ್/u, /ನನ್ನ\s*ದೂರು/u, /ದೂರಿನ\s*ಸ್ಥಿತಿ/u, /ಟ್ರ್ಯಾಕ್/u, /ಪರಿಹಾರ/u,
    /\b(?:status|nanna\s*dooru|doorina\s*sthiti)\b/i,
  ],

  categoryKeywords: {
    POTHOLE: [
      [/ಗುಂಡಿ/u, 3],
      [/ರಸ್ತೆ\s*(?:ಗುಂಡಿ|ಹಾಳಾ|ಒಡೆದ|ಕಿತ್ತು)/u, 3],
      [/ಪಾಟ್\s?ಹೋಲ್/u, 3],
      [/\b(gundi|raste\s+gundi|raste\s+halagide|pothole)\b/i, 3],
      [/ರಸ್ತೆ/u, 1],
    ],
    GARBAGE: [
      [/ಕಸ/u, 3],
      [/ತ್ಯಾಜ್ಯ/u, 3],
      [/ಕೊಳಕು/u, 2],
      [/ಡಸ್ಟ್‌?ಬಿನ್/u, 2],
      [/ದುರ್ವಾಸನೆ/u, 1],
      [/\b(kasa|kasada\s+rashi|kasa\s+totti|garbage|trash)\b/i, 3],
    ],
    STREETLIGHT: [
      [/ಬೀದಿ\s*ದೀಪ/u, 3],
      [/ಸ್ಟ್ರೀಟ್\s*ಲೈಟ್/u, 3],
      [/ದೀಪ\s*(?:ಕೆಲಸ|ಬೆಳಗ|ಹತ್ತ|ಆರಿ|ಕೆಟ್ಟ)/u, 3],
      [/ಲೈಟ್\s*(?:ಇಲ್ಲ|ಬಂದ್|ಕೆಟ್ಟ|ಹೋಗಿದೆ)/u, 3],
      [/ದೀಪ/u, 2],
      [/ಕತ್ತಲೆ/u, 1],
      [/\b(beedi\s*deepa|bidi\s*deepa|deepa\s*illa|light\s*illa|light\s*kettide|street\s*light|streetlight)\b/i, 3],
    ],
  },

  severity: {
    high: [
      /ದೊಡ್ಡ|ಆಳವಾದ|ಅಪಾಯಕಾರಿ|ಅಪಾಯ|ತುರ್ತು|ಅಪಘಾತ|ಶಾಲೆ|ಆಸ್ಪತ್ರೆ|ಮುಖ್ಯ\s*ರಸ್ತೆ|ಮೇನ್\s*ರೋಡ್/u,
      /\b(?:dodda|tumba\s+dodda|apayakari|turtu|urgent|school|hospital|main\s+road|high)\b/i,
    ],
    low: [
      /ಚಿಕ್ಕ|ಸಣ್ಣ|ಕಡಿಮೆ|ಸಾಧಾರಣ/u,
      /\b(?:chikka|sanna|kadime|low)\b/i,
    ],
  },

  locationPrepositions: /(?:ನಲ್ಲಿ|ದಲ್ಲಿ|ಅಲ್ಲಿ|ಹತ್ತಿರ|ಬಳಿ)/iu,
  extractLocation,
  toEnglish,

  gazetteer: [],
  cityPatterns: [/ಚೆನ್ನೈ/u],

  idPrefixPatterns: [/ಸಿ\s*ಎಲ್/gu],
  digitWords: {
    ಸೊನ್ನೆ: '0', ಒಂದು: '1', ಎರಡು: '2', ಮೂರು: '3', ನಾಲ್ಕು: '4', ಐದು: '5', ಆರು: '6', ಏಳು: '7', ಎಂಟು: '8', ಒಂಬತ್ತು: '9',
    sonne: '0', zero: '0', ondu: '1', eradu: '2', mooru: '3', naalku: '4', nalku: '4', aidu: '5', aaru: '6', elu: '7', entu: '8', ombattu: '9',
  },

  commands: {
    yes: /^(?:ಹೌದು|ಸರಿ|ಸರಿಯಾಗಿದೆ|ಖಚಿತ|ಖಚಿತಪಡಿಸಿ|ದಾಖಲಿಸಿ|ನೋಂದಾಯಿಸಿ|ಕಳುಹಿಸಿ)(?:\s|$)|^(?:houdu|haudu|sari|khachita|confirm|ok|okay)(?:\s|$)/i,
    support: /(?:ನನ್ನ\s*ಧ್ವನಿ\s*ಸೇರಿಸಿ|ನನಗೂ\s*ಇದೇ\s*ಸಮಸ್ಯೆ|ಬೆಂಬಲಿಸಿ)|(?:^|\s)(?:nanna\s*dhvani\s*serisi|nanagu\s*ide|add\s*my\s*voice|me\s*too)(?:\s|$)/i,
    no: /^(?:ಇಲ್ಲ|ಬೇಡ|ತಪ್ಪು)(?:\s|$)|^(?:illa|beda|tappu|no|nope)(?:\s|$)/i,
    cancel: /(?:ರದ್ದು\s*ಮಾಡಿ|ರದ್ದು\s*ಮಾಡು|ಕ್ಯಾನ್ಸಲ್|ಬಿಡಿ|ಮರೆತುಬಿಡಿ)|(?:^|\s)(?:raddu\s*madi|raddu|cancel|bidi)(?:\s|$)|^(?:ರದ್ದು|ನಿಲ್ಲಿಸು|ನಿಲ್ಲಿಸಿ|stop|raddu|nillisu)$/i,
    repeat: /(?:ಮತ್ತೆ\s*ಹೇಳಿ|ಮತ್ತೊಮ್ಮೆ\s*ಹೇಳಿ|ಪುನಃ\s*ಹೇಳಿ)|(?:^|\s)(?:matte\s*heli|mattomme\s*heli|repeat)(?:\s|$)/i,
    fixed: /(?:ಸರಿಹೋಗಿದೆ|ಸರಿಪಡಿಸಲಾಗಿದೆ|ಪರಿಹಾರವಾಗಿದೆ|ಮುಗಿದಿದೆ|ಸರಿಯಾಗಿದೆ|ಸ್ವಚ್ಛವಾಗಿದೆ)|(?:^|\s)(?:sarihogide|saripadisalagide|fixed|resolved|mugidide)(?:\s|$)/i,
    notFixed: /(?:ಸರಿಹೋಗಿಲ್ಲ|ಸರಿಪಡಿಸಿಲ್ಲ|ಇನ್ನೂ\s*ಹಾಗೇ|ಇನ್ನೂ\s*ಇದೆ|ಆಗಿಲ್ಲ|ಬದಲಾಗಿಲ್ಲ)|(?:^|\s)(?:sarihogilla|sariyagilla|innu\s*hage|innu\s*ide|not\s*fixed|aagilla)(?:\s|$)/i,
    list: /(?:ನನ್ನ\s*ದೂರುಗಳು|ದೂರುಗಳ\s*ಪಟ್ಟಿ|ಎಲ್ಲಾ\s*ದೂರುಗಳು)|(?:^|\s)(?:nanna\s*doorugalu|dooru\s*list|my\s*complaints|list)(?:\s|$)/i,
    statusLast: /(?:ಕೊನೆಯ\s*ದೂರು|ಇತ್ತೀಚಿನ\s*ದೂರು|ನನ್ನ\s*ದೂರಿನ\s*ಸ್ಥಿತಿ|ಸ್ಥಿತಿ\s*ಏನು)|(?:^|\s)(?:koneya\s*dooru|doorina\s*sthiti|last\s*status|status)(?:\s|$)/i,
    next: /(?:ಮುಂದಿನ\s*ದೂರು|ಮುಂದೆ|ಮುಂದಿನದು)|(?:^|\s)(?:mundina\s*dooru|mundinadu|next)(?:\s|$)/i,
    choiceFirst: /(?:ಮೊದಲ|ಒಂದು)|(?:^|\s)(?:modala|first|ondu|1)(?:\s|$)/i,
    choiceSecond: /(?:ಎರಡನೇ|ಎರಡು)|(?:^|\s)(?:eradane|eradu|second|2)(?:\s|$)/i,
    exit: /^(?:ನಿಲ್ಲಿಸು|ನಿಲ್ಲಿಸಿ|ಹೊರಬನ್ನಿ|ಸಾಕು)(?:\s|$)|^(?:stop|exit|quit|nillisu|saaku)(?:\s|$)/i,
    severity: {
      HIGH: /(?:ಹೆಚ್ಚು|ತೀವ್ರ|ತುರ್ತು|ಅಪಾಯಕಾರಿ|ದೊಡ್ಡ|ಗಂಭೀರ)|(?:^|\s)(?:high|hechhu|teevra|turtu|urgent|dodda)(?:\s|$)/i,
      MEDIUM: /(?:ಮಧ್ಯಮ|ಸಾಮಾನ್ಯ|ಸಾಧಾರಣ)|(?:^|\s)(?:medium|madhyama|samanya|normal)(?:\s|$)/i,
      LOW: /(?:ಕಡಿಮೆ|ಚಿಕ್ಕ|ಸಣ್ಣ|ಗಂಭೀರವಲ್ಲ)|(?:^|\s)(?:low|kadime|chikka|sanna)(?:\s|$)/i,
    },
    severityMention: /(?:ತೀವ್ರತೆ|ಆದ್ಯತೆ|ತುರ್ತು|ದೊಡ್ಡ|ಚಿಕ್ಕ|ಕಡಿಮೆ|ಹೆಚ್ಚು)|(?:^|\s)(?:severity|priority|teevrate|urgent|make\s*it)(?:\s|$)/i,
    setLocation: [
      /(?:ಸ್ಥಳ|ಜಾಗ|ವಿಳಾಸ)(?:ವನ್ನು)?\s*(?:ಬದಲಾಯಿಸಿ|ಬದಲಿಸಿ|ಮಾಡಿ)?\s*(.+)$/u,
      /(?:^|\s)(?:sthala|jaga|location)\s+(?:badalisi|to|is)\s+(.+)$/i,
    ],
    setCategory: [
      /(?:ವರ್ಗ|ಸಮಸ್ಯೆ)(?:ವನ್ನು)?\s*(?:ಬದಲಾಯಿಸಿ|ಬದಲಿಸಿ)\s*(.+)$/u,
      /(?:^|\s)(?:varga|category)\s+(?:badalisi|to)\s+(.+)$/i,
    ],
    useMyLocation: /^(?:ನನ್ನ\s*ಸ್ಥಳ(?:ವನ್ನು)?\s*ಬಳಸಿ|ಇಲ್ಲೇ|ಇಲ್ಲಿಯೇ)(?:\s|$)|^(?:nanna\s*sthala|use\s*my\s*location|illiye|here)(?:\s|$)/i,
  },
};
