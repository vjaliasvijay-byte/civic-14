// /demo: 7-step guided judge scenario using real extractor, escalation engine, and outbox.
// Every action touches ONLY scenario is_demo=1 rows and is visibly labelled DEMO DATA.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, BarChart3, Bell, CheckCircle2, Clock, Mic, Play, Pause, RotateCcw, ChevronRight } from 'lucide-react';
import { SUPPORTED_LANGS, makeT, friendlyDate } from '@/i18n';
import { loadScriptFonts } from '@/i18n/fonts';
import OfficerLadder, { StatusBadge } from './OfficerLadder';

const LANG_KEYS = { en: 'langEn', hi: 'langHi', ta: 'langTa', kn: 'langKn', te: 'langTe' };
const TOTAL_STEPS = 7;

async function callJson(url, opts = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || `HTTP_${res.status}`);
  return data;
}

export default function Demo() {
  const [lang, setLang] = useState('en');
  const [step, setStep] = useState(1);
  const [samples, setSamples] = useState({
    en: 'Large pothole near Anna Nagar school',
    hi: 'अन्ना नगर school के पास बड़ा गड्ढा है',
    ta: 'அண்ணா நகர் school அருகில் பெரிய குழி இருக்கிறது',
    kn: 'ಅಣ್ಣಾ ನಗರ school ಹತ್ತಿರ ದೊಡ್ಡ ಗುಂಡಿ ಇದೆ',
    te: 'అన్నా నగర్ school దగ్గర పెద్ద గుంత ఉంది',
  });
  const [transcript, setTranscript] = useState('');
  const [draft, setDraft] = useState(null);
  const [complaint, setComplaint] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [autoPlay, setAutoPlay] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const t = makeT(lang);
  const stepRef = useRef(step);
  const busyRef = useRef(busy);
  stepRef.current = step;
  busyRef.current = busy;

  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    callJson('/api/demo/scenario/samples')
      .then((r) => { if (r?.samples) setSamples(r.samples); })
      .catch(() => { /* fallback samples already loaded */ });
  }, []);

  const reset = useCallback(async () => {
    setAutoPlay(false);
    setBusy(true);
    setErr('');
    try {
      await callJson('/api/demo/scenario/reset', { method: 'POST', body: '{}' });
      setStep(1);
      setTranscript('');
      setDraft(null);
      setComplaint(null);
      setNotifications([]);
    } catch {
      setErr(t('networkError'));
    } finally {
      setBusy(false);
    }
  }, [t]);

  const useSampleVoice = useCallback(async () => {
    setBusy(true);
    setErr('');
    try {
      const sample = samples[lang] || samples.en;
      setTranscript(sample);
      const res = await callJson('/api/interpret', {
        method: 'POST',
        body: JSON.stringify({ text: sample, lang, knownIds: [] }),
      });
      setDraft(res?.draft || null);
      setStep(2);
    } catch {
      setErr(t('networkError'));
      setAutoPlay(false);
    } finally {
      setBusy(false);
    }
  }, [lang, samples, t]);

  const nextStep = useCallback(async () => {
    if (busyRef.current) return;
    const cur = stepRef.current;
    if (cur >= TOTAL_STEPS) {
      setAutoPlay(false);
      return;
    }
    if (cur === 1) {
      await useSampleVoice();
      return;
    }
    setBusy(true);
    setErr('');
    try {
      if (cur === 2) {
        const res = await callJson('/api/demo/scenario/start', {
          method: 'POST',
          body: JSON.stringify({ lang }),
        });
        setTranscript(res.transcript);
        setDraft(res.draft);
        setComplaint(res.complaint);
        setNotifications(res.notifications || []);
        setStep(3);
      } else if (cur === 3 && complaint?.id) {
        const res = await callJson('/api/demo/scenario/step', {
          method: 'POST',
          body: JSON.stringify({ id: complaint.id, action: 'advance3' }),
        });
        setComplaint(res.complaint);
        setNotifications(res.notifications || []);
        setStep(4);
      } else if (cur === 4 && complaint?.id) {
        const res = await callJson('/api/demo/scenario/step', {
          method: 'POST',
          body: JSON.stringify({ id: complaint.id, action: 'resolve' }),
        });
        setComplaint(res.complaint);
        setNotifications(res.notifications || []);
        setStep(5);
      } else if (cur === 5 && complaint?.id) {
        const res = await callJson('/api/demo/scenario/step', {
          method: 'POST',
          body: JSON.stringify({ id: complaint.id, action: 'not_fixed' }),
        });
        setComplaint(res.complaint);
        setNotifications(res.notifications || []);
        setStep(6);
      } else if (cur === 6) {
        setStep(7);
        setAutoPlay(false);
      }
    } catch {
      setErr(t('networkError'));
      setAutoPlay(false);
    } finally {
      setBusy(false);
    }
  }, [lang, complaint?.id, useSampleVoice, t]);

  useEffect(() => {
    if (!autoPlay) return undefined;
    if (step >= TOTAL_STEPS) {
      setAutoPlay(false);
      return undefined;
    }
    const timer = setInterval(() => {
      if (!busyRef.current) nextStep();
    }, 3000);
    return () => clearInterval(timer);
  }, [autoPlay, step, nextStep]);

  const changeLang = (nextLang) => {
    if (nextLang === lang) return;
    setLang(nextLang);
    loadScriptFonts(SUPPORTED_LANGS); // the demo shows every script's sample text
    reset();
  };

  const stepMeta = [
    { title: t('demo.step1Title'), desc: t('demo.step1Desc') },
    { title: t('demo.step2Title'), desc: t('demo.step2Desc') },
    { title: t('demo.step3Title'), desc: t('demo.step3Desc') },
    { title: t('demo.step4Title'), desc: t('demo.step4Desc') },
    { title: t('demo.step5Title'), desc: t('demo.step5Desc') },
    { title: t('demo.step6Title'), desc: t('demo.step6Desc') },
    { title: t('demo.step7Title'), desc: t('demo.step7Desc') },
  ];
  const currentMeta = stepMeta[step - 1] || stepMeta[0];

  return (
    <div className="min-h-screen bg-cream pb-16">
      <header className="w-full bg-white/95 sm:bg-white/80 sm:backdrop-blur border-b border-ink/10">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center rounded-full bg-warn-wash border border-warn/40 text-warn px-3 py-1 text-xs font-extrabold tracking-wide shrink-0">
              {t('demo.badge')}
            </span>
            <h1 className="text-lg font-extrabold truncate">{t('demo.title')}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 max-w-full">
            <div className="flex flex-wrap justify-center rounded-2xl sm:rounded-full bg-ink/5 p-1 border border-ink/10 max-w-full" role="group" aria-label="Language">
              {SUPPORTED_LANGS.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={lang === l}
                  disabled={busy}
                  onClick={() => changeLang(l)}
                  className={[
                    'px-2.5 py-1 rounded-full text-xs font-semibold transition-all whitespace-nowrap min-h-[32px]',
                    lang === l ? 'bg-accent text-white shadow-soft' : 'text-ink/60 hover:text-accent-dark',
                  ].join(' ')}
                >
                  {t(LANG_KEYS[l] || 'langEn')}
                </button>
              ))}
            </div>
            <a href="/" className="btn-secondary text-xs !min-h-[36px] !px-3 inline-flex items-center gap-1">
              <ArrowLeft size={14} /> {t('demo.backToApp')}
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-5 space-y-5">
        {/* 7-step overlay card + progress bar */}
        <section className="card p-5 sm:p-6 border-2 border-accent/30" aria-label={t('demo.title')}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-accent-dark">
              {t('demo.stepOf', { step, total: TOTAL_STEPS })}
            </span>
            <span className="text-xs font-extrabold rounded-full bg-warn-wash text-warn border border-warn/30 px-2.5 py-0.5">
              {t('demo.badge')}
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-ink/10 overflow-hidden mb-4" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={TOTAL_STEPS}>
            <div className="h-full bg-accent transition-all duration-300" style={{ width: `${(step / TOTAL_STEPS) * 100}%` }} />
          </div>

          <div className="grid grid-cols-7 gap-1 mb-4" aria-hidden="true">
            {stepMeta.map((_, idx) => {
              const n = idx + 1;
              return (
                <div
                  key={n}
                  className={[
                    'text-center text-[11px] font-bold py-1 rounded-lg',
                    n === step ? 'bg-accent text-white' : n < step ? 'bg-accent-wash text-accent-dark' : 'bg-ink/5 text-ink/40',
                  ].join(' ')}
                >
                  {n}
                </div>
              );
            })}
          </div>

          <h2 className="text-xl font-extrabold text-ink mb-1">{currentMeta.title}</h2>
          <p className="text-sm text-ink/70 mb-4">{currentMeta.desc}</p>
          <p className="text-xs text-ink/50 mb-4">{t('demo.subtitle')}</p>

          {err && (
            <div className="mb-4 rounded-xl bg-danger-wash border border-danger/30 text-danger px-4 py-2.5 text-sm font-semibold" role="alert">
              {err}
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-wrap gap-2.5">
            {step < TOTAL_STEPS && (
              <button type="button" onClick={nextStep} disabled={busy} className="btn-primary text-sm !min-h-[42px] inline-flex items-center gap-1.5">
                {t('demo.next')} <ChevronRight size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setAutoPlay((a) => !a)}
              disabled={busy || step >= TOTAL_STEPS}
              className="btn-secondary text-sm !min-h-[42px] inline-flex items-center gap-1.5"
            >
              {autoPlay ? <Pause size={15} /> : <Play size={15} />}
              {autoPlay ? t('demo.pause') : t('demo.autoplay')}
            </button>
            <button type="button" onClick={reset} disabled={busy} className="btn-secondary text-sm !min-h-[42px] inline-flex items-center gap-1.5">
              <RotateCcw size={15} /> {t('demo.reset')}
            </button>
          </div>
        </section>

        {/* Step 1: Speak */}
        {step === 1 && (
          <section className="card p-5 sm:p-6 space-y-4 animate-fade-up">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-ink/55">{t('demo.sampleLineLabel')}</span>
              <span className="text-[11px] font-bold text-warn bg-warn-wash rounded-full px-2.5 py-0.5">{t('demo.badge')}</span>
            </div>
            <p className="rounded-2xl bg-cream p-4 text-base font-semibold text-ink">“{samples[lang] || samples.en}”</p>
            <button type="button" onClick={useSampleVoice} disabled={busy} className="btn-primary inline-flex items-center gap-2 text-sm !min-h-[44px]">
              <Mic size={16} /> {t('demo.useSampleVoice')}
            </button>
          </section>
        )}

        {/* Step 2: Read-back & confirm */}
        {step === 2 && draft && (
          <section className="card p-5 sm:p-6 space-y-3 animate-fade-up">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-lg">{t('confirmTitle')}</h3>
              <span className="text-[11px] font-bold text-warn bg-warn-wash rounded-full px-2.5 py-0.5">{t('demo.badge')}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="rounded-xl bg-cream p-3">
                <div className="text-xs text-ink/50 font-semibold">{t('confirmCategory')}</div>
                <div className="font-bold mt-0.5">{t(`category${draft.category || 'POTHOLE'}`)}</div>
              </div>
              <div className="rounded-xl bg-cream p-3">
                <div className="text-xs text-ink/50 font-semibold">{t('confirmLocation')}</div>
                <div className="font-bold mt-0.5">{draft.locationText || '—'}</div>
              </div>
              <div className="rounded-xl bg-cream p-3">
                <div className="text-xs text-ink/50 font-semibold">{t('confirmSeverity')}</div>
                <div className="font-bold mt-0.5">{t(`severity${(draft.severity || 'HIGH').charAt(0)}${(draft.severity || 'HIGH').slice(1).toLowerCase()}`)}</div>
              </div>
            </div>
            <div className="rounded-xl bg-cream p-3 text-sm">
              <div className="text-xs text-ink/50 font-semibold mb-0.5">{t('yourWords')}</div>
              <div className="italic text-ink/80">“{transcript}”</div>
            </div>
          </section>
        )}

        {/* Steps 3-6: Live scenario complaint + ladder + outbox */}
        {step >= 3 && step <= 6 && complaint && (
          <div className="space-y-4 animate-fade-up">
            <section className="card p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-widest text-ink/50">{t('complaintId')}</div>
                  <div className="text-3xl font-extrabold text-accent-dark">{complaint.id}</div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold text-warn bg-warn-wash border border-warn/30 rounded-full px-2.5 py-0.5">{t('demo.badge')}</span>
                  <StatusBadge status={complaint.status} overdue={complaint.overdue} lang={lang} />
                </div>
              </div>

              <div className="text-sm text-ink/75">
                {t(`category${complaint.category}`)} · {complaint.location_text} · {complaint.city}
              </div>

              <div className="text-sm text-ink/70 flex items-center gap-1.5">
                <Clock size={14} className="text-accent shrink-0" />
                <span>{t('expectedBy')}: <strong className="text-ink">{friendlyDate(complaint.level_deadline, lang)}</strong></span>
              </div>

              {complaint.deadline_reason && (
                <div className="inline-flex items-center gap-1.5 bg-warn-wash text-warn rounded-full px-3 py-1 text-xs font-bold">
                  {t('demo.deadlineReasonLabel')}: {complaint.deadline_reason}
                </div>
              )}

              {complaint.resolution_note && step === 5 && (
                <div className="rounded-xl bg-success-wash border border-success/30 p-3 text-sm text-ink">
                  <div className="font-bold flex items-center gap-1.5 text-success"><CheckCircle2 size={15} /> {t('demo.resolutionNote')} ({t('demo.badge')})</div>
                  <div className="mt-0.5">{complaint.resolution_note}</div>
                </div>
              )}

              {complaint.reopen_count > 0 && (
                <div className="inline-flex items-center gap-1.5 bg-warn-wash border border-warn/30 text-warn rounded-full px-3 py-1 text-xs font-bold">
                  {t('demo.reopenCount', { n: complaint.reopen_count })}
                </div>
              )}
            </section>

            <OfficerLadder complaint={complaint} lang={lang} />

            {notifications.length > 0 && (
              <section className="card p-5 sm:p-6 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-base flex items-center gap-2">
                    <Bell size={16} className="text-accent" /> {t('demo.outboxTitle')}
                  </h3>
                  <span className="text-[11px] font-bold text-warn bg-warn-wash rounded-full px-2.5 py-0.5">{t('demo.badge')}</span>
                </div>
                <ul className="space-y-2 text-sm">
                  {notifications.map((n) => (
                    <li key={n.id} className="rounded-xl bg-cream p-3 border border-ink/10">
                      <div className="text-xs font-bold text-ink/60 uppercase">{n.channel} · {n.recipient_role} · simulated={n.simulated}</div>
                      <div className="text-ink mt-0.5">{n.message}</div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {/* Step 7: Link to /insights */}
        {step === 7 && (
          <section className="card p-6 text-center space-y-4 animate-fade-up">
            <span className="inline-flex text-[11px] font-bold text-warn bg-warn-wash border border-warn/30 rounded-full px-3 py-1">
              {t('demo.badge')}
            </span>
            <h3 className="text-xl font-extrabold">{t('demo.step7Title')}</h3>
            <p className="text-sm text-ink/70">{t('demo.step7Desc')}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href="/insights" className="btn-primary inline-flex items-center gap-2 text-sm !min-h-[44px]">
                <BarChart3 size={17} /> {t('demo.openInsights')}
              </a>
              <button type="button" onClick={reset} disabled={busy} className="btn-secondary inline-flex items-center gap-2 text-sm !min-h-[44px]">
                <RotateCcw size={15} /> {t('demo.reset')}
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
