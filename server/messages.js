// Server-side spoken/display replies, per language. Adding a language = adding a block here.

const DATE_OPTS = { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true };
const LOCALES = { en: 'en-IN', hi: 'hi-IN', ta: 'ta-IN', kn: 'kn-IN', te: 'te-IN' };
const ID_PREFIXES = { en: 'C L', hi: 'सी एल', ta: 'சி எல்', kn: 'ಸಿ ಎಲ್', te: 'సి ఎల్' };

export function friendlyDate(iso, lang = 'en') {
  return new Date(iso).toLocaleString(LOCALES[lang] || 'en-IN', DATE_OPTS);
}

// "CL-1003" -> "C L 1 0 0 3" (English) / "சி எல் 1 0 0 3" (Tamil), so TTS reads it digit by digit.
export function spokenId(id, lang = 'en') {
  const digits = id.replace(/^CL-?/i, '').split('').join(' ');
  return `${ID_PREFIXES[lang] || ID_PREFIXES.en} ${digits}`;
}

const LEVELS = {
  en: { 1: 'Junction Engineer', 2: 'Assistant Engineer', 3: 'Executive Engineer', 4: 'Zonal Officer' },
  hi: { 1: 'जंक्शन इंजीनियर', 2: 'सहायक इंजीनियर', 3: 'कार्यकारी इंजीनियर', 4: 'क्षेत्रीय अधिकारी' },
  ta: { 1: 'சந்திப்பு பொறியாளர்', 2: 'உதவி பொறியாளர்', 3: 'செயல் பொறியாளர்', 4: 'மண்டல அதிகாரி' },
  kn: { 1: 'ಜಂಕ್ಷನ್ ಇಂಜಿನಿಯರ್', 2: 'ಸಹಾಯಕ ಇಂಜಿನಿಯರ್', 3: 'ಕಾರ್ಯನಿರ್ವಾಹಕ ಇಂಜಿನಿಯರ್', 4: 'ವಲಯ ಅಧಿಕಾರಿ' },
  te: { 1: 'జంక్షన్ ఇంజనీర్', 2: 'సహాయ ఇంజనీర్', 3: 'కార్యనిర్వాహక ఇంజనీర్', 4: 'జోనల్ అధికారి' },
};
// Tamil grammar: "with the X" needs the dative form.
const LEVELS_TA_WITH = { 1: 'சந்திப்பு பொறியாளரிடம்', 2: 'உதவி பொறியாளரிடம்', 3: 'செயல் பொறியாளரிடம்', 4: 'மண்டல அதிகாரியிடம்' };

const CATEGORIES = {
  en: { POTHOLE: 'pothole', GARBAGE: 'garbage', STREETLIGHT: 'streetlight' },
  hi: { POTHOLE: 'गड्ढे', GARBAGE: 'कचरे', STREETLIGHT: 'स्ट्रीटलाइट' },
  ta: { POTHOLE: 'குழி', GARBAGE: 'குப்பை', STREETLIGHT: 'தெரு விளக்கு' },
  kn: { POTHOLE: 'ಗುಂಡಿ', GARBAGE: 'ಕಸ', STREETLIGHT: 'ಬೀದಿ ದೀಪ' },
  te: { POTHOLE: 'గుంత', GARBAGE: 'చెత్త', STREETLIGHT: 'వీధి దీపం' },
};

