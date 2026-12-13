// /pitch: 5 full-screen slides with keyboard arrows, touch swipe, live API proof, and a pure-JS QR SVG.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, AlertTriangle, PlayCircle, Network, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { SUPPORTED_LANGS, makeT } from '@/i18n';

// Pure-JS ISO 18004 QR encoder (Byte mode, ECC-L, versions 1..5, up to 106 UTF-8 bytes).
const QR_VERSIONS = [
  { v: 1, size: 21, data: 19, ec: 7, align: [] },
  { v: 2, size: 25, data: 34, ec: 10, align: [6, 18] },
  { v: 3, size: 29, data: 55, ec: 15, align: [6, 22] },
  { v: 4, size: 33, data: 80, ec: 20, align: [6, 26] },
  { v: 5, size: 37, data: 108, ec: 26, align: [6, 30] },
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function rsGenerator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= poly[j] === 0 ? 0 : GF_EXP[(GF_LOG[poly[j]] + GF_LOG[factor]) % 255];
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data, ecLen) {
  const gen = rsGenerator(ecLen);
  const res = new Array(data.length + ecLen).fill(0);
  for (let i = 0; i < data.length; i++) res[i] = data[i];
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      const logC = GF_LOG[coef];
      for (let j = 1; j < gen.length; j++) {
        if (gen[j] !== 0) res[i + j] ^= GF_EXP[(logC + GF_LOG[gen[j]]) % 255];
      }
    }
  }
  return res.slice(data.length);
}

function encodeQrMatrix(text) {
  const bytes = new TextEncoder().encode(String(text || 'https://civicladder.local'));
  const ver = QR_VERSIONS.find((q) => bytes.length + 2 <= q.data) || QR_VERSIONS[QR_VERSIONS.length - 1];
  const payload = bytes.slice(0, ver.data - 2);
  const bits = [];
  const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  pushBits(0b0100, 4); // Byte mode
  pushBits(payload.length, 8);
  for (const b of payload) pushBits(b, 8);
  for (let i = 0; i < 4 && bits.length < ver.data * 8; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  const dataBytes = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    dataBytes.push(byte);
  }
  const pad = [0xec, 0x11];
  for (let i = 0; dataBytes.length < ver.data; i++) dataBytes.push(pad[i % 2]);
  const allBytes = [...dataBytes, ...rsRemainder(dataBytes, ver.ec)];

  const n = ver.size;
  const mat = Array.from({ length: n }, () => new Array(n).fill(null));
  const reserved = Array.from({ length: n }, () => new Array(n).fill(false));
  const setMod = (r, c, v) => {
    if (r >= 0 && r < n && c >= 0 && c < n) { mat[r][c] = v ? 1 : 0; reserved[r][c] = true; }
  };
  const finder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark = inside && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setMod(r0 + dr, c0 + dc, dark);
      }
    }
  };
  finder(0, 0);
  finder(0, n - 7);
  finder(n - 7, 0);

  for (const r0 of ver.align) {
    for (const c0 of ver.align) {
      if ((r0 === 6 && c0 === 6) || (r0 === 6 && c0 > n - 10) || (r0 > n - 10 && c0 === 6)) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setMod(r0 + dr, c0 + dc, dark);
        }
      }
    }
  }
  for (let i = 8; i < n - 8; i++) {
    if (!reserved[6][i]) setMod(6, i, i % 2 === 0);
    if (!reserved[i][6]) setMod(i, 6, i % 2 === 0);
  }
  setMod(4 * ver.v + 9, 8, 1);

  // Reserve format info cells before placing data bits
  for (let i = 0; i < 9; i++) {
    if (i !== 6) { reserved[8][i] = true; reserved[i][8] = true; }
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][n - 1 - i] = true;
    reserved[n - 1 - i][8] = true;
  }

  const stream = [];
  for (const b of allBytes) for (let i = 7; i >= 0; i--) stream.push((b >> i) & 1);
  let idx = 0;
  let dir = -1;
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < n; step++) {
      const r = dir === -1 ? n - 1 - step : step;
      for (let cOff = 0; cOff < 2; cOff++) {
        const c = col - cOff;
        if (!reserved[r][c]) {
          mat[r][c] = idx < stream.length ? stream[idx++] : 0;
        }
      }
    }
    dir = -dir;
  }

  // Pick mask 0 with valid ECC-L format bits (ECC L = 01, mask 0 = 000 -> data=8 -> BCH+0x5412 = 0x77c4)
  const maskMat = mat.map((row, r) => row.map((v, c) => (reserved[r][c] ? v : v ^ (((r + c) % 2) === 0 ? 1 : 0))));
  const fmt = 0x77c4; // 15-bit format string for ECC-L (01), mask 0 (000)
  const fmtCoords1 = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  const fmtCoords2 = [
    [n - 1, 8], [n - 2, 8], [n - 3, 8], [n - 4, 8], [n - 5, 8], [n - 6, 8], [n - 7, 8],
    [8, n - 8], [8, n - 7], [8, n - 6], [8, n - 5], [8, n - 4], [8, n - 3], [8, n - 2], [8, n - 1],
  ];
  for (let i = 0; i < 15; i++) {
    const bit = (fmt >> (14 - i)) & 1;
    maskMat[fmtCoords1[i][0]][fmtCoords1[i][1]] = bit;
    maskMat[fmtCoords2[i][0]][fmtCoords2[i][1]] = bit;
  }
  return maskMat;
}

