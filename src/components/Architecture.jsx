// /architecture: SVG end-to-end data flow with every fallback path explicitly marked.
import { useEffect, useState } from 'react';
import { ArrowLeft, Network, Presentation } from 'lucide-react';
import { SUPPORTED_LANGS, makeT } from '@/i18n';

export default function Architecture() {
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

  const fallbacks = [
    { key: 'fbNoAsr', desc: 'fbNoAsrDesc', code: 'src/voice/voiceAdapter.js, src/App.tsx' },
    { key: 'fbNoTts', desc: 'fbNoTtsDesc', code: 'src/voice/voiceAdapter.js, src/voice/handsFree.js' },
    { key: 'fbOffline', desc: 'fbOfflineDesc', code: 'src/offline/queue.js, src/api/connection.js' },
    { key: 'fbDb', desc: 'fbDbDesc', code: 'server/db.js' },
    { key: 'fbWebhook', desc: 'fbWebhookDesc', code: 'server/notify.js' },
  ];

  return (
    <div className="min-h-screen bg-cream pb-12">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <Network className="text-accent" /> {t('arch.title')}
            </h1>
            <p className="text-sm text-ink/65 mt-0.5">{t('arch.subtitle')}</p>
          </div>
          <div className="flex gap-2">
            <a href="/pitch" className="btn-secondary text-sm !min-h-[40px] inline-flex items-center gap-1.5">
              <Presentation size={14} /> {t('arch.backPitch')}
            </a>
            <a href="/" className="btn-secondary text-sm !min-h-[40px] inline-flex items-center gap-1.5">
              <ArrowLeft size={14} /> {t('arch.backApp')}
            </a>
          </div>
        </div>

        {/* SVG data-flow diagram */}
        <section className="card p-5 overflow-x-auto">
          <h2 className="font-bold text-sm text-ink/75 mb-3">{t('arch.diagramCaption')}</h2>
          <svg viewBox="0 0 920 360" className="w-full min-w-[680px] h-auto" role="img" aria-label={t('arch.diagramCaption')}>
            <defs>
              <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E" />
              </marker>
              <marker id="arrFb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#B45309" />
              </marker>
            </defs>

            {/* Primary flow row 1: Speech -> Script -> Pack -> Extractor -> ConfirmCard */}
            <rect x="12" y="24" width="156" height="58" rx="12" fill="#F0FDFA" stroke="#0F766E" strokeWidth="1.5" />
            <text x="90" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14213D">{t('arch.nodeSpeech')}</text>
            <text x="90" y="66" textAnchor="middle" fontSize="10" fill="#0F766E">voiceAdapter / input</text>

            <line x1="168" y1="53" x2="196" y2="53" stroke="#0F766E" strokeWidth="2" markerEnd="url(#arr)" />

            <rect x="198" y="24" width="156" height="58" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
            <text x="276" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14213D">{t('arch.nodeScript')}</text>
            <text x="276" y="66" textAnchor="middle" fontSize="10" fill="#475569">detectScript(text)</text>

            <line x1="354" y1="53" x2="382" y2="53" stroke="#0F766E" strokeWidth="2" markerEnd="url(#arr)" />

            <rect x="384" y="24" width="156" height="58" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
            <text x="462" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14213D">{t('arch.nodePack')}</text>
            <text x="462" y="66" textAnchor="middle" fontSize="10" fill="#475569">packs/&#123;en,hi,ta,kn,te&#125;</text>

            <line x1="540" y1="53" x2="568" y2="53" stroke="#0F766E" strokeWidth="2" markerEnd="url(#arr)" />

            <rect x="570" y="24" width="160" height="58" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
            <text x="650" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14213D">{t('arch.nodeExtractor')}</text>
            <text x="650" y="66" textAnchor="middle" fontSize="10" fill="#475569">extract.js + clarify</text>

            <line x1="730" y1="53" x2="758" y2="53" stroke="#0F766E" strokeWidth="2" markerEnd="url(#arr)" />

            <rect x="760" y="24" width="148" height="58" rx="12" fill="#F0FDFA" stroke="#0F766E" strokeWidth="1.5" />
            <text x="834" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14213D">{t('arch.nodeConfirm')}</text>
            <text x="834" y="66" textAnchor="middle" fontSize="10" fill="#0F766E">tap / handsFree</text>

            {/* City Gazetteer side lookup into Extractor */}
            <rect x="570" y="114" width="160" height="52" rx="12" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
            <text x="650" y="136" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14213D">{t('arch.nodeGeo')}</text>
            <text x="650" y="153" textAnchor="middle" fontSize="10" fill="#475569">geo/cities/*.js</text>
            <line x1="650" y1="114" x2="650" y2="85" stroke="#0F766E" strokeWidth="1.5" markerEnd="url(#arr)" />

            {/* Confirm -> DB -> Escalation -> Officer -> Outbox */}
            <line x1="834" y1="82" x2="834" y2="206" stroke="#0F766E" strokeWidth="2" markerEnd="url(#arr)" />

            <rect x="752" y="210" width="156" height="58" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
            <text x="830" y="234" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14213D">{t('arch.nodeDb')}</text>
            <text x="830" y="251" textAnchor="middle" fontSize="10" fill="#475569">server/db.js</text>

            <line x1="752" y1="239" x2="720" y2="239" stroke="#0F766E" strokeWidth="2" markerEnd="url(#arr)" />

            <rect x="556" y="210" width="162" height="58" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
            <text x="637" y="234" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14213D">{t('arch.nodeEscalation')}</text>
            <text x="637" y="251" textAnchor="middle" fontSize="10" fill="#475569">escalation.js (L1-L4)</text>

            <line x1="556" y1="239" x2="524" y2="239" stroke="#0F766E" strokeWidth="2" markerEnd="url(#arr)" />

            <rect x="360" y="210" width="162" height="58" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
            <text x="441" y="234" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14213D">{t('arch.nodeOfficer')}</text>
            <text x="441" y="251" textAnchor="middle" fontSize="10" fill="#475569">routes/officer.js</text>

            <line x1="360" y1="239" x2="328" y2="239" stroke="#0F766E" strokeWidth="2" markerEnd="url(#arr)" />

            <rect x="164" y="210" width="162" height="58" rx="12" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
            <text x="245" y="234" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14213D">{t('arch.nodeOutbox')}</text>
            <text x="245" y="251" textAnchor="middle" fontSize="10" fill="#475569">notify.js (outbox)</text>

            {/* Fallback markers (amber dashed) */}
            <rect x="12" y="114" width="156" height="40" rx="8" fill="#FEF3C7" stroke="#B45309" strokeDasharray="4 3" />
            <text x="90" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E">Fallback: No ASR -&gt; Type</text>
            <line x1="90" y1="82" x2="90" y2="112" stroke="#B45309" strokeDasharray="4 3" markerEnd="url(#arrFb)" />

            <rect x="198" y="114" width="170" height="40" rx="8" fill="#FEF3C7" stroke="#B45309" strokeDasharray="4 3" />
            <text x="283" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E">Fallback: No TTS -&gt; On-screen</text>
            <line x1="168" y1="70" x2="220" y2="112" stroke="#B45309" strokeDasharray="4 3" markerEnd="url(#arrFb)" />

            <rect x="384" y="114" width="168" height="40" rx="8" fill="#FEF3C7" stroke="#B45309" strokeDasharray="4 3" />
            <text x="468" y="138" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E">Fallback: Offline queue</text>
            <line x1="760" y1="76" x2="554" y2="128" stroke="#B45309" strokeDasharray="4 3" markerEnd="url(#arrFb)" />

            <rect x="752" y="294" width="156" height="40" rx="8" fill="#FEF3C7" stroke="#B45309" strokeDasharray="4 3" />
            <text x="830" y="318" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E">Fallback: DB atomic recovery</text>
            <line x1="830" y1="268" x2="830" y2="292" stroke="#B45309" strokeDasharray="4 3" markerEnd="url(#arrFb)" />

            <rect x="164" y="294" width="162" height="40" rx="8" fill="#FEF3C7" stroke="#B45309" strokeDasharray="4 3" />
            <text x="245" y="318" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E">Fallback: Outbox simulated=1</text>
            <line x1="245" y1="268" x2="245" y2="292" stroke="#B45309" strokeDasharray="4 3" markerEnd="url(#arrFb)" />
          </svg>
        </section>

        {/* Detailed fallback cards */}
        <section className="card p-5 space-y-3">
          <h2 className="font-bold text-base">{t('arch.fallbacksTitle')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {fallbacks.map((f) => (
              <div key={f.key} className="rounded-2xl bg-warn-wash/70 border border-warn/25 p-4 space-y-1">
                <div className="font-bold text-sm text-warn">{t(`arch.${f.key}`)}</div>
                <p className="text-xs text-ink/80 leading-relaxed">{t(`arch.${f.desc}`)}</p>
                <div className="text-[11px] font-mono text-ink/60 pt-1">{f.code}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
