// Hindi rule pack (hi-IN). Same shape as en.js / ta.js.
// Native-script (Devanagari) and romanised (Hinglish) patterns.
// Draft vocabulary — marked for native-speaker review in docs/TRANSLATION_REVIEW.md.

const CHENNAI_AREAS = [
  ['अन्ना नगर', 'Anna Nagar'], ['टी नगर', 'T Nagar'], ['ति नगर', 'T Nagar'],
  ['अड्यार', 'Adyar'], ['अडयार', 'Adyar'], ['वेलाचेरी', 'Velachery'], ['मायलापुर', 'Mylapore'],
  ['तांबरम', 'Tambaram'], ['गिंडी', 'Guindy'], ['कोडम्बक्कम', 'Kodambakkam'], ['पेरम्बूर', 'Perambur'],
  ['बेसेंट नगर', 'Besant Nagar'], ['पोरुर', 'Porur'], ['सैदापेट', 'Saidapet'], ['एग्मोर', 'Egmore'],
  ['नुंगमबक्कम', 'Nungambakkam'], ['रोयापेट्टा', 'Royapettah'], ['तिरुवान्मियूर', 'Thiruvanmiyur'],
  ['शोलिंगनल्लूर', 'Sholinganallur'], ['वडपलानी', 'Vadapalani'], ['अम्बत्तूर', 'Ambattur'],
  ['क्रोमपेट', 'Chromepet'], ['पल्लावरम', 'Pallavaram'], ['कोयम्बेदु', 'Koyambedu'],
  ['अशोक नगर', 'Ashok Nagar'], ['केके नगर', 'K K Nagar'], ['माउंट रोड', 'Mount Road'],
];

const OTHER_AREAS = [
  ['इंदिरानगर', 'Indiranagar'], ['कोरमंगला', 'Koramangala'], ['जयनगर', 'Jayanagar'],
  ['बंजारा हिल्स', 'Banjara Hills'], ['माधापुर', 'Madhapur'], ['कनॉट प्लेस', 'Connaught Place'],
  ['लाजपत नगर', 'Lajpat Nagar'], ['करोल बाग', 'Karol Bagh'], ['साकेत', 'Saket'],
  ['गांधी नगर', 'Gandhi Nagar'], ['नेहरू नगर', 'Nehru Nagar'], ['एमजी रोड', 'MG Road'],
];

const ALL_AREAS = [...CHENNAI_AREAS, ...OTHER_AREAS].sort((a, b) => b[0].length - a[0].length);

const TAIL_BASES = ['गली', 'सड़क', 'रोड', 'स्ट्रीट', 'मेन', 'क्रॉस', 'बस', 'स्टॉप', 'स्टेशन', 'जंक्शन', 'पार्क', 'चौक', 'नगर', 'कॉलोनी', 'लेन'];
const TAIL_EN = { गली: 'Street', सड़क: 'Road', रोड: 'Road', स्ट्रीट: 'Street', स्टॉप: 'Bus Stop', बस: 'Bus', स्टेशन: 'Station', जंक्शन: 'Junction', पार्क: 'Park', चौक: 'Chowk', मेन: 'Main', क्रॉस: 'Cross' };
const STOP = new Set([
  'यहाँ', 'वहाँ', 'यहा', 'वहा', 'एक', 'बहुत', 'बड़ा', 'बड़ी', 'छोटा', 'छोटी', 'गहरा', 'गहरी', 'खतरनाक',
  'मेरे', 'घर', 'हमारे', 'कृपया', 'अरे', 'और', 'यह', 'वह', 'इस', 'उस', 'कोई', 'नया', 'पुराना',
  'गड्ढा', 'गड्ढे', 'कचरा', 'कचड़ा', 'कूड़ा', 'गंदगी', 'बत्ती', 'लाइट', 'स्ट्रीट', 'समस्या',
  'yahan', 'wahan', 'ek', 'bahut', 'bada', 'badi', 'chhota', 'mere', 'ghar', 'kripaya', 'gaddha', 'gaddhe', 'kachra', 'batti', 'light',
]);
const CITY_WORDS = new Set(['चेन्नई', 'बेंगलुरु', 'बैंगलोर', 'दिल्ली', 'मुंबई', 'हैदराबाद', 'पुणे', 'कोलकाता', 'chennai', 'bengaluru', 'bangalore', 'delhi', 'mumbai', 'hyderabad']);

