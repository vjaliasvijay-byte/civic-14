// Telugu rule pack (te-IN). Same shape as en.js / ta.js.
// Native-script (Telugu) and romanised (Tenglish) patterns.
// Draft vocabulary — marked for native-speaker review in docs/TRANSLATION_REVIEW.md.

const CHENNAI_AREAS = [
  ['అన్నా నగర్', 'Anna Nagar'], ['టి నగర్', 'T Nagar'], ['తి నగర్', 'T Nagar'],
  ['అడయార్', 'Adyar'], ['వేలాచేరి', 'Velachery'], ['మైలాపూర్', 'Mylapore'],
  ['తాంబరం', 'Tambaram'], ['గిండి', 'Guindy'], ['కోడంబాక్కం', 'Kodambakkam'],
  ['పెరంబూర్', 'Perambur'], ['బెసెంట్ నగర్', 'Besant Nagar'], ['పోరూర్', 'Porur'],
  ['సైదాపేట', 'Saidapet'], ['ఎగ్మోర్', 'Egmore'], ['నుంగంబాక్కం', 'Nungambakkam'],
  ['తిరువాన్మియూర్', 'Thiruvanmiyur'], ['వడపళని', 'Vadapalani'], ['అంబత్తూర్', 'Ambattur'],
  ['మౌంట్ రోడ్', 'Mount Road'],
];

const OTHER_AREAS = [
  ['బంజారా హిల్స్', 'Banjara Hills'], ['జూబ్లీ హిల్స్', 'Jubilee Hills'], ['మాధాపూర్', 'Madhapur'],
  ['గచ్చిబౌలి', 'Gachibowli'], ['కొండాపూర్', 'Kondapur'], ['కూకట్‌పల్లి', 'Kukatpally'],
  ['సికింద్రాబాద్', 'Secunderabad'], ['అమీర్‌పేట్', 'Ameerpet'], ['బేగంపేట్', 'Begumpet'],
  ['ఇందిరానగర్', 'Indiranagar'], ['కోరమంగల', 'Koramangala'], ['ఎంజీ రోడ్', 'MG Road'],
  ['గాంధీ నగర్', 'Gandhi Nagar'],
];

const ALL_AREAS = [...CHENNAI_AREAS, ...OTHER_AREAS].sort((a, b) => b[0].length - a[0].length);

const stem = (s) => s.replace(/[్ుాిీెేొో]$/, '');

const TAIL_BASES = ['వీధి', 'రోడ్డు', 'రోడ్', 'స్టాప్', 'క్రాస్', 'మెయిన్', 'జంక్షన్', 'పార్క్', 'బస్', 'రైల్వే', 'గుడి', 'ఆసుపత్రి', 'స్కూల్'];
const LOCATIVE = {
  వీధిలో: 'వీధి', రోడ్డులో: 'రోడ్డు', రోడ్లో: 'రోడ్', స్టాప్‌లో: 'స్టాప్', జంక్షన్‌లో: 'జంక్షన్', పార్క్‌లో: 'పార్క్',
  దగ్గర: '', వద్ద: '', పక్కన: '', ముందు: '',
};
const TAIL_EN = { వీధి: 'Street', రోడ్డు: 'Road', రోడ్: 'Road', స్టాప్: 'Bus Stop', బస్: 'Bus', జంక్షన్: 'Junction', పార్క్: 'Park', మెయిన్: 'Main', క్రాస్: 'Cross' };
const STOP = new Set([
  'ఇక్కడ', 'అక్కడ', 'ఒక', 'చాలా', 'పెద్ద', 'చిన్న', 'లోతైన', 'ప్రమాదకర', 'నా', 'మా', 'ఇల్లు', 'దయచేసి', 'మరియు', 'ఈ', 'ఆ',
  'గుంత', 'చెత్త', 'వీధి', 'దీపం', 'సమస్య', 'ఉంది', 'లేదు',
  'ikkada', 'akkada', 'oka', 'chala', 'pedda', 'chinna', 'naa', 'guntha', 'chetta', 'undi',
]);
const CITY_WORDS = new Set(['చెన్నై', 'హైదరాబాద్', 'బెంగళూరు', 'విజయవాడ', 'విశాఖపట్నం', 'వరంగల్', 'ముంబై', 'ఢిల్లీ', 'chennai', 'hyderabad', 'bengaluru', 'bangalore', 'vijayawada', 'visakhapatnam']);

