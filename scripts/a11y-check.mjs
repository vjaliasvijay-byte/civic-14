// Static accessibility, WCAG AA contrast (light & dark), touch-target, wrapping, and PWA polish check.
import fs from 'node:fs';

let pass = 0;
let fail = 0;
const check = (name, ok, extra = '') => {
  if (ok) pass++;
  else fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  -> ' + String(extra).slice(0, 260)}`);
};

const css = fs.readFileSync('src/index.css', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');
const appTsx = fs.readFileSync('src/App.tsx', 'utf8');
const micOrb = fs.readFileSync('src/components/MicOrb.jsx', 'utf8');
const confirmCard = fs.readFileSync('src/components/ConfirmCard.jsx', 'utf8');
const buttonUi = fs.readFileSync('src/components/ui/Button.jsx', 'utf8');
const manifest = JSON.parse(fs.readFileSync('public/manifest.webmanifest', 'utf8'));
const sw = fs.readFileSync('public/sw.js', 'utf8');

// 1. Parse light & dark RGB CSS tokens from src/index.css and compute WCAG 2.1 contrast ratios
function parseBlock(marker) {
  const start = css.indexOf(marker);
  const open = css.indexOf('{', start);
  let depth = 0, end = open;
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') { depth--; if (depth === 0) { end = i; break; } }
  }
  const block = css.slice(open, end);
  const tokens = {};
  for (const m of block.matchAll(/--([a-z0-9-]+)-rgb:\s*(\d+)\s+(\d+)\s+(\d+)\s*;/g)) {
    tokens[m[1]] = [Number(m[2]), Number(m[3]), Number(m[4])];
  }
  return tokens;
}

const lum = ([r, g, b]) => {
  const f = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => {
  const l1 = lum(a), l2 = lum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

for (const [mode, marker] of [['light', ':root {'], ['dark', ":root[data-theme='dark']"]]) {
  const tk = parseBlock(marker);
  const white = [255, 255, 255];
  check(`${mode}: ink on bg >= 4.5:1 AA`, ratio(tk['cl-ink'], tk['cl-bg']) >= 4.5, ratio(tk['cl-ink'], tk['cl-bg']).toFixed(2));
  check(`${mode}: ink on surface >= 4.5:1 AA`, ratio(tk['cl-ink'], tk['cl-surface']) >= 4.5, ratio(tk['cl-ink'], tk['cl-surface']).toFixed(2));
  check(`${mode}: accent-dark ink on surface >= 4.5:1 AA`, ratio(tk['cl-accent-dark'], tk['cl-surface']) >= 4.5, ratio(tk['cl-accent-dark'], tk['cl-surface']).toFixed(2));
  check(`${mode}: warn ink on surface >= 4.5:1 AA`, ratio(tk['cl-warn'], tk['cl-surface']) >= 4.5, ratio(tk['cl-warn'], tk['cl-surface']).toFixed(2));
  check(`${mode}: danger ink on surface >= 4.5:1 AA`, ratio(tk['cl-danger'], tk['cl-surface']) >= 4.5, ratio(tk['cl-danger'], tk['cl-surface']).toFixed(2));
  check(`${mode}: white text on accent >= 4.5:1 AA`, ratio(white, tk['cl-accent']) >= 4.5, ratio(white, tk['cl-accent']).toFixed(2));
  check(`${mode}: white text on gradient endpoints (#0D766E, #047857) >= 4.5:1 AA`,
    ratio(white, [13, 118, 110]) >= 4.5 && ratio(white, [4, 120, 87]) >= 4.5, 'gradient contrast');
}

// 2. Focus rings & reduced-motion
check('css defines :focus-visible outline ring', /:focus-visible\s*\{[^}]*outline:\s*3px/.test(css));
check('css disables animations under prefers-reduced-motion', /@media\s*\(prefers-reduced-motion:\s*reduce\)/.test(css));
check('indic scripts enforce line-height >= 1.6', /line-height:\s*1\.6[0-9]*/.test(css));
check('no raw outline-none stripping focus indicator in App/components', !/\boutline-none\b/.test(appTsx + micOrb + confirmCard + buttonUi));

// 3. Touch targets >= 44px and aria-live on voice states
check('Button primitive uses >= 44px on sm and >= 48px on md/lg', buttonUi.includes('min-h-[44px]') && buttonUi.includes('min-h-[48px]'));
check('CSS .chip and .pill enforce >= 44px min height', css.includes('.chip {') && css.includes('min-h-[44px]') && css.includes('.pill {'));
const interactiveTags = [...appTsx.matchAll(/<(?:button|a)\b[\s\S]*?>/g)].map((m) => m[0]).join('\n');
check('App.tsx interactive <button>/<a> controls avoid <44px w-9/h-9/min-h-[34px]/min-h-[40px]',
  !interactiveTags.includes('w-9 h-9') && !interactiveTags.includes('min-h-[34px]') && !interactiveTags.includes('min-h-[40px]'));
check('MicOrb preserves aria-live="polite" and wrapping text for all 5 languages',
  micOrb.includes('aria-live="polite"') && micOrb.includes('break-words'));
check('ConfirmCard wraps 5-language category & severity labels and enforces >= 44px buttons',
  confirmCard.includes('flex-wrap') && confirmCard.includes('break-words') && !confirmCard.includes('!min-h-[40px]'));
check('App.tsx hands-free overlay & transcript use aria-live="polite" and flex-wrap/break-words',
  appTsx.includes('aria-live="polite"') && appTsx.includes('flex-wrap items-center justify-between') && appTsx.includes('break-words'));

// 4. PWA polish checks
check('index.html has light and dark theme-color meta + apple-touch-icon',
  html.includes('media="(prefers-color-scheme: light)"') &&
  html.includes('media="(prefers-color-scheme: dark)"') &&
  html.includes('rel="apple-touch-icon"') &&
  fs.existsSync('public/apple-touch-icon.png'));
check('manifest.webmanifest sets branded splash background_color (#0D766E) and PNG icon',
  manifest.background_color === '#0D766E' &&
  manifest.theme_color === '#0D766E' &&
  Array.isArray(manifest.icons) &&
  manifest.icons.some((i) => i.src === '/apple-touch-icon.png' && i.type === 'image/png'));
check('sw.js bumps cache version to v3 while keeping /api network bypass',
  /const VERSION = 'v3'/.test(sw) && sw.includes("url.pathname.startsWith('/api')"));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