function cleanCaptured(s) {
  const words = String(s || '').trim().split(/\s+/).filter(Boolean);
  while (words.length && STOP.has(words[0].toLowerCase())) words.shift();
  while (words.length && (STOP.has(words[words.length - 1].toLowerCase()) || CITY_WORDS.has(words[words.length - 1].toLowerCase()))) words.pop();
  return words.join(' ').replace(/^[,.\-]+|[,.\-]+$/g, '').trim();
}

function extractLocation(text, opts = {}) {
  const pool = opts.skipGazetteer ? OTHER_AREAS : ALL_AREAS;
  for (const [hi] of pool) {
    const i = text.indexOf(hi);
    if (i < 0) continue;
    const rest = text.slice(i + hi.length).trim();
    const tokens = rest.split(/\s+/).filter(Boolean);
    const tail = [];
    for (let k = 0; k < Math.min(tokens.length, 4); k++) {
      const tok = tokens[k].replace(/[.,!?।]+$/, '');
      if (/^(?:में|पर|के|का|की|को|से|mein|par)$/i.test(tok)) break;
      if (tok === 'स्ट्रीट' && /^लाइट/u.test(tokens[k + 1] || '')) break;
      const isTail = /^\d/.test(tok) || TAIL_BASES.some((b) => tok.startsWith(b));
      if (!isTail) break;
      tail.push(tok);
    }
    return [hi, ...tail].join(' ');
  }
  // "<name> गली/रोड/स्ट्रीट/चौक" (avoid matching "स्ट्रीट लाइट")
  const m1 = text.match(/((?:[\p{L}\p{M}\d]+\s+){1,3})(गली|रोड|स्ट्रीट(?!\s*लाइट)|मार्ग|चौक|बस\s+स्टॉप)/u);
  if (m1) {
    const prefix = cleanCaptured(m1[1]);
    if (prefix) return `${prefix} ${m1[2]}`;
  }
  // Postposition capture: "<place> में / पर / के पास / के सामने" (supports mixed Latin + Devanagari)
  const m2 = text.match(/([\p{L}\p{M}0-9'’\-]+(?:\s+[\p{L}\p{M}0-9'’\-]+){0,4})\s+(?:में|पर|के\s+पास|के\s+सामने|के\s+नजदीक|mein|par|ke\s+paas|ke\s+samne)(?=\s|$|[,.!?।])/iu);
  if (m2) {
    const loc = cleanCaptured(m2[1]);
    if (loc && loc.length >= 2) return loc;
  }
  return null;
}

function toEnglish(text) {
  let t = text;
  for (const [hi, en] of ALL_AREAS) t = t.split(hi).join(en);
  t = t.replace(/बस\s+स्टॉप/g, 'Bus Stop');
  t = t.replace(/(\d+)(?:वीं|वां|वें)/g, (_, n) => {
    const v = Number(n) % 100;
    const suffix = v >= 11 && v <= 13 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[Number(n) % 10] || 'th';
    return `${n}${suffix}`;
  });
  for (const [hi, en] of Object.entries(TAIL_EN)) t = t.split(hi).join(en);
  return t;
}

