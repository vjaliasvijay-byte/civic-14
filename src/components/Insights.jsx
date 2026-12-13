// Insights (/insights): hotspots, real usage metrics, inline-SVG charts, filters, export, and scatter map.
import { useCallback, useEffect, useState } from 'react';
import { BarChart3, ArrowLeft, Download, ShieldCheck, PlayCircle } from 'lucide-react';
import api from '@/api/client';
import { SUPPORTED_LANGS, makeT } from '@/i18n';
import { TrendLineChart, HorizontalBarChart, StackedAreaCategoryChart, ScatterMap } from './charts';

const CAT_COL = { POTHOLE: 'bg-accent', GARBAGE: 'bg-warn', STREETLIGHT: 'bg-ink/60' };
const CAT_NAME = { POTHOLE: 'Pothole', GARBAGE: 'Garbage', STREETLIGHT: 'Streetlight' };

function Stat({ label, value, sub }) {
  return (
    <div className="card p-4 text-center">
      <div className="text-3xl font-extrabold text-accent-dark">{value}</div>
      <div className="text-xs font-semibold uppercase tracking-wide text-ink/55 mt-1">{label}</div>
      {sub && <div className="text-xs text-ink/45 mt-1">{sub}</div>}
    </div>
  );
}

function downloadBlob(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function csvSafe(v) {
  let s = v === null || v === undefined ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\n\r]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export default function Insights() {
  const [lang] = useState(() => {
    try {
      const v = localStorage.getItem('civicladder.lang');
      return SUPPORTED_LANGS.includes(v) ? v : 'en';
    } catch { return 'en'; }
  });
  const t = makeT(lang);

  const [d, setD] = useState(null);
  const [series, setSeries] = useState(null);
  const [mapData, setMapData] = useState(null);
  const [err, setErr] = useState(false);
  const [filters, setFilters] = useState({ from: '', to: '', category: '', lang: '' });

  const loadAll = useCallback(() => {
    const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString();
    const suffix = qs ? `?${qs}` : '';
    Promise.all([
      api.getAnalytics(),
      fetch(`/api/insights/series${suffix}`).then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP')))),
      fetch(`/api/map/points${suffix}`).then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP')))),
    ])
      .then(([a, s, m]) => { setD(a); setSeries(s); setMapData(m); setErr(false); })
      .catch(() => setErr(true));
  }, [filters]);

  useEffect(() => {
    loadAll();
    const timer = setInterval(loadAll, 15000);
    return () => clearInterval(timer);
  }, [loadAll]);

  if (err && !d) return <div className="p-8 text-center text-danger font-semibold" role="alert">Could not load insights. Is the server up?</div>;
  if (!d) return <div className="p-8 text-center text-ink/60">{t('loading')}</div>;

  const totals = d.totals;
  const max = Math.max(1, ...d.hotspots.map((h) => h.total));
  const tf = d.timeToFile;

  const exportJson = () => {
    downloadBlob('civicladder-insights.json', JSON.stringify({ analytics: d, series, map: mapData }, null, 2), 'application/json');
  };

  const exportCsv = () => {
    if (!series) return;
    const rows = [
      ['section', 'key', 'metric', 'value', 'n'],
      ...(series.trend14d || []).map((x) => ['trend14d', x.date, 'total', x.total, series.n?.total ?? 0]),
      ...(series.resolutionBuckets || []).map((x) => ['resolution', x.bucket, 'count', x.count, series.n?.resolvedWithTime ?? 0]),
      ...(series.backlogByLevel || []).map((x) => ['backlog', `L${x.level}`, 'open', x.open, x.overdue]),
      ...(series.byLanguage || []).map((x) => ['language', x.lang, 'total', x.total, x.voiceSharePct ?? '']),
      ...(series.byCity || []).map((x) => ['city', x.city, 'total', x.total, x.voiceSharePct ?? '']),
    ];
    downloadBlob('civicladder-insights.csv', '\uFEFF' + rows.map((r) => r.map(csvSafe).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-extrabold flex items-center gap-2"><BarChart3 className="text-accent" /> {t('insights.title')}</h1>
          <div className="flex flex-wrap gap-2">
            <a href="/evidence" className="btn-secondary text-sm !min-h-[40px] inline-flex items-center gap-1"><ShieldCheck size={14} /> {t('insights.evidenceLink')}</a>
            <a href="/demo" className="btn-secondary text-sm !min-h-[40px] inline-flex items-center gap-1"><PlayCircle size={14} /> {t('insights.demoLink')}</a>
            <a href="/" className="btn-secondary text-sm !min-h-[40px] inline-flex items-center gap-1"><ArrowLeft size={14} /> App</a>
          </div>
        </div>

        <p className="text-sm text-ink/60">{totals.all} complaints in total: {totals.real} real, {totals.sample} labelled sample data (so the page is never empty after a restart).</p>

        {/* Filters + export */}
        <section className="card p-4 flex flex-wrap items-end gap-3">
          <label className="text-xs font-semibold text-ink/70">
            {t('insights.filterFrom')}
            <input type="date" value={filters.from} onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))} className="block mt-1 rounded-xl border border-ink/15 bg-white px-2.5 py-1.5 text-sm" />
          </label>
          <label className="text-xs font-semibold text-ink/70">
            {t('insights.filterTo')}
            <input type="date" value={filters.to} onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))} className="block mt-1 rounded-xl border border-ink/15 bg-white px-2.5 py-1.5 text-sm" />
          </label>
          <label className="text-xs font-semibold text-ink/70">
            {t('insights.filterCategory')}
            <select value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))} className="block mt-1 rounded-xl border border-ink/15 bg-white px-2.5 py-1.5 text-sm">
              <option value="">{t('insights.all')}</option>
              <option value="POTHOLE">POTHOLE</option>
              <option value="GARBAGE">GARBAGE</option>
              <option value="STREETLIGHT">STREETLIGHT</option>
            </select>
          </label>
          <label className="text-xs font-semibold text-ink/70">
            {t('insights.filterLang')}
            <select value={filters.lang} onChange={(e) => setFilters((f) => ({ ...f, lang: e.target.value }))} className="block mt-1 rounded-xl border border-ink/15 bg-white px-2.5 py-1.5 text-sm">
              <option value="">{t('insights.all')}</option>
              {SUPPORTED_LANGS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => setFilters({ from: '', to: '', category: '', lang: '' })} className="btn-secondary text-xs !min-h-[36px] !px-3">
            {t('insights.resetFilters')}
          </button>
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={exportCsv} className="btn-secondary text-xs !min-h-[36px] !px-3 inline-flex items-center gap-1"><Download size={13} /> {t('insights.exportCsv')}</button>
            <button type="button" onClick={exportJson} className="btn-secondary text-xs !min-h-[36px] !px-3 inline-flex items-center gap-1"><Download size={13} /> {t('insights.exportJson')}</button>
          </div>
        </section>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Stat label="Open" value={totals.open} />
          <Stat label="Overdue" value={totals.overdue} />
          <Stat label="Escalation rate" value={`${totals.escalationRate}%`} sub={`${totals.escalated} of ${totals.all}`} />
          <Stat label="Confirmed fixed" value={totals.verifiedFixed} sub={`${totals.reopened} reopened`} />
        </div>

        {/* 14-day trend + Resolution-time buckets */}
        {series && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="card p-5">
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <h2 className="font-bold">{t('insights.trendTitle')}</h2>
                <span className="text-[11px] text-ink/55">{t('insights.sampleTag', { n: series.n.total, real: series.n.real, sample: series.n.sample })}</span>
              </div>
              <TrendLineChart data={series.trend14d} emptyText={t('insights.noData')} />
            </section>
            <section className="card p-5">
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <h2 className="font-bold">{t('insights.resolutionTitle')}</h2>
                <span className="text-[11px] text-ink/55">n = {series.n.resolvedWithTime}</span>
              </div>
              <HorizontalBarChart
                rows={(series.resolutionBuckets || []).map((b) => ({ label: b.bucket, value: b.count }))}
                emptyText={t('insights.noData')}
              />
            </section>
          </div>
        )}

        {/* Category x Area + Backlog per level */}
        {series && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="card p-5">
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <h2 className="font-bold">{t('insights.categoryAreaTitle')}</h2>
                <span className="text-[11px] text-ink/55">n = {series.n.total}</span>
              </div>
              <StackedAreaCategoryChart rows={series.categoryByArea} emptyText={t('insights.noData')} />
              <div className="flex gap-4 mt-3 text-xs text-ink/60">{Object.keys(CAT_COL).map((c) => <span key={c} className="inline-flex items-center gap-1.5"><i className={`w-3 h-3 rounded-sm ${CAT_COL[c]}`} /> {CAT_NAME[c]}</span>)}</div>
            </section>
            <section className="card p-5">
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <h2 className="font-bold">{t('insights.backlogTitle')}</h2>
                <span className="text-[11px] text-ink/55">open / overdue</span>
              </div>
              <HorizontalBarChart
                rows={(series.backlogByLevel || []).map((b) => ({ label: `Level ${b.level}`, value: b.open, secondary: b.overdue, valueLabel: `${b.open} (${b.overdue} late)` }))}
                emptyText={t('insights.noData')}
              />
            </section>
          </div>
        )}

        {/* Input modes & funnel + Language / City voice share */}
        {series && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="card p-5">
              <div className="flex items-baseline justify-between gap-2 mb-2">
                <h2 className="font-bold">{t('insights.inputModeTitle')}</h2>
                <span className="text-[11px] text-ink/55">n = {series.inputModes.n}</span>
              </div>
              <HorizontalBarChart
                rows={[
                  { label: 'Voice', value: series.inputModes.voice },
                  { label: 'Hands-free', value: series.inputModes.handsfree },
                  { label: 'Typed', value: series.inputModes.typed },
                ]}
                emptyText={t('insights.noData')}
              />
              <p className="text-xs text-ink/60 mt-2">
                Funnel (n={series.funnel.shown}): {series.funnel.confirmed} confirmed, {series.funnel.cancelled} cancelled, drop-off {series.funnel.dropOffRate ?? '—'}%.
              </p>
              {series.coreSteps && (
                <div className="mt-3 pt-3 border-t border-ink/10">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-bold">{t('insights.coreStepsTitle')}</span>
                    <span className="text-xs font-semibold text-accent-dark">
                      {t('insights.coreStepsLine', { pct: series.coreSteps.voicePct ?? '—', n: series.coreSteps.n })}
                    </span>
                  </div>
                  <p className="text-[11px] text-ink/55 mt-0.5">{t('insights.coreStepsNote')}</p>
                  {series.coreSteps.n > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {Object.entries(series.coreSteps.byStep || {}).map(([step, m]) => (
                        <span key={step} className="text-[11px] rounded-full bg-cream border border-ink/10 px-2 py-0.5">
                          {step}: {m.voicePct ?? '—'}% (n={m.n})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
            <section className="card p-5">
              <h2 className="font-bold mb-2">{t('insights.langCityTitle')}</h2>
              <div className="space-y-2 text-xs">
                <div className="flex flex-wrap gap-2">
                  {(series.byLanguage || []).map((x) => (
                    <span key={x.lang} className="rounded-full bg-cream border border-ink/10 px-2.5 py-1 font-semibold">
                      {x.lang}: n={x.total} ({x.voiceSharePct ?? '—'}% voice)
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {(series.byCity || []).map((x) => (
                    <span key={x.city} className="rounded-full bg-accent-wash text-accent-dark px-2.5 py-1 font-semibold">
                      {x.city}: n={x.total} ({x.voiceSharePct ?? '—'}% voice)
                    </span>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* SVG scatter map */}
        {mapData && (
          <section className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
              <h2 className="font-bold">{t('insights.mapTitle')}</h2>
              <span className="text-[11px] text-ink/55">{t('insights.sampleTag', { n: mapData.n, real: mapData.real, sample: mapData.sample })}</span>
            </div>
            <p className="text-xs text-ink/55 mb-3">{t('insights.mapSubtitle')}</p>
            <ScatterMap points={mapData.points} emptyText={t('insights.noData')} />
          </section>
        )}

        <section className="card p-5 sm:p-6">
          <h2 className="font-bold mb-1">Hotspots by locality</h2>
          <p className="text-xs text-ink/50 mb-4">Where complaints cluster, split by category. Red tag = has overdue complaints.</p>
          <ul className="space-y-3">
            {d.hotspots.map((h) => (
              <li key={h.area}>
                <div className="flex items-baseline justify-between text-sm mb-1">
                  <span className="font-semibold">{h.area} {h.overdue > 0 && <span className="ml-1 text-[11px] font-bold rounded-full bg-danger-wash text-danger px-2 py-0.5">{h.overdue} overdue</span>}</span>
                  <span className="text-ink/60">{h.total}</span>
                </div>
                <div className="flex h-3 rounded-full overflow-hidden bg-ink/5" style={{ width: `${(h.total / max) * 100}%`, minWidth: 12 }} role="img" aria-label={`${h.area}: ${h.total} complaints`}>
                  {Object.keys(CAT_COL).map((c) => h[c] > 0 && <div key={c} className={CAT_COL[c]} style={{ flex: h[c] }} title={`${CAT_NAME[c]} ${h[c]}`} />)}
                </div>
              </li>
            ))}
          </ul>
          <div className="flex gap-4 mt-4 text-xs text-ink/60">{Object.keys(CAT_COL).map((c) => <span key={c} className="inline-flex items-center gap-1.5"><i className={`w-3 h-3 rounded-sm ${CAT_COL[c]}`} /> {CAT_NAME[c]}</span>)}</div>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="font-bold mb-1">Field accuracy (real users)</h2>
          <p className="text-xs text-ink/50 mb-4">From usage events: how often users correct each field, where they drop off, and how often voice fails. n = drafts shown.</p>
          {(() => {
            const fa = d.fieldAccuracy;
            if (!fa || !fa.n) return <p className="text-sm text-ink/50">No usage events yet.</p>;
            return (
              <div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center mb-4">
                  <div className="rounded-2xl bg-accent-wash p-3"><div className="text-2xl font-extrabold text-accent-dark">{fa.correctionRate.location ?? '—'}%</div><div className="text-xs font-semibold">corrected location</div></div>
                  <div className="rounded-2xl bg-accent-wash p-3"><div className="text-2xl font-extrabold text-accent-dark">{fa.correctionRate.category ?? '—'}%</div><div className="text-xs font-semibold">corrected category</div></div>
                  <div className="rounded-2xl bg-accent-wash p-3"><div className="text-2xl font-extrabold text-accent-dark">{fa.correctionRate.severity ?? '—'}%</div><div className="text-xs font-semibold">corrected severity</div></div>
                  <div className="rounded-2xl bg-ink/5 p-3"><div className="text-2xl font-extrabold">{fa.funnel.confirmed}</div><div className="text-xs font-semibold">confirmed (of {fa.funnel.shown})</div></div>
                  <div className="rounded-2xl bg-ink/5 p-3"><div className="text-2xl font-extrabold">{fa.funnel.dropOffRate ?? '—'}%</div><div className="text-xs font-semibold">dropped off</div></div>
                  <div className="rounded-2xl bg-ink/5 p-3"><div className="text-2xl font-extrabold">{fa.voice.errorRate ?? '—'}%</div><div className="text-xs font-semibold">voice error rate</div></div>
                </div>
                {fa.warning && <p className="text-xs text-warn font-semibold" role="status">{fa.warning}</p>}
              </div>
            );
          })()}
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="font-bold mb-1">Accountability by level and area</h2>
          <p className="text-xs text-ink/50 mb-4">How fast each ladder level acknowledges and resolves, and how each area is doing. Includes labelled sample data — treat small n as directional, not performance.</p>
          {(() => {
            const acc = d.accountability;
            if (!acc) return <p className="text-sm text-ink/50">No data yet.</p>;
            const LVL = { 1: 'Junction Engineer', 2: 'Assistant Engineer', 3: 'Executive Engineer', 4: 'Zonal Officer' };
            const Row = ({ label, m }) => (
              <li className="py-2 flex flex-wrap gap-x-4 gap-y-1 items-baseline text-sm border-b border-ink/5 last:border-0">
                <span className="font-semibold w-44 shrink-0">{label}</span>
                <span className="text-ink/70">handled <b>{m.handled}</b></span>
                <span className="text-ink/70">ack <b>{m.avgAckHours ?? '—'}h</b>{m.n.ack === 0 && ' (n=0)'}</span>
                <span className="text-ink/70">resolve <b>{m.avgResolveHours ?? '—'}h</b>{m.n.resolve === 0 && ' (n=0)'}</span>
                <span className="text-ink/70">overdue <b>{m.overdueRate ?? '—'}%</b></span>
                <span className="text-ink/70">reopened <b>{m.reopenRate ?? '—'}%</b></span>
                <span className="text-ink/70">confirmed fixed <b>{m.confirmedFixedRate ?? '—'}%</b></span>
              </li>
            );
            return (
              <div className="space-y-4">
                <ul>{Object.entries(acc.byLevel).map(([l, m]) => <Row key={l} label={`Level ${l}: ${LVL[l] || 'Admin'}`} m={m} />)}</ul>
                <ul>{acc.byArea.slice(0, 6).map((a) => <Row key={a.area} label={a.area} m={a} />)}</ul>
              </div>
            );
          })()}
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="font-bold mb-1">Time to file: voice vs typed</h2>
          <p className="text-xs text-ink/50 mb-4">{tf.note}</p>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl bg-accent-wash p-4"><div className="text-3xl font-extrabold text-accent-dark">{tf.voice.avgSeconds ?? '—'}{tf.voice.avgSeconds !== null && 's'}</div><div className="text-sm font-semibold">Voice</div><div className="text-xs text-ink/50">n = {tf.voice.n}</div></div>
            <div className="rounded-2xl bg-ink/5 p-4"><div className="text-3xl font-extrabold">{tf.typed.avgSeconds ?? '—'}{tf.typed.avgSeconds !== null && 's'}</div><div className="text-sm font-semibold">Typed</div><div className="text-xs text-ink/50">n = {tf.typed.n}</div></div>
          </div>
          {(tf.voice.n < 5 || tf.typed.n < 5) && <p className="text-xs text-warn font-semibold mt-3">Small sample so far. Do not quote this as a result until n is larger.</p>}
        </section>
      </div>
    </div>
  );
}
