// Indic font loader: each script's Google Fonts stylesheet is injected only when
// that language becomes active, so the home page never downloads unused scripts.
// Every link uses display=swap and the fallback stacks in tailwind.config.js apply
// until the webfont arrives.
const SCRIPT_FONTS = {
  hi: 'Noto+Sans+Devanagari',
  ta: 'Noto+Sans+Tamil',
  kn: 'Noto+Sans+Kannada',
  te: 'Noto+Sans+Telugu',
} as const;

const loaded = new Set<string>();

export function loadScriptFont(lang: string) {
  const family = SCRIPT_FONTS[lang];
  if (!family || loaded.has(lang) || typeof document === 'undefined') return;
  loaded.add(lang);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${family}:wght@400;600;700&display=swap`;
  document.head.appendChild(link);
}

export function loadScriptFonts(langs: string[]) {
  for (const lang of langs) loadScriptFont(lang);
}