export default {
  code: 'hi',
  speechLang: 'hi-IN',

  statusPatterns: [
    /स्थिति/u, /स्टेटस/u, /मेरी\s*शिकायत/u, /शिकायत\s*(?:का|की|कहां|कहाँ)/u, /ट्रैक/u, /हल\s*हुई/u,
    /\b(?:status|meri\s*shikayat|shikayat\s*ka\s*haal)\b/i,
  ],

  categoryKeywords: {
    POTHOLE: [
      [/गड्ढ[ाेैों]?/u, 3],
      [/सड़क\s*(?:टूटी|टूटा|खराब|धंस|धँस|उखड़)/u, 3],
      [/रोड\s*(?:टूटी|टूटा|खराब|धंस)/u, 3],
      [/रास्ता\s*(?:टूटा|टूटी|खराब)/u, 3],
      [/पॉ?ट\s?होल/u, 3],
      [/\b(gaddh?a|gaddh?e|khadd?a|sadak\s+tooti|sadak\s+tuti|road\s+tooti|sadak\s+kharab|pothole)\b/i, 3],
      [/सड़क|रोड/u, 1],
    ],
    GARBAGE: [
      [/कचरा|कचड़ा|कूड़ा/u, 3],
      [/गंदगी|गन्दगी/u, 3],
      [/डस्टबिन|कूड़ेदान/u, 2],
      [/गार्बेज/u, 3],
      [/बदबू|सड़ांध/u, 1],
      [/\b(kachra|kachda|kooda|kuda|gandagi|gandgi|garbage|trash)\b/i, 3],
    ],
    STREETLIGHT: [
      [/स्ट्रीट\s?लाइट/u, 3],
      [/बत्ती|बत्तियां/u, 3],
      [/लाइट\s*(?:बंद|खराब|नहीं|गई|टूटी)/u, 3],
      [/बल्ब\s*(?:बंद|खराब|नहीं|फ्यूज)/u, 3],
      [/लाइट/u, 2],
      [/खंभा|खंभे|अंधेरा|अँधेरा/u, 1],
      [/\b(street\s?light|streetlight|batti|light\s+band|light\s+kharab|andhera)\b/i, 3],
    ],
  },

  severity: {
    high: [
      /बड़ा|बड़ी|गहरा|गहरी|खतरनाक|तुरंत|आपात|अति\s*आवश्यक|दुर्घटना|हादसा|स्कूल|अस्पताल|मुख्य\s*सड़क|मेन\s*रोड/u,
      /\b(?:bada|bahut\s+bada|gahra|khatarnak|turant|urgent|school|hospital|main\s+road|high)\b/i,
    ],
    low: [
      /छोटा|छोटी|हल्का|मामूली|कम/u,
      /\b(?:chhota|chota|halka|mamuli|kam|low)\b/i,
    ],
  },

  locationPrepositions: /(?:में|पर|के\s+पास|के\s+सामने)/iu,
  extractLocation,
  toEnglish,

  gazetteer: [],
  cityPatterns: [/चेन्नई/u, /चैन्नई/u],

  idPrefixPatterns: [/सी\s*एल/gu, /सी\.?\s*एल\.?/gu],
  digitWords: {
    शून्य: '0', सिफर: '0', एक: '1', दो: '2', तीन: '3', चार: '4', पांच: '5', पाँच: '5', छह: '6', 'छः': '6', सात: '7', आठ: '8', नौ: '9',
    shunya: '0', zero: '0', ek: '1', do: '2', teen: '3', char: '4', chaar: '4', paanch: '5', panch: '5', chhah: '6', che: '6', saat: '7', aath: '8', nau: '9',
  },

  commands: {
    yes: /^(?:हाँ|हां|जी\s*हाँ|ठीक\s*है|ठीक|सही\s*है|सही|पक्का|कन्फर्म|दर्ज\s*करें|भेजें)(?:\s|$)|^(?:haan|ha|han|ji\s*haan|theek\s*hai|thik\s*hai|sahi\s*hai|sahi|pakka|confirm|ok|okay|darj\s*karein?)(?:\s|$)/i,
    support: /(?:मेरी\s*आवाज़\s*जोड़ें|मेरा\s*भी\s*समर्थन|मुझे\s*भी\s*यही\s*समस्या|समर्थन\s*करें)|(?:^|\s)(?:meri\s*aawaz\s*jodo|mera\s*bhi|mujhe\s*bhi|add\s*my\s*voice|me\s*too)(?:\s|$)/i,
    no: /^(?:नहीं|ना|गलत|मत\s*करो)(?:\s|$)|^(?:nahi|nahin|na|galat|no|nope)(?:\s|$)/i,
    cancel: /(?:रद्द\s*करें|रद्द\s*करो|कैंसल|छोड़ो|भूल\s*जाओ|बंद\s*करें|बंद\s*करो)|(?:^|\s)(?:radd\s*karo|radd|cancel|chhodo|band\s*karo)(?:\s|$)|^(?:रद्द|रुकें|रुको|रुक|stop|radd|ruko)$/i,
    repeat: /(?:दोबारा\s*(?:बोलो|बोलें|कहो|सुनो)|फिर\s*से\s*(?:बोलो|बोलें|कहो)|वापस\s*बोलो)|(?:^|\s)(?:dobara\s*bolo|phir\s*se\s*bolo|fir\s*se\s*bolo|repeat)(?:\s|$)/i,
    fixed: /(?:ठीक\s*हो\s*गया|ठीक\s*हो\s*गई|सुलझ\s*गया|बन\s*गया|साफ\s*हो\s*गया|हो\s*गया)|(?:^|\s)(?:theek\s*ho\s*gaya|thik\s*ho\s*gaya|ban\s*gaya|saaf\s*ho\s*gaya|fixed|resolved|ho\s*gaya)(?:\s|$)/i,
    notFixed: /(?:नहीं\s*(?:हुआ|हुई|बना|सुधरा)|ठीक\s*नहीं\s*(?:हुआ|हुई)|अभी\s*(?:भी\s*)?(?:वैसा|वही|खराब|बाकी)|साफ\s*नहीं\s*हुआ)|(?:^|\s)(?:nahi\s*hua|theek\s*nahi\s*hua|thik\s*nahi\s*hua|abhi\s*bhi\s*wahi|not\s*fixed)(?:\s|$)/i,
    list: /(?:मेरी\s*शिकायतें|मेरी\s*शिकायतों\s*की\s*सूची|सभी\s*शिकायतें|लिस्ट\s*दिखाओ)|(?:^|\s)(?:meri\s*shikayatein?|shikayat\s*list|list\s*dikhao|my\s*complaints)(?:\s|$)/i,
    statusLast: /(?:आखिरी\s*शिकायत|पिछली\s*शिकायत|मेरी\s*शिकायत\s*की\s*स्थिति|स्टेटस\s*क्या\s*है|हाल\s*क्या\s*है)|(?:^|\s)(?:aakhiri\s*shikayat|pichli\s*shikayat|shikayat\s*ki\s*sthiti|last\s*status|status)(?:\s|$)/i,
    next: /(?:अगली\s*शिकायत|अगला|दूसरी\s*शिकायत)|(?:^|\s)(?:agli\s*shikayat|agla|next)(?:\s|$)/i,
    choiceFirst: /(?:पहला|पहली|एक)|(?:^|\s)(?:pahla|pehla|first|ek|1)(?:\s|$)/i,
    choiceSecond: /(?:दूसरा|दूसरी|दो)|(?:^|\s)(?:doosra|dusra|second|do|2)(?:\s|$)/i,
    exit: /^(?:रुकें|रुको|रुक|बंद\s*करें|बंद\s*करो|बाहर\s*निकलें)(?:\s|$)|^(?:stop|exit|quit|ruko|bas|band\s*karo)(?:\s|$)/i,
    severity: {
      HIGH: /(?:उच्च|ज्यादा|ज़्यादा|गंभीर|तुरंत|आपात|खतरनाक|बड़ा)|(?:^|\s)(?:high|zyada|jyada|gambhir|turant|urgent|khatarnak)(?:\s|$)/i,
      MEDIUM: /(?:मध्यम|सामान्य|औसत)|(?:^|\s)(?:medium|madhyam|samanya|normal)(?:\s|$)/i,
      LOW: /(?:कम|छोटा|मामूली|गंभीर\s*नहीं)|(?:^|\s)(?:low|kam|chhota|mamuli)(?:\s|$)/i,
    },
    severityMention: /(?:गंभीरता|प्राथमिकता|तुरंत|खतरनाक|कम|मध्यम|उच्च)|(?:^|\s)(?:severity|priority|gambhirta|urgent|make\s*it)(?:\s|$)/i,
    setLocation: [
      /(?:स्थान|जगह|पता|लोकेशन)\s*(?:बदलें|बदलो|करें|करो)?\s*(.+)$/u,
      /(?:^|\s)(?:jagah|sthan|location)\s+(?:badlo|badlein|to|is)\s+(.+)$/i,
    ],
    setCategory: [
      /(?:श्रेणी|समस्या|कैटेगरी)\s*(?:बदलें|बदलो)\s*(.+)$/u,
      /(?:^|\s)(?:shreni|category)\s+(?:badlo|to)\s+(.+)$/i,
    ],
    useMyLocation: /^(?:मेरा\s*स्थान\s*(?:उपयोग\s*करें|लें)|मेरी\s*लोकेशन|यहीं|यहाँ\s*हूँ)(?:\s|$)|^(?:meri\s*location|mera\s*sthan|use\s*my\s*location|yahan|here)(?:\s|$)/i,
  },
};
