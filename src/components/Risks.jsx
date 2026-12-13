// /risks: honest register linking every known risk to an existing code-backed mitigation and file path.
import { useEffect, useState } from 'react';
import { ArrowLeft, Presentation, ShieldAlert } from 'lucide-react';
import { SUPPORTED_LANGS, makeT } from '@/i18n';

const ROWS = [
  { id: 'r1', paths: 'docs/accuracy.json, docs/accuracy-multilang.json, src/components/Evidence.jsx, src/components/ConfirmCard.jsx' },
  { id: 'r2', paths: 'docs/TRANSLATION_REVIEW.md, scripts/i18n-parity-test.mjs, src/components/ConfirmCard.jsx' },
  { id: 'r3', paths: 'server/rateLimit.js, server/routes/api.js, server/validate.js' },
  { id: 'r4', paths: 'server/privacy.js, server/routes/extra.js, src/components/Privacy.jsx' },
  { id: 'r5', paths: 'server/routes/officer.js, server/notify.js, src/components/OfficerConsole.jsx' },
  { id: 'r6', paths: 'server/index.js, src/api/connection.js, src/api/client.js' },
  { id: 'r7', paths: 'server/geo.js, server/geo/cities/chennai.js, server/geo/cities/bengaluru.js, server/geo/cities/hyderabad.js, server/geo/cities/delhi.js' },
  { id: 'r8', paths: 'server/escalation.js, server/config.js, src/components/VerifyCard.jsx' },
];

export default function Risks() {
  const [lang] = useState(() => {
    try {
      const v = localStorage.getItem('civicladder.lang');
      return SUPPORTED_LANGS.includes(v) ? v : 'en';
    } catch { return 'en'; }
  });
  const t = makeT(lang);

  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = lang;
  }, [lang]);

  return (
    <div className="min-h-screen bg-cream pb-12">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <ShieldAlert className="text-accent" /> {t('risks.title')}
            </h1>
            <p className="text-sm text-ink/65 mt-0.5">{t('risks.subtitle')}</p>
          </div>
          <div className="flex gap-2">
            <a href="/pitch" className="btn-secondary text-sm !min-h-[40px] inline-flex items-center gap-1.5">
              <Presentation size={14} /> {t('risks.backPitch')}
            </a>
            <a href="/" className="btn-secondary text-sm !min-h-[40px] inline-flex items-center gap-1.5">
              <ArrowLeft size={14} /> {t('risks.backApp')}
            </a>
          </div>
        </div>

        <section className="card p-4 sm:p-6 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-ink/15 text-ink/60">
                <th className="py-2.5 pr-4">{t('risks.colRisk')}</th>
                <th className="py-2.5 px-3">{t('risks.colStatus')}</th>
                <th className="py-2.5 px-3">{t('risks.colMitigation')}</th>
                <th className="py-2.5 pl-3">{t('risks.colCodePath')}</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(({ id, paths }) => (
                <tr key={id} className="border-b border-ink/10 last:border-0 align-top">
                  <td className="py-3 pr-4 font-bold text-ink">{t(`risks.${id}Title`)}</td>
                  <td className="py-3 px-3 text-warn font-semibold">{t(`risks.${id}Status`)}</td>
                  <td className="py-3 px-3 text-ink/80 leading-relaxed">{t(`risks.${id}Mit`)}</td>
                  <td className="py-3 pl-3 font-mono text-[11px] text-accent-dark">{paths}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
