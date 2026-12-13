// /evidence: "Measured, not claimed" — exact sample sizes n, scope, real vs sample,
// and an explicit notice that speech recognition (ASR) accuracy is NOT measured.
import { useEffect, useState } from 'react';
import { ArrowLeft, BarChart3, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { SUPPORTED_LANGS, makeT } from '@/i18n';

export default function Evidence() {
  const [lang] = useState(() => {
    try {
      const v = localStorage.getItem('civicladder.lang');
      return SUPPORTED_LANGS.includes(v) ? v : 'en';
    } catch { return 'en'; }
  });
  const t = makeT(lang);
  const [data, setData] = useState(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    fetch('/api/evidence')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP'))))
      .then((d) => { setData(d); setErr(false); })
      .catch(() => setErr(true));
  }, []);

  if (err && !data) return <div className="p-8 text-center text-danger font-semibold" role="alert">{t('networkError')}</div>;
  if (!data) return <div className="p-8 text-center text-ink/60">{t('loading')}</div>;

  const acc = data.accuracy;
  const multi = data.accuracyMultilang;
  const live = data.liveCorrectionRate;

  const tableRows = [];
  if (acc) {
    tableRows.push({
      id: 'en-offscript',
      label: 'en + Tanglish/Hinglish (tuning/off-script)',
      n: acc.phrases,
      cat: acc.categoryAccuracyPct,
      loc: acc.locationAccuracyPct,
      sev: null,
      full: acc.fullyCorrectPct,
      cmds: '—',
      scope: acc.scope,
      smallN: acc.phrases < 30,
    });
    if (acc.heldOut) {
      tableRows.push({
        id: 'en-heldout',
        label: 'en held-out',
        n: acc.heldOut.phrases,
        cat: acc.heldOut.categoryAccuracyPct,
        loc: acc.heldOut.locationAccuracyPct,
        sev: null,
        full: acc.heldOut.fullyCorrectPct,
        cmds: '—',
        scope: 'held-out typed phrases; speech recognition NOT measured',
        smallN: acc.heldOut.phrases <= 30,
      });
    }
  }
  if (multi?.languages) {
    for (const [code, m] of Object.entries(multi.languages)) {
      tableRows.push({
        id: code,
        label: code,
        n: m.phrases,
        cat: m.categoryAccuracyPct,
        loc: m.locationAccuracyPct,
        sev: m.severityAccuracyPct,
        full: m.fullyCorrectPct,
        cmds: `${m.commandsPassed}/${m.commandsTested}`,
        scope: multi.scope,
        smallN: m.phrases < 30,
      });
    }
  }

  return (
    <div className="min-h-screen bg-cream pb-14">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <CheckCircle2 className="text-accent" /> {t('evidence.title')}
            </h1>
            <p className="text-sm text-ink/65 mt-0.5">{t('evidence.subtitle')}</p>
          </div>
          <div className="flex gap-2">
            <a href="/insights" className="btn-secondary text-sm !min-h-[40px] inline-flex items-center gap-1.5">
              <BarChart3 size={14} /> {t('evidence.backInsights')}
            </a>
            <a href="/" className="btn-secondary text-sm !min-h-[40px] inline-flex items-center gap-1.5">
              <ArrowLeft size={14} /> {t('evidence.backApp')}
            </a>
          </div>
        </div>

        {/* Explicit NOT measured callout */}
        <div className="rounded-2xl bg-warn-wash border-2 border-warn/40 p-4 text-warn" role="note">
          <div className="font-extrabold flex items-center gap-2 text-sm sm:text-base">
            <AlertTriangle size={18} /> {data.notMeasured || t('evidence.notMeasured')}
          </div>
          <p className="text-xs sm:text-sm text-ink/80 mt-1">{t('evidence.notMeasuredDetail')}</p>
        </div>

        {/* DB real vs sample */}
        <section className="card p-5 sm:p-6">
          <h2 className="font-bold mb-3">{t('evidence.dbCounts')}</h2>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-accent-wash p-3">
              <div className="text-2xl font-extrabold text-accent-dark">{data.counts.real}</div>
              <div className="text-xs font-semibold">real</div>
            </div>
            <div className="rounded-2xl bg-warn-wash p-3">
              <div className="text-2xl font-extrabold text-warn">{data.counts.sample}</div>
              <div className="text-xs font-semibold">sample (is_demo=1)</div>
            </div>
            <div className="rounded-2xl bg-ink/5 p-3">
              <div className="text-2xl font-extrabold">{data.counts.total}</div>
              <div className="text-xs font-semibold">total (n)</div>
            </div>
          </div>
        </section>

        {/* Per-language typed accuracy table */}
        <section className="card p-5 sm:p-6 overflow-x-auto">
          <h2 className="font-bold mb-1">{t('evidence.typedBenchmarks')}</h2>
          <p className="text-xs text-ink/55 mb-4">{t('evidence.smallNNote')}</p>
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-ink/10 text-xs uppercase text-ink/55">
                <th className="py-2 pr-3">{t('evidence.colLang')}</th>
                <th className="py-2 pr-3">{t('evidence.colN')}</th>
                <th className="py-2 pr-3">{t('evidence.colCat')}</th>
                <th className="py-2 pr-3">{t('evidence.colLoc')}</th>
                <th className="py-2 pr-3">{t('evidence.colSev')}</th>
                <th className="py-2 pr-3">{t('evidence.colFull')}</th>
                <th className="py-2 pr-3">{t('evidence.colCmds')}</th>
                <th className="py-2">{t('evidence.colScope')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {tableRows.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-3 font-bold">
                    {r.label}
                    {r.smallN && <span className="ml-1.5 text-[10px] font-bold bg-warn-wash text-warn rounded-full px-2 py-0.5">small n</span>}
                  </td>
                  <td className="py-2.5 pr-3 font-semibold">{r.n}</td>
                  <td className="py-2.5 pr-3">{r.cat}%</td>
                  <td className="py-2.5 pr-3">{r.loc}%</td>
                  <td className="py-2.5 pr-3">{r.sev !== null && r.sev !== undefined ? `${r.sev}%` : '—'}</td>
                  <td className="py-2.5 pr-3 font-bold text-accent-dark">{r.full}%</td>
                  <td className="py-2.5 pr-3">{r.cmds}</td>
                  <td className="py-2.5 text-xs text-ink/65">{r.scope}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Live correction rate */}
        {live && (
          <section className="card p-5 sm:p-6">
            <h2 className="font-bold mb-1">{t('evidence.liveTitle')}</h2>
            <p className="text-xs text-ink/55 mb-4">
              {t('evidence.liveScope', { n: live.n, real: live.realVsSample?.real ?? data.counts.real, sample: live.realVsSample?.sample ?? data.counts.sample })}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-accent-wash p-3">
                <div className="text-2xl font-extrabold text-accent-dark">{live.correctionRate?.location ?? '—'}%</div>
                <div className="text-xs font-semibold">corrected location (n={live.n})</div>
              </div>
              <div className="rounded-2xl bg-accent-wash p-3">
                <div className="text-2xl font-extrabold text-accent-dark">{live.correctionRate?.category ?? '—'}%</div>
                <div className="text-xs font-semibold">corrected category (n={live.n})</div>
              </div>
              <div className="rounded-2xl bg-accent-wash p-3">
                <div className="text-2xl font-extrabold text-accent-dark">{live.correctionRate?.severity ?? '—'}%</div>
                <div className="text-xs font-semibold">corrected severity (n={live.n})</div>
              </div>
              <div className="rounded-2xl bg-ink/5 p-3">
                <div className="text-2xl font-extrabold">{live.funnel?.confirmed ?? 0}</div>
                <div className="text-xs font-semibold">confirmed (of {live.funnel?.shown ?? 0})</div>
              </div>
              <div className="rounded-2xl bg-ink/5 p-3">
                <div className="text-2xl font-extrabold">{live.funnel?.dropOffRate ?? '—'}%</div>
                <div className="text-xs font-semibold">drop-off rate (n={live.n})</div>
              </div>
              <div className="rounded-2xl bg-ink/5 p-3">
                <div className="text-2xl font-extrabold">{live.voice?.errorRate ?? '—'}%</div>
                <div className="text-xs font-semibold">voice error rate</div>
              </div>
            </div>
            {live.warning && <p className="text-xs text-warn font-semibold mt-3">{live.warning}</p>}
          </section>
        )}
      </div>
    </div>
  );
}