function QrSvg({ url, label }) {
  const matrix = useMemo(() => encodeQrMatrix(url), [url]);
  const n = matrix.length;
  return (
    <div className="inline-flex flex-col items-center gap-1.5 rounded-2xl bg-white p-3 border border-ink/10 shadow-sm">
      <svg
        viewBox={`-2 -2 ${n + 4} ${n + 4}`}
        className="w-28 h-28 sm:w-32 sm:h-32"
        role="img"
        aria-label={label}
        shapeRendering="crispEdges"
      >
        <rect x={-2} y={-2} width={n + 4} height={n + 4} fill="#FFFFFF" />
        {matrix.map((row, r) =>
          row.map((cell, c) => (cell ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#14213D" /> : null))
        )}
      </svg>
      <span className="text-[11px] font-semibold text-ink/70 text-center max-w-[140px] break-all">{url}</span>
    </div>
  );
}

export default function Pitch() {
  const [lang, setLang] = useState(() => {
    try {
      const v = localStorage.getItem('civicladder.lang');
      return SUPPORTED_LANGS.includes(v) ? v : 'en';
    } catch { return 'en'; }
  });
  const t = makeT(lang);
  const [slide, setSlide] = useState(0);
  const [analytics, setAnalytics] = useState(null);
  const [evidence, setEvidence] = useState(null);
  const touchXRef = useRef(null);
  const total = 5;

  const liveUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    Promise.all([
      fetch('/api/analytics').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch('/api/evidence').then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]).then(([a, e]) => {
      if (a) setAnalytics(a);
      if (e) setEvidence(e);
    });
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') setSlide((s) => Math.min(total - 1, s + 1));
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') setSlide((s) => Math.max(0, s - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const onTouchStart = (e) => { touchXRef.current = e.touches?.[0]?.clientX ?? null; };
  const onTouchEnd = (e) => {
    if (touchXRef.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchXRef.current;
    const dx = endX - touchXRef.current;
    touchXRef.current = null;
    if (dx < -40) setSlide((s) => Math.min(total - 1, s + 1));
    else if (dx > 40) setSlide((s) => Math.max(0, s - 1));
  };

  const mlEntries = evidence?.accuracyMultilang?.languages ? Object.entries(evidence.accuracyMultilang.languages) : [];
  const cs = analytics?.coreSteps;

  return (
    <div
      className="min-h-screen bg-cream flex flex-col justify-between p-4 sm:p-6"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Top navigation bar */}
      <header className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <a href="/" className="btn-secondary !min-h-[40px] text-sm inline-flex items-center gap-1.5">
            <ArrowLeft size={14} /> {t('pitch.backApp')}
          </a>
          <span className="text-xs font-bold uppercase tracking-wider text-accent-dark bg-accent-wash rounded-full px-3 py-1">
            {t('pitch.slideOf', { n: slide + 1, total })}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SUPPORTED_LANGS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              className={`chip !min-h-[34px] !px-2.5 text-xs ${lang === l ? '!bg-accent !text-white !border-accent' : ''}`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      {/* Main full-screen slide */}
      <main className="max-w-5xl w-full mx-auto my-4 flex-1 flex items-center">
        <section className="card w-full p-6 sm:p-10 min-h-[430px] flex flex-col justify-between gap-6">
          {slide === 0 && (
            <div className="space-y-4">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-ink">{t('pitch.s1Title')}</h1>
              <p className="text-base sm:text-xl font-semibold text-accent-dark">{t('pitch.s1Subtitle')}</p>
              <ul className="space-y-3 text-sm sm:text-base text-ink/80 list-disc pl-5">
                <li>{t('pitch.s1Point1')}</li>
                <li>{t('pitch.s1Point2')}</li>
                <li>{t('pitch.s1Point3')}</li>
              </ul>
            </div>
          )}

          {slide === 1 && (
            <div className="space-y-4">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-ink">{t('pitch.s2Title')}</h1>
              <p className="text-base sm:text-xl font-semibold text-accent-dark">{t('pitch.s2Subtitle')}</p>
              <ul className="space-y-3 text-sm sm:text-base text-ink/80 list-disc pl-5">
                <li>{t('pitch.s2Point1')}</li>
                <li>{t('pitch.s2Point2')}</li>
                <li>{t('pitch.s2Point3')}</li>
              </ul>
            </div>
          )}

          {slide === 2 && (
            <div className="space-y-4">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-ink">{t('pitch.s3Title')}</h1>
              <p className="text-base sm:text-lg font-semibold text-accent-dark">{t('pitch.s3Subtitle')}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-cream border border-ink/10 p-3.5 font-semibold">{t('pitch.s3L1')}</div>
                <div className="rounded-2xl bg-cream border border-ink/10 p-3.5 font-semibold">{t('pitch.s3L2')}</div>
                <div className="rounded-2xl bg-warn-wash border border-warn/25 p-3.5 font-semibold text-warn">{t('pitch.s3L3')}</div>
                <div className="rounded-2xl bg-danger-wash border border-danger/25 p-3.5 font-semibold text-danger">{t('pitch.s3L4')}</div>
              </div>
              <p className="text-xs sm:text-sm text-ink/75">{t('pitch.s3Note')}</p>
            </div>
          )}

          {slide === 3 && (
            <div className="space-y-4">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-ink">{t('pitch.s4Title')}</h1>
              <p className="text-sm sm:text-base text-ink/70">{t('pitch.s4Subtitle')}</p>
              {analytics && (
                <div className="rounded-2xl bg-accent-wash border border-accent/25 px-4 py-3 text-sm font-bold text-accent-dark flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  {t('pitch.s4Counts', {
                    total: analytics.totals?.all ?? 0,
                    real: analytics.totals?.real ?? 0,
                    sample: analytics.totals?.sample ?? 0,
                  })}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                {evidence?.accuracy && (
                  <div className="rounded-xl bg-cream border border-ink/10 p-3 font-semibold">
                    {t('pitch.s4EnOffscript', { n: evidence.accuracy.phrases, pct: evidence.accuracy.fullyCorrectPct })}
                  </div>
                )}
                {evidence?.accuracy?.heldOut && (
                  <div className="rounded-xl bg-cream border border-ink/10 p-3 font-semibold">
                    {t('pitch.s4EnHeldout', { n: evidence.accuracy.heldOut.phrases, pct: evidence.accuracy.heldOut.fullyCorrectPct })}
                  </div>
                )}
                {mlEntries.map(([code, m]) => (
                  <div key={code} className="rounded-xl bg-cream border border-ink/10 p-3 font-semibold">
                    {t('pitch.s4Multilang', {
                      lang: code,
                      n: m.phrases,
                      pct: m.fullyCorrectPct,
                      cmds: `${m.commandsPassed}/${m.commandsTested}`,
                    })}
                  </div>
                ))}
              </div>
              {evidence?.liveCorrectionRate && (
                <p className="text-xs text-ink/75 font-semibold">
                  {t('pitch.s4LiveTitle', {
                    n: evidence.liveCorrectionRate.n ?? 0,
                    corePct: cs?.voicePct ?? '—',
                    coreN: cs?.n ?? 0,
                  })}
                </p>
              )}
              <div className="rounded-xl bg-warn-wash border border-warn/30 p-3 text-xs sm:text-sm text-warn font-semibold flex items-center gap-2">
                <AlertTriangle size={16} className="shrink-0" /> {t('pitch.s4NotMeasured')}
              </div>
            </div>
          )}

          {slide === 4 && (
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-3 flex-1">
                <h1 className="text-2xl sm:text-4xl font-extrabold text-ink">{t('pitch.s5Title')}</h1>
                <p className="text-base text-accent-dark font-semibold">{t('pitch.s5Subtitle')}</p>
                <ul className="space-y-2 text-sm text-ink/80 list-disc pl-5">
                  <li>{t('pitch.s5Risk1')}</li>
                  <li>{t('pitch.s5Risk2')}</li>
                  <li>{t('pitch.s5Next1')}</li>
                  <li>{t('pitch.s5Next2')}</li>
                </ul>
                <div className="flex flex-wrap gap-2 pt-2">
                  <a href="/demo" className="btn-primary !min-h-[40px] text-sm inline-flex items-center gap-1.5">
                    <PlayCircle size={15} /> {t('pitch.s5OpenDemo')}
                  </a>
                  <a href="/architecture" className="btn-secondary !min-h-[40px] text-sm inline-flex items-center gap-1.5">
                    <Network size={15} /> {t('pitch.s5OpenArch')}
                  </a>
                  <a href="/risks" className="btn-secondary !min-h-[40px] text-sm inline-flex items-center gap-1.5">
                    <ShieldAlert size={15} /> {t('pitch.s5OpenRisks')}
                  </a>
                </div>
              </div>
              <div className="shrink-0 self-center">
                <QrSvg url={liveUrl} label={t('pitch.qrLabel')} />
                <div className="text-xs font-semibold text-ink/60 text-center mt-1.5">{t('pitch.qrLabel')}</div>
              </div>
            </div>
          )}

          {/* Footer controls inside slide card */}
          <div className="pt-4 border-t border-ink/10 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ink/50">{t('pitch.swipeHint')}</span>
            <div className="flex items-center gap-2">
              {Array.from({ length: total }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Slide ${i + 1}`}
                  onClick={() => setSlide(i)}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${i === slide ? 'bg-accent' : 'bg-ink/20'}`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={slide === 0}
                onClick={() => setSlide((s) => Math.max(0, s - 1))}
                className="btn-secondary !min-h-[40px] text-sm inline-flex items-center gap-1"
              >
                <ChevronLeft size={16} /> {t('pitch.prev')}
              </button>
              <button
                type="button"
                disabled={slide === total - 1}
                onClick={() => setSlide((s) => Math.min(total - 1, s + 1))}
                className="btn-primary !min-h-[40px] text-sm inline-flex items-center gap-1"
              >
                {t('pitch.next')} <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