function cleanCaptured(s) {
  const words = String(s || '').trim().split(/\s+/).filter(Boolean);
  while (words.length && STOP.has(words[0].toLowerCase())) words.shift();
  while (words.length && (STOP.has(words[words.length - 1].toLowerCase()) || CITY_WORDS.has(words[words.length - 1].toLowerCase()))) words.pop();
  return words.join(' ').replace(/^[,.\-]+|[,.\-]+$/g, '').trim();
}

function extractLocation(text, opts = {}) {
  const pool = opts.skipGazetteer ? OTHER_AREAS : ALL_AREAS;
  for (const [te] of pool) {
    const s = stem(te);
    const i = text.indexOf(s);
    if (i < 0) continue;
    const rest = text.slice(i + s.length);
    const tokens = rest.replace(/^[\p{M}\p{L}]*/u, '').split(/\s+/).filter(Boolean);
    const tail = [];
    for (let k = 0; k < Math.min(tokens.length, 4); k++) {
      const tok = tokens[k].replace(/[.,!?]+$/, '');
      if (tok.startsWith('వీధి') && /^దీప/.test(tokens[k + 1] || '')) break;
      const base = tok in LOCATIVE ? LOCATIVE[tok] : tok;
      const isTail = /^\d/.test(tok) || TAIL_BASES.some((b) => base.startsWith(b));
      if (!isTail) break;
      if (base) tail.push(base);
      if (tok in LOCATIVE) break;
    }
    return [te, ...tail].join(' ');
  }
  // "<name> వీధిలో / రోడ్డులో" (avoid matching "వీధి దీపం" = streetlight)
  const m1 = text.match(/((?:[\p{L}\p{M}\d]+\s+){1,3})(వీధి(?!\s*దీప)|రోడ్డు|రోడ్)(?:లో)?/u);
  if (m1) {
    const prefix = cleanCaptured(m1[1]);
    if (prefix) return `${prefix} ${m1[2]}`;
  }
  // Postposition capture: "<place> లో / వద్ద / దగ్గర / పక్కన / ముందు" (mixed Latin + Telugu)
  const m2 = text.match(/([\p{L}\p{M}0-9'’\-]+(?:\s+[\p{L}\p{M}0-9'’\-]+){0,4})\s+(?:లో|వద్ద|దగ్గర|పక్కన|ముందు|మీద|lo|vadda|daggara|pakkana|meeda)(?=\s|$|[,.!?])/iu);
  if (m2) {
    const loc = cleanCaptured(m2[1]);
    if (loc && loc.length >= 2) return loc;
  }
  return null;
}

function toEnglish(text) {
  let t = text;
  for (const [te, en] of ALL_AREAS) t = t.split(te).join(en);
  t = t.replace(/బస్\s+స్టాప్/g, 'Bus Stop');
  t = t.replace(/(\d+)వ/g, (_, n) => {
    const v = Number(n) % 100;
    const suffix = v >= 11 && v <= 13 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[Number(n) % 10] || 'th';
    return `${n}${suffix}`;
  });
  for (const [te, en] of Object.entries(TAIL_EN)) t = t.split(te).join(en);
  return t;
}