const TEXT = {
  en: {
    askId: 'Please tell me your complaint ID, for example C L 1001.',
    askIdDisplay: 'Please tell me your complaint ID, for example CL-1001.',
    notFound: (id) => `I could not find complaint ${id}. Please check the ID and try again.`,
    unknown: 'I can help you report a pothole, garbage or streetlight problem, or check a complaint status. Please try again.',
    resolved: (id, cat, loc) => `Complaint ${id}, a ${cat} on ${loc}, has been resolved. Thank you for your patience.`,
    open: (id, cat, loc, level, n, date) => `Complaint ${id}, a ${cat} on ${loc}, is currently with the ${level}, level ${n} of 4. The deadline is ${date}.`,
    clarify: 'Is it a pothole, garbage or a streetlight problem?',
    clarifyLocation: (x, y) => `Did you mean ${x} or ${y}?`,
    moreDeviceComplaints: (n) => ` You have ${n} complaints on this device. Say next to hear the next one, or list for all.`,
  },
  hi: {
    askId: 'कृपया अपनी शिकायत आईडी बताएं, उदाहरण के लिए सी एल 1 0 0 1।',
    askIdDisplay: 'कृपया अपनी शिकायत आईडी बताएं, जैसे CL-1001।',
    notFound: (id) => `शिकायत ${id} नहीं मिली। कृपया आईडी जांचकर फिर से प्रयास करें।`,
    unknown: 'मैं गड्ढे, कचरे या स्ट्रीटलाइट की समस्या दर्ज करने या स्थिति जांचने में मदद कर सकता हूँ। कृपया पुनः प्रयास करें।',
    resolved: (id, cat, loc) => `शिकायत ${id}, ${loc} पर ${cat} की समस्या, सुलझा ली गई है। धैर्य के लिए धन्यवाद।`,
    open: (id, cat, loc, level, n, date) => `शिकायत ${id}, ${loc} पर ${cat} की समस्या, अभी ${level} के पास है। स्तर ${n} / 4। समय-सीमा ${date} है।`,
    clarify: 'क्या यह गड्ढे, कचरे या स्ट्रीटलाइट की समस्या है?',
    clarifyLocation: (x, y) => `क्या आपका मतलब ${x} या ${y} था?`,
    moreDeviceComplaints: (n) => ` इस डिवाइस पर आपकी ${n} शिकायतें हैं। अगली सुनने के लिए अगला कहें, या सभी के लिए सूची कहें।`,
  },
  ta: {
    askId: 'உங்கள் புகார் எண்ணைச் சொல்லுங்கள், எடுத்துக்காட்டாக சி எல் 1 0 0 1.',
    askIdDisplay: 'உங்கள் புகார் எண்ணைச் சொல்லுங்கள், எ.கா. CL-1001.',
    notFound: (id) => `புகார் ${id} கிடைக்கவில்லை. எண்ணைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.`,
    unknown: 'குழி, குப்பை அல்லது தெரு விளக்கு புகாரைப் பதிவு செய்ய அல்லது புகாரின் நிலையைப் பார்க்க உதவுகிறேன். மீண்டும் முயற்சிக்கவும்.',
    resolved: (id, cat, loc) => `புகார் ${id}, ${loc} இடத்தில் ${cat}, தீர்க்கப்பட்டுவிட்டது. பொறுமைக்கு நன்றி.`,
    open: (id, cat, loc, level, n, date) => `புகார் ${id}, ${loc} இடத்தில் ${cat}, தற்போது ${level} உள்ளது. நிலை ${n} / 4. காலக்கெடு ${date}.`,
    clarify: 'அது குழி, குப்பை அல்லது தெரு விளக்கு பிரச்சனையா?',
    clarifyLocation: (x, y) => `நீங்கள் ${x} அல்லது ${y} என்று கூறினீர்களா?`,
    moreDeviceComplaints: (n) => ` இந்த சாதனத்தில் உங்களுக்கு ${n} புகார்கள் உள்ளன. அடுத்ததைக் கேட்க அடுத்தது என்றும், அனைத்திற்கும் பட்டியல் என்றும் சொல்லுங்கள்.`,
  },
  kn: {
    askId: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ದೂರು ಸಂಖ್ಯೆಯನ್ನು ಹೇಳಿ, ಉದಾಹರಣೆಗೆ ಸಿ ಎಲ್ 1 0 0 1.',
    askIdDisplay: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ದೂರು ಸಂಖ್ಯೆಯನ್ನು ಹೇಳಿ, ಉದಾ. CL-1001.',
    notFound: (id) => `ದೂರು ${id} ಸಿಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸಂಖ್ಯೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.`,
    unknown: 'ಗುಂಡಿ, ಕಸ ಅಥವಾ ಬೀದಿ ದೀಪದ ಸಮಸ್ಯೆ ದಾಖಲಿಸಲು ಅಥವಾ ದೂರಿನ ಸ್ಥಿತಿ ನೋಡಲು ನಾನು ಸಹಾಯ ಮಾಡಬಲ್ಲೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    resolved: (id, cat, loc) => `ದೂರು ${id}, ${loc} ನಲ್ಲಿ ${cat} ಸಮಸ್ಯೆ, ಪರಿಹರಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ತಾಳ್ಮೆಗೆ ಧನ್ಯವಾದಗಳು.`,
    open: (id, cat, loc, level, n, date) => `ದೂರು ${id}, ${loc} ನಲ್ಲಿ ${cat} ಸಮಸ್ಯೆ, ಪ್ರಸ್ತುತ ${level} ಬಳಿ ಇದೆ. ಹಂತ ${n} / 4. ಕೊನೆಯ ದಿನಾಂಕ ${date}.`,
    clarify: 'ಅದು ಗುಂಡಿ, ಕಸ ಅಥವಾ ಬೀದಿ ದೀಪದ ಸಮಸ್ಯೆಯೇ?',
    clarifyLocation: (x, y) => `ನೀವು ${x} ಅಥವಾ ${y} ಎಂದು ಹೇಳಿದಿರಾ?`,
    moreDeviceComplaints: (n) => ` ಈ ಸಾಧನದಲ್ಲಿ ನಿಮ್ಮ ${n} ದೂರುಗಳಿವೆ. ಮುಂದಿನದನ್ನು ಕೇಳಲು ಮುಂದೆ ಎಂದು, ಅಥವಾ ಎಲ್ಲದಕ್ಕೂ ಪಟ್ಟಿ ಎಂದು ಹೇಳಿ.`,
  },
  te: {
    askId: 'దయచేసి మీ ఫిర్యాదు ఐడి చెప్పండి, ఉదాహరణకు సి ఎల్ 1 0 0 1.',
    askIdDisplay: 'దయచేసి మీ ఫిర్యాదు ఐడి చెప్పండి, ఉదా. CL-1001.',
    notFound: (id) => `ఫిర్యాదు ${id} కనుగొనబడలేదు. దయచేసి ఐడి సరిచూసి మళ్లీ ప్రయత్నించండి.`,
    unknown: 'గుంత, చెత్త లేదా వీధి దీపం సమస్యను నమోదు చేయడానికి లేదా స్థితి చూడటానికి నేను సహాయం చేయగలను. దయచేసి మళ్లీ ప్రయత్నించండి.',
    resolved: (id, cat, loc) => `ఫిర్యాదు ${id}, ${loc} వద్ద ${cat} సమస్య, పరిష్కరించబడింది. మీ సహనానికి ధన్యవాదాలు.`,
    open: (id, cat, loc, level, n, date) => `ఫిర్యాదు ${id}, ${loc} వద్ద ${cat} సమస్య, ప్రస్తుతం ${level} వద్ద ఉంది. స్థాయి ${n} / 4. గడువు ${date}.`,
    clarify: 'అది గుంత, చెత్త లేదా వీధి దీపం సమస్యనా?',
    clarifyLocation: (x, y) => `మీరు ${x} లేదా ${y} అని అన్నారా?`,
    moreDeviceComplaints: (n) => ` ఈ పరికరంలో మీకు ${n} ఫిర్యాదులు ఉన్నాయి. తదుపరి వినడానికి తర్వాత అని, లేదా అన్నీ వినడానికి జాబితా అని చెప్పండి.`,
  },
};