export default {
  code: 'te',
  speechLang: 'te-IN',

  statusPatterns: [
    /స్థితి/u, /స్టేటస్/u, /నా\s*ఫిర్యాదు/u, /ఫిర్యాదు\s*స్థితి/u, /ట్రాక్/u, /పరిష్కారం/u,
    /\b(?:status|naa?\s*firyadu|complaint\s*status)\b/i,
  ],

  categoryKeywords: {
    POTHOLE: [
      [/గుంత(?:లు)?/u, 3],
      [/రోడ్డు\s*(?:గుంత|పాడైం|పగిలి|దెబ్బతిం)/u, 3],
      [/పాట్\s?హోల్/u, 3],
      [/\b(guntha|guntalu|rodd?u\s+guntha|road\s+padaipoyindi|pothole)\b/i, 3],
      [/రోడ్డు/u, 1],
    ],
    GARBAGE: [
      [/చెత్త/u, 3],
      [/వ్యర్థా?లు/u, 3],
      [/మురికి|డస్ట్‌?బిన్/u, 2],
      [/దుర్వాసన/u, 1],
      [/\b(chetta|chettha|chetha|garbage|trash)\b/i, 3],
    ],
    STREETLIGHT: [
      [/వీధి\s*దీపం|వీధి\s*దీపాలు/u, 3],
      [/స్ట్రీట్\s*లైట్/u, 3],
      [/లైట్\s*(?:వెలగ|పని\s*చేయ|ఆగి|లేదు|పాడై)/u, 3],
      [/దీపం\s*(?:వెలగ|పని|లేదు)/u, 3],
      [/లైట్|దీపం/u, 2],
      [/చీకటి/u, 1],
      [/\b(veedhi\s*deepam|vidhi\s*deepam|street\s*light|streetlight|light\s*velagadam\s*ledu|light\s*pani\s*cheyatledu)\b/i, 3],
    ],
  },

  severity: {
    high: [
      /పెద్ద|లోతైన|ప్రమాదకర|ప్రమాదం|అత్యవసర|పాఠశాల|స్కూల్|ఆసుపత్రి|హాస్పిటల్|మెయిన్\s*రోడ్/u,
      /\b(?:pedda|chala\s+pedda|pramadakaram|urgent|school|hospital|main\s+road|high)\b/i,
    ],
    low: [
      /చిన్న|తక్కువ|సాధారణ/u,
      /\b(?:chinna|takkuva|low)\b/i,
    ],
  },

  locationPrepositions: /(?:లో|వద్ద|దగ్గర|పక్కన|ముందు)/iu,
  extractLocation,
  toEnglish,

  gazetteer: [],
  cityPatterns: [/చెన్నై/u],

  idPrefixPatterns: [/సి\s*ఎల్/gu],
  digitWords: {
    సున్నా: '0', ఒకటి: '1', రెండు: '2', మూడు: '3', నాలుగు: '4', ఐదు: '5', ఆరు: '6', ఏడు: '7', ఎనిమిది: '8', తొమ్మిది: '9',
    sunna: '0', zero: '0', okati: '1', rendu: '2', moodu: '3', naalugu: '4', nalugu: '4', aidu: '5', aaru: '6', edu: '7', enimidi: '8', tommidi: '9',
  },

  commands: {
    yes: /^(?:అవును|సరే|సరి|నిర్ధారించు|నమోదు\s*చేయి|పంపు)(?:\s|$)|^(?:avunu|sare|sari|confirm|ok|okay)(?:\s|$)/i,
    support: /(?:నా\s*గొంతు\s*జోడించు|నాకూ\s*ఇదే\s*సమస్య|మద్దతు\s*ఇవ్వు)|(?:^|\s)(?:naa?\s*gonthu\s*jodinchu|naku\s*kuda|add\s*my\s*voice|me\s*too)(?:\s|$)/i,
    no: /^(?:కాదు|వద్దు|తప్పు)(?:\s|$)|^(?:kaadu|kadu|vaddu|oddu|no|nope)(?:\s|$)/i,
    cancel: /(?:రద్దు\s*చేయి|రద్దు\s*చేయండి|క్యాన్సిల్|వదిలేయ్|మర్చిపో)|(?:^|\s)(?:raddu\s*cheyi|raddu|cancel|vadiley)(?:\s|$)|^(?:రద్దు|ఆపు|ఆపండి|stop|raddu|aapu)$/i,
    repeat: /(?:మళ్లీ\s*చెప్పు|మళ్ళీ\s*చెప్పండి|తిరిగి\s*చెప్పు)|(?:^|\s)(?:malli\s*cheppu|marala\s*cheppu|repeat)(?:\s|$)/i,
    fixed: /(?:సరిపోయింది|పరిష్కరించబడింది|బాగు\s*చేశారు|పూర్తయింది|శుభ్రం\s*చేశారు)|(?:^|\s)(?:saripoyindi|baagu\s*chesaru|fixed|resolved|ayipoyindi)(?:\s|$)/i,
    notFixed: /(?:సరిపోలేదు|పరిష్కరించలేదు|ఇంకా\s*అలాగే|ఇంకా\s*ఉంది|కాలేదు|బాగు\s*చేయలేదు)|(?:^|\s)(?:saripoledu|kaledu|inka\s*alage|inka\s*undi|not\s*fixed)(?:\s|$)/i,
    list: /(?:నా\s*ఫిర్యాదులు|ఫిర్యాదుల\s*జాబితా|అన్ని\s*ఫిర్యాదులు)|(?:^|\s)(?:naa?\s*firyadulu|complaint\s*list|my\s*complaints|list)(?:\s|$)/i,
    statusLast: /(?:చివరి\s*ఫిర్యాదు|తాజా\s*ఫిర్యాదు|నా\s*ఫిర్యాదు\s*స్థితి|స్థితి\s*ఏమిటి)|(?:^|\s)(?:chivari\s*firyadu|firyadu\s*sthiti|last\s*status|status)(?:\s|$)/i,
    next: /(?:తరువాతి\s*ఫిర్యాదు|తర్వాత|తదుపరి)|(?:^|\s)(?:taruvati\s*firyadu|tarvata|next)(?:\s|$)/i,
    choiceFirst: /(?:మొదటి|ఒకటి)|(?:^|\s)(?:modati|first|okati|1)(?:\s|$)/i,
    choiceSecond: /(?:రెండవ|రెండు)|(?:^|\s)(?:rendava|rendu|second|2)(?:\s|$)/i,
    exit: /^(?:ఆపు|ఆపండి|బయటకు\s*రా|చాలు)(?:\s|$)|^(?:stop|exit|quit|aapu|chalu)(?:\s|$)/i,
    severity: {
      HIGH: /(?:ఎక్కువ|తీవ్ర|అత్యవసర|ప్రమాదకర|పెద్ద)|(?:^|\s)(?:high|ekkuva|teevra|urgent|pedda)(?:\s|$)/i,
      MEDIUM: /(?:మధ్యస్థం|సాధారణ|సగటు)|(?:^|\s)(?:medium|madhyastham|saadharana|normal)(?:\s|$)/i,
      LOW: /(?:తక్కువ|చిన్న|సామాన్య)|(?:^|\s)(?:low|takkuva|chinna)(?:\s|$)/i,
    },
    severityMention: /(?:తీవ్రత|ప్రాధాన్యత|అత్యవసర|పెద్ద|చిన్న|తక్కువ|ఎక్కువ)|(?:^|\s)(?:severity|priority|teevrata|urgent|make\s*it)(?:\s|$)/i,
    setLocation: [
      /(?:స్థలం|ప్రాంతం|చిరునామా)(?:ను)?\s*(?:మార్చు|మార్చండి|చేయి)?\s*(.+)$/u,
      /(?:^|\s)(?:sthalam|prantam|location)\s+(?:marchu|to|is)\s+(.+)$/i,
    ],
    setCategory: [
      /(?:వర్గం|సమస్య)(?:ను)?\s*(?:మార్చు|మార్చండి)\s*(.+)$/u,
      /(?:^|\s)(?:vargam|category)\s+(?:marchu|to)\s+(.+)$/i,
    ],
    useMyLocation: /^(?:నా\s*స్థలాన్ని\s*ఉపయోగించు|ఇక్కడే|ఇక్కడ)(?:\s|$)|^(?:naa?\s*sthalam|use\s*my\s*location|ikkade|here)(?:\s|$)/i,
  },
};