const pick = (lang) => (TEXT[lang] ? lang : 'en');

export function askIdReply(lang) {
  const l = pick(lang);
  return { spokenReply: TEXT[l].askId, displayReply: TEXT[l].askIdDisplay };
}

export function notFoundReply(id, lang) {
  const l = pick(lang);
  return {
    spokenReply: TEXT[l].notFound(id.split('').join(' ')),
    displayReply: TEXT[l].notFound(id),
  };
}

export function unknownReply(lang) {
  const l = pick(lang);
  return { spokenReply: TEXT[l].unknown, displayReply: TEXT[l].unknown };
}

function statusText(c, lang, spoken, opts = {}) {
  const l = pick(lang);
  const id = spoken ? spokenId(c.id, l) : c.id;
  const cat = (CATEGORIES[l] || CATEGORIES.en)[c.category] || c.category.toLowerCase();
  const base = c.status === 'RESOLVED'
    ? TEXT[l].resolved(id, cat, c.location_text)
    : TEXT[l].open(id, cat, c.location_text, (l === 'ta' ? LEVELS_TA_WITH[c.current_level] : (LEVELS[l] || LEVELS.en)[c.current_level]) || `level ${c.current_level}`, c.current_level, friendlyDate(c.level_deadline, l));
  const extra = opts.total > 1 ? TEXT[l].moreDeviceComplaints(opts.total) : '';
  return base + extra;
}

export function statusReply(c, lang, opts = {}) {
  return { spokenReply: statusText(c, lang, true, opts), displayReply: statusText(c, lang, false, opts) };
}

// Clarifying question when the category is missing or the confidence is low.
export function clarifyCategoryReply(lang) {
  const l = pick(lang);
  const msg = TEXT[l].clarify;
  return { spokenReply: msg, displayReply: msg };
}

// Clarifying question when the top two fuzzy place matches are close ("Did you mean X or Y?").
export function clarifyLocationReply(options, lang) {
  const l = pick(lang);
  const msg = TEXT[l].clarifyLocation(options[0], options[1]);
  return { spokenReply: msg, displayReply: msg };
}
