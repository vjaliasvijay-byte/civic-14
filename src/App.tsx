// CivicLadder — voice-first civic complaint app for Chennai.
// One screen, one obvious action: Speak -> Confirm -> Track.
import { useState, useEffect, useRef, useCallback } from 'react';
import { ListOrdered as LadderIcon, Keyboard, Headphones, Square, Volume2, Mic, Loader2, BarChart3, ShieldCheck, Lock, Sun, Moon, X } from 'lucide-react';
import { Button, Card, Chip } from '@/components/ui';

import MicOrb from '@/components/MicOrb';
import StepIndicator from '@/components/StepIndicator';
import ConfirmCard from '@/components/ConfirmCard';
import SuccessCard from '@/components/SuccessCard';
import StatusView from '@/components/StatusView';
import MyComplaints from '@/components/MyComplaints';
import DemoControls from '@/components/DemoControls';
import Toast from '@/components/Toast';
import PendingCard from '@/components/PendingCard';

import voiceAdapter from '@/voice/voiceAdapter';
import { startHandsFree } from '@/voice/handsFree';
import api from '@/api/client';
import { SUPPORTED_LANGS, detectDefaultLang, makeT, spellId, friendlyDate } from '@/i18n';
import { loadScriptFont } from '@/i18n/fonts';
import { createQueue } from '@/offline/queue';
import { createConnection } from '@/api/connection';
import type { Complaint, Draft, QueueAction } from '@/types';

const LANGS: string[] = SUPPORTED_LANGS;
const MY_IDS_KEY = 'civicladder.myIds';

type View =
  | { name: 'speak' }
  | { name: 'confirm'; draft: Draft }
  | { name: 'success'; complaint: Complaint }
  | { name: 'status'; id: string; initialComplaint?: Complaint };

// Multi-issue: a pending follow-up draft ("you also mentioned garbage") pre-filled with
// the same location, offered after the first complaint is registered.
interface FollowUp { category: string; locationText: string; city: string; severity: string; }

// Errors from the API client carry a code (and sometimes extra fields).
interface ApiErrorLike { code?: string; existingId?: string; }
const asApiError = (e: unknown): ApiErrorLike => (e && typeof e === 'object' ? e as ApiErrorLike : {});

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('civicladder.theme');
      if (saved === 'light' || saved === 'dark') return saved;
      if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
    } catch { /* storage unavailable */ }
    return 'light';
  });
  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.dataset.theme = theme;
  }, [theme]);
  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('civicladder.theme', next); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const [lang, setLangState] = useState<string>(() => detectDefaultLang());
  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = lang;
    loadScriptFont(lang); // Indic stylesheet injected only for the active language
  }, [lang]);
  const setLang = useCallback((l: string) => {
    const next = LANGS.includes(l) ? l : 'en';
    setLangState(next);
    setSuggestedLang(null);
    if (typeof document !== 'undefined') document.documentElement.lang = next;
    try { localStorage.setItem('civicladder.lang', next); } catch { /* storage unavailable */ }
    voiceAdapter.stop();
    if (hfRef.current) { hfRef.current.stop(); hfRef.current = null; setHfActive(false); setHfPhase(null); setHfPrompt(''); }
  }, []);
  const [ttsAvailable, setTtsAvailable] = useState(true);
  const [recAvailable, setRecAvailable] = useState(true);
  useEffect(() => {
    const check = () => {
      setTtsAvailable(voiceAdapter.hasVoice(lang));
      setRecAvailable(voiceAdapter.recognitionSupported(lang));
    };
    check();
    return voiceAdapter.onVoicesChanged(check);
  }, [lang]);
  const t = makeT(lang);

  const [supported, setSupported] = useState(true);
  const [micError, setMicError] = useState<string | null>(null); // 'denied' | 'no-speech' | 'network' | ...
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showTyped, setShowTyped] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [suggestedLang, setSuggestedLang] = useState<string | null>(null);

  const [view, setView] = useState<View>({ name: 'speak' });
  const [statusReply, setStatusReply] = useState<{ spoken: string; display: string } | null>(null);
  const [myIds, setMyIds] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem(MY_IDS_KEY) || '[]');
      return Array.isArray(v) ? v.filter((x) => typeof x === 'string' && /^CL-\d+$/.test(x)) : [];
    } catch { return []; }
  });
  const [pending, setPending] = useState<{ id: string }[]>([]); // resolved by an officer, awaiting 'was it fixed?'
  const [hfActive, setHfActive] = useState(false);
  const [hfPhase, setHfPhase] = useState<string | null>(null);
  const [hfOnScreen, setHfOnScreen] = useState(false);
  const [hfPrompt, setHfPrompt] = useState('');
  const [hfLog, setHfLog] = useState<{ role: string; text: string }[]>([]);
  const [hfHeard, setHfHeard] = useState('');
  const [backendOk, setBackendOk] = useState<boolean | null>(null); // null = checking
  const [queueCount, setQueueCount] = useState(0);
  const [netState, setNetState] = useState<'online' | 'waking' | 'offline'>('online');
  const [wakingIn, setWakingIn] = useState(0);
  const [newVersionReady, setNewVersionReady] = useState(false);
  const [refreshWorker, setRefreshWorker] = useState<(() => void) | null>(null);
  const [followUp, setFollowUp] = useState<FollowUp | null>(null);
  // Batch 7 privacy notice: shown via compact trust chip + bottom sheet.
  const [showPrivacy, setShowPrivacy] = useState(() => {
    try { return localStorage.getItem('civicladder.privacyNotice') !== 'done'; } catch { return false; }
  });
  const [privacySheetOpen, setPrivacySheetOpen] = useState(false);
  const dismissPrivacy = useCallback(() => {
    setShowPrivacy(false);
    setPrivacySheetOpen(false);
    try { localStorage.setItem('civicladder.privacyNotice', 'done'); } catch { /* storage unavailable */ }
  }, []);
  useEffect(() => {
    if (!privacySheetOpen) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPrivacySheetOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [privacySheetOpen]);

  const stopListenRef = useRef<(() => void) | null>(null);
  const hfRef = useRef<{ stop: () => void } | null>(null);
  const hfStartRef = useRef<number | null>(null);
  const fallbackLoggedRef = useRef<string | null>(null);
  // How this complaint is being filed + when it started, for the real time-to-file metric.
  const filingRef = useRef<{ mode: string | null; startedAt: number | null }>({ mode: null, startedAt: null });
  // Request id for the complaint currently being filed; reused across retries.
  const pendingReqRef = useRef<string | null>(null);

  const eventModeFor = useCallback(() => {
    if (filingRef.current.mode === 'typed') return 'typed';
    return ttsAvailable ? 'full' : 'on-screen';
  }, [ttsAvailable]);

  useEffect(() => {
    if (!recAvailable) {
      setShowTyped(true);
      if (fallbackLoggedRef.current !== lang) {
        fallbackLoggedRef.current = lang;
        api.logEvent('fallback_to_typed', 'typed', { lang, reason: 'recognition_missing' });
      }
    }
  }, [recAvailable, lang]);

  const showToast = useCallback((msg: string) => setToast(msg), []);

  const addMyId = useCallback((id: string) => {
    setMyIds((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, 50);
      try { localStorage.setItem(MY_IDS_KEY, JSON.stringify(next)); } catch { /* storage full */ }
      return next;
    });
  }, []);

  const checkBackend = useCallback(() => {
    setBackendOk(null);
    api.health().then(() => setBackendOk(true)).catch(() => setBackendOk(false));
  }, []);

  useEffect(() => {
    setSupported(voiceAdapter.recognitionSupported());
    checkBackend();
    // Warm-up ping: the connection manager would find the server anyway, but an
    // explicit immediate health call on load shortens the first "waking" phase.
    api.health().catch(() => { /* the connection manager keeps polling */ });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- offline queue + connection ----------

  const queueRef = useRef<ReturnType<typeof createQueue> | null>(null);
  const flushTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const syncQueueCount = useCallback(() => {
    try { setQueueCount(queueRef.current ? queueRef.current.count() : 0); } catch { /* ignore */ }
  }, []);

  const flushQueue = useCallback(async () => {
    const q = queueRef.current;
    if (!q || !q.count()) return;
    const res = await q.flush(async (action: QueueAction) => {
      if (action.type === 'create') {
        const c = await api.createComplaint(action.payload, action.lang) as Complaint;
        addMyId(c.id);
        showToast(t('queuedSent', { id: c.id }));
      } else if (action.type === 'support') {
        await api.supportComplaint(action.payload.id as string, action.payload.clientId as string);
      } else if (action.type === 'verify') {
        await api.verifyComplaint(action.payload.id as string, action.payload.fixed as boolean);
      } else {
        const err: ApiErrorLike = Object.assign(new Error('BAD_ACTION'), { code: 'BAD_ACTION' }); throw err;
      }
    });
    syncQueueCount();
    if (res.removed.some((r: { id: string; error?: string }) => r.error)) {
      showToast(t('queuedProblem'));
    }
  }, [addMyId, showToast, t, syncQueueCount]);

  const netStateRef = useRef<string>('online');
  useEffect(() => { netStateRef.current = netState; }, [netState]);

  useEffect(() => {
    const q = createQueue();
    queueRef.current = q;
    syncQueueCount();

    const conn = createConnection({
      healthCheck: () => api.health(),
      onState: (s: 'online' | 'waking' | 'offline') => {
        setNetState(s);
        setWakingIn(s === 'waking' ? conn.secondsUntilRetry() : 0);
        setBackendOk(s === 'offline' ? false : null);
      },
    });
    conn.start();
    const wakeTick = setInterval(() => { if (netStateRef.current === 'waking') setWakingIn(conn.secondsUntilRetry()); }, 1000);

    const tryFlush = () => { if (navigator.onLine) flushQueue(); };
    const offOnline = conn.onOnline(tryFlush);
    window.addEventListener('online', tryFlush);
    flushTimerRef.current = setInterval(tryFlush, 15000);
    tryFlush(); // flush on start if there is anything queued and we are reachable

    // "New version, tap to refresh" from the service worker.
    const onSwUpdate = () => { setNewVersionReady(true); setRefreshWorker(() => () => window.location.reload()); };
    window.addEventListener('civicladder:sw-update', onSwUpdate);

    return () => {
      offOnline();
      conn.stop();
      window.removeEventListener('online', tryFlush);
      window.removeEventListener('civicladder:sw-update', onSwUpdate);
      clearInterval(wakeTick);
      if (flushTimerRef.current) clearInterval(flushTimerRef.current);
    };
  }, [flushQueue, syncQueueCount]);

  const enqueueAction = useCallback((type: string, payload: Record<string, unknown>, reqId: string | null) => {
    const q = queueRef.current;
    if (!q) return;
    try {
      q.enqueue({ type, payload, lang, request_id: reqId });
      syncQueueCount();
      const msg = t('queuedSaved');
      voiceAdapter.speak(msg, lang);
      showToast(msg);
    } catch (e) {
      if (e && (e as ApiErrorLike).code === 'QUEUE_FULL') showToast(t('queueFull'));
      else showToast(t('networkError'));
    }
  }, [lang, showToast, t, syncQueueCount]);

  // Map API errors to a friendly, accurate message (and flag a dead backend).
  const failMessage = useCallback((e: unknown) => {
    const code = asApiError(e)?.code;
    if (code === 'BACKEND_UNAVAILABLE' || code === 'NETWORK_ERROR' || code === 'TIMEOUT') setBackendOk(false);
    if (code === 'BACKEND_UNAVAILABLE') return t('backendUnavailable');
    if (code === 'TIMEOUT') return t('serverSlow');
    if (code === 'BAD_LOCATION') return t('locationMissing');
    return t('networkError');
  }, [t]);

  // ---------- the shared pipeline (voice and typed both end here) ----------

  const runPipeline = useCallback(async (text: string, alternatives: string[] = []) => {
    setBusy(true);
    setTranscript(text);
    setSuggestedLang(null);
    const stepChannel = filingRef.current.mode === 'voice' ? 'voice' : 'tap';
    try {
      const res = await api.interpret(text, lang, myIds, alternatives);
      if (res.detectedLang && LANGS.includes(res.detectedLang) && res.detectedLang !== lang) {
        setSuggestedLang(res.detectedLang);
      }
      if (res.intent === 'file' && res.draft) {
        voiceAdapter.speak(t('confirmTitle'), lang);
        api.logEvent('draft_shown', eventModeFor(), { category: res.draft.category, confidence: res.draft.confidence, lang });
        api.logEvent('core_step', stepChannel, { step: 'file', channel: stepChannel, is_demo: false, lang });
        setView({ name: 'confirm', draft: { ...res.draft, rawText: res.draft.heardAs && alternatives.length ? alternatives[res.draft.usedAlternativeIndex ?? 0] || text : text } });
      } else if (res.intent === 'clarify' && res.clarify === 'location' && res.draft) {
        const msg = res.spokenReply || t('didYouMeanPlace', { a: (res.options || [])[0] || '', b: (res.options || [])[1] || '' });
        voiceAdapter.speak(msg, lang);
        api.logEvent('draft_shown', eventModeFor(), { category: res.draft.category, confidence: res.draft.confidence, lang });
        api.logEvent('core_step', stepChannel, { step: 'file', channel: stepChannel, is_demo: false, lang });
        setView({ name: 'confirm', draft: { ...res.draft, placeCandidates: res.options || [], needsLocation: true, rawText: text } });
      } else if (res.intent === 'status') {
        api.logEvent('core_step', stepChannel, { step: 'status', channel: stepChannel, is_demo: false, lang });
        if (res.needId) {
          voiceAdapter.speak(t('askForId'), lang);
          setStatusReply({ spoken: t('askForId'), display: t('askForId') });
        } else if (res.notFound) {
          voiceAdapter.speak(t('notFound'), lang);
          setStatusReply({ spoken: t('notFound'), display: t('notFound') });
        } else if (res.complaint) {
          voiceAdapter.speak(res.spokenReply, lang);
          setStatusReply({ spoken: res.spokenReply, display: res.displayReply });
          setView({ name: 'status', id: res.complaint.id, initialComplaint: res.complaint });
        }
      } else {
        const msg = res.spokenReply || t('unknownReply');
        voiceAdapter.speak(msg, lang);
        setStatusReply({ spoken: msg, display: res.displayReply || msg });
      }
    } catch (e) {
      showToast(failMessage(e));
    } finally {
      setBusy(false);
    }
  }, [lang, myIds, t, showToast, failMessage, eventModeFor]);

  // ---------- voice ----------

  const startListening = useCallback(() => {
    if (!recAvailable) {
      setShowTyped(true);
      api.logEvent('fallback_to_typed', 'typed', { lang, reason: 'recognition_missing' });
      return;
    }
    setMicError(null);
    setTranscript('');
    setStatusReply(null);
    filingRef.current = { mode: 'voice', startedAt: Date.now() };
    setListening(true);
    stopListenRef.current = voiceAdapter.listen({
      lang,
      onInterim: (text: string) => setTranscript(text),
      onFinal: (text: string, alternatives: string[]) => {
        setListening(false);
        runPipeline(text, alternatives || []);
      },
      onError: (err: string) => {
        setListening(false);
        api.logEvent('voice_error', ttsAvailable ? 'full' : 'on-screen', { error: err, lang });
        if (err === 'language-not-supported') {
          setRecAvailable(voiceAdapter.recognitionSupported(lang));
          setShowTyped(true);
          api.logEvent('fallback_to_typed', 'typed', { lang, reason: 'language_not_supported' });
          showToast(t('recognitionMissingTyped', { language: t(`langName_${lang}`) }));
        } else if (err === 'not-allowed' || err === 'service-not-allowed') {
          setMicError('denied');
          voiceAdapter.speak(t('micDeniedSpoken'), lang);
          showToast(t('micDenied'));
        } else if (err === 'no-speech') {
          setMicError('no-speech');
          voiceAdapter.speak(t('noSpeechSpoken'), lang);
          showToast(t('noSpeech'));
        } else if (err === 'network') {
          setMicError('network');
          voiceAdapter.speak(t('voiceNetworkSpoken'), lang);
          showToast(t('voiceNetworkError'));
        } else if (err === 'aborted') { /* user stopped */ }
        else {
          setMicError('no-speech');
          voiceAdapter.speak(t('noSpeechSpoken'), lang);
          showToast(t('noSpeech'));
        }
      },
    });
  }, [recAvailable, ttsAvailable, lang, runPipeline, showToast, t]);

  const stopListening = useCallback(() => {
    if (stopListenRef.current) stopListenRef.current();
    stopListenRef.current = null;
    setListening(false);
  }, []);

  useEffect(() => () => { if (stopListenRef.current) stopListenRef.current(); if (hfRef.current) hfRef.current.stop(); voiceAdapter.stop(); }, []);

  // ---------- hands-free ----------

  const stopHandsFree = useCallback(() => {
    if (hfRef.current) { hfRef.current.stop(); hfRef.current = null; }
    setHfActive(false); setHfPhase(null); setHfHeard(''); setHfPrompt(''); setHfOnScreen(false);
  }, []);

  const myIdsRef = useRef<string[]>([]);
  useEffect(() => { myIdsRef.current = myIds; }, [myIds]);

  const startHF = useCallback(() => {
    if (!recAvailable || hfRef.current) return;
    stopListening();
    const onScreen = !ttsAvailable;
    setHfLog([]); setHfHeard(''); setHfPrompt(''); setHfOnScreen(onScreen); setHfActive(true); setView({ name: 'speak' }); hfStartRef.current = null;
    api.logEvent('handsfree_started', onScreen ? 'on-screen' : 'full', { lang });
    hfRef.current = startHandsFree({
      lang,
      onScreen,
      getIds: () => myIdsRef.current,
      onPhase: setHfPhase,
      onPrompt: setHfPrompt,
      onScriptDetected: (dl: string) => { if (LANGS.includes(dl) && dl !== lang) setSuggestedLang(dl); },
      onInterim: (t: string) => { if (!hfStartRef.current) hfStartRef.current = Date.now(); setHfHeard(t); },
      onLog: (role: string, text: string) => setHfLog((l) => [...l.slice(-3), { role, text }]),
      onDraft: (d: Draft | null) => {
        if (d) setView({ name: 'confirm', draft: d });
        else setView((v) => (v.name === 'confirm' ? { name: 'speak' } : v));
      },
      register: async (d: Draft) => {
        const started = hfStartRef.current;
        const c = await api.createComplaint({ category: d.category, location_text: d.locationText, city: d.city || 'Chennai', severity: d.severity, original_text: d.rawText || d.heardAs || d.locationText, input_mode: 'handsfree', ...(started ? { time_to_file_ms: Date.now() - started } : {}) }, lang) as Complaint;
        hfStartRef.current = null;
        addMyId(c.id);
        setView({ name: 'success', complaint: c });
        return c;
      },
      onExit: (reason?: string) => {
        hfRef.current = null; setHfActive(false); setHfPhase(null); setHfHeard(''); setHfPrompt(''); setHfOnScreen(false);
        if (reason === 'unsupported') {
          setRecAvailable(voiceAdapter.recognitionSupported(lang));
          setShowTyped(true);
          api.logEvent('fallback_to_typed', 'typed', { lang, reason: 'language_not_supported' });
          showToast(t('recognitionMissingTyped', { language: t(`langName_${lang}`) }));
        }
      },
    });
  }, [recAvailable, ttsAvailable, lang, stopListening, addMyId, showToast, t]);

  // Complaints an officer marked resolved that the resident has not confirmed yet.
  useEffect(() => {
    if (!myIds.length) { setPending([]); return undefined; }
    let alive = true;
    const f = () => api.getComplaints(myIds.slice(0, 20), lang)
      .then((r: { complaints?: Complaint[] }) => { if (alive) setPending((r.complaints || []).filter((c: Complaint) => c.status === 'RESOLVED' && c.verified === null)); })
      .catch(() => {});
    f();
    const timer = setInterval(f, 15000);
    return () => { alive = false; clearInterval(timer); };
  }, [myIds, lang, view.name]);

  const supportDuplicate = useCallback(async (id: string) => {
    try {
      const r = await api.supportComplaint(id, api.clientId());
      showToast(r.alreadySupported ? `You already added your voice to ${id}.` : `Added your voice to ${id}. It now has higher priority.`);
      voiceAdapter.speak(r.alreadySupported ? 'You already supported that complaint.' : 'Done. I added your voice to the existing complaint.', lang);
      setView({ name: 'status', id, initialComplaint: r as Complaint });
    } catch (e) { showToast(failMessage(e)); }
  }, [lang, showToast, failMessage]);

  // ---------- registration ----------

  const friendlyDeadline = useCallback((iso: string) => friendlyDate(iso, lang), [lang]);

  const registerComplaint = useCallback(async (payload: Record<string, unknown>) => {
    setBusy(true);
    try {
      const f = filingRef.current;
      api.logEvent('confirmed', eventModeFor(), { category: payload.category, lang });
      api.logEvent('core_step', 'tap', { step: 'confirm', channel: 'tap', is_demo: false, lang });
      const meta = f.mode ? { input_mode: f.mode, ...(f.startedAt ? { time_to_file_ms: Date.now() - f.startedAt } : {}) } : {};
      // One request_id per filing attempt: every retry (auto or manual, online or from the
      // offline queue) reuses it, so the server replays instead of creating a duplicate.
      const reqId = pendingReqRef.current || api.newRequestId();
      pendingReqRef.current = reqId;
      let complaint: Complaint | null;
      try {
        complaint = await api.createComplaint({ ...payload, ...meta, request_id: reqId }, lang) as Complaint;
    } catch (e) {
      const code = asApiError(e)?.code;
      const transient = code === 'NETWORK_ERROR' || code === 'TIMEOUT' || code === 'BACKEND_UNAVAILABLE';
        if (!transient) throw e;
        enqueueAction('create', { ...payload, ...meta, request_id: reqId }, reqId);
        filingRef.current = { mode: null, startedAt: null };
        resetToSpeak();
        return;
      }
      pendingReqRef.current = null;
      filingRef.current = { mode: null, startedAt: null };
      if (!complaint || !complaint.id) throw Object.assign(new Error('BACKEND_UNAVAILABLE'), { code: 'BACKEND_UNAVAILABLE' });
      addMyId(complaint.id);
      if (complaint.replay) {
        showToast(t('alreadyRegistered', { id: complaint.id }));
      }
      const spoken = t('registeredSpoken', { id: spellId(complaint.id, lang), date: friendlyDeadline(complaint.level_deadline) });
      voiceAdapter.speak(spoken, lang);
      // Multi-issue: remember the extra categories mentioned, with the same location,
      // so the success card can offer "file the garbage problem too?".
      const also = (view.name === 'confirm' ? view.draft.also : []) || [];
      if (also.length && payload.location_text) {
        setFollowUp({ category: also[0], locationText: String(payload.location_text), city: String(payload.city || 'Chennai'), severity: String(payload.severity || 'MEDIUM') });
      }
      setView({ name: 'success', complaint });
    } catch (e) {
      // Spam guards: point the user at the complaint they already filed.
      const err = asApiError(e);
      if (err?.code === 'ALREADY_FILED' && err?.existingId) {
        const id = err.existingId;
        showToast(t('alreadyFiledMsg', { id }));
        addMyId(id);
        try {
          const c = await api.getComplaint(id, lang) as Complaint;
          setView({ name: 'status', id, initialComplaint: c });
        } catch { setView({ name: 'status', id, initialComplaint: undefined }); }
        return;
      }
      if (err?.code === 'FILING_LIMIT') { showToast(t('filingLimit')); return; }
      showToast(failMessage(e));
    } finally {
      setBusy(false);
    }
  }, [lang, addMyId, showToast, t, failMessage, enqueueAction, friendlyDeadline, view.name, eventModeFor]);

  const resetToSpeak = () => {
    setView({ name: 'speak' });
    setTranscript('');
    setStatusReply(null);
    setSuggestedLang(null);
  };

  // A confirmed view abandoned without filing counts as a cancel for field accuracy.
  const cancelDraft = useCallback(() => {
    api.logEvent('cancelled', eventModeFor(), { lang });
    filingRef.current = { mode: null, startedAt: null };
    resetToSpeak();
  }, [eventModeFor, lang]);

  const switchToSuggested = useCallback((target: string) => {
    api.logEvent('lang_switched', eventModeFor(), { from: lang, to: target, lang });
    setLang(target);
  }, [eventModeFor, lang, setLang]);

  const currentStep = view.name === 'speak' ? 1 : view.name === 'confirm' ? 2 : 3;

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      {/* Subtle gradient ambient hero background (pure CSS, no heavy images) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] -z-10"
        style={{ backgroundImage: 'var(--cl-hero-bg)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 left-1/2 -translate-x-1/2 w-[380px] h-[240px] -z-10"
        style={{ background: 'radial-gradient(closest-side, rgb(var(--cl-accent-light-rgb) / 0.12), transparent)' }}
      />

      <Header lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} t={t} />

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pb-16">
        {/* Compact one-line trust chip under header */}
        <div className="flex justify-center pt-1.5 pb-0.5">
          <button
            type="button"
            onClick={() => setPrivacySheetOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 min-h-[44px] text-xs font-semibold bg-surface/85 border border-ink/10 text-ink/75 hover:border-accent hover:text-accent-dark transition-all duration-200 shadow-soft"
          >
            <ShieldCheck size={14} className="text-accent shrink-0" />
            <span>Private by design · Details</span>
            {showPrivacy && <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />}
          </button>
        </div>

        <div className="sticky top-0 z-10 bg-cream/95 sm:bg-cream/85 sm:backdrop-blur-md py-2 -mx-4 px-4">
          <StepIndicator step={currentStep} lang={lang} />
        </div>

        <StatusChip state={netState} seconds={wakingIn} t={t} />

        {privacySheetOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/60 sm:bg-ink/40 sm:backdrop-blur-sm p-0 sm:p-4 animate-fade-up"
            role="dialog"
            aria-modal="true"
            aria-label="What happens to your data"
            onClick={() => setPrivacySheetOpen(false)}
          >
            <Card
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-card p-6 border-t sm:border border-ink/10 space-y-3"
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-base font-extrabold text-ink flex items-center gap-2">
                  <ShieldCheck size={18} className="text-accent" /> What happens to your data
                </p>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setPrivacySheetOpen(false)}
                  className="w-11 h-11 rounded-full inline-flex items-center justify-center text-ink/60 hover:bg-ink/5 shrink-0"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="text-sm text-ink/75 leading-relaxed">
                We store your complaint text, the place you name, and an anonymous device id. We never ask for your name or phone number.
                If you use your microphone, your browser's speech service may send the audio to its vendor to turn it into text; we only receive the text.
              </p>
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <Button variant="primary" size="sm" className="flex-1" onClick={dismissPrivacy}>Got it</Button>
                <a href="/privacy" className="btn-secondary !min-h-[44px] text-sm inline-flex items-center justify-center flex-1">
                  Details and delete my data
                </a>
              </div>
            </Card>
          </div>
        )}

        {newVersionReady && refreshWorker && (
          <button type="button" onClick={refreshWorker} className="mb-4 w-full rounded-2xl bg-accent text-white px-4 py-3 text-sm font-bold animate-fade-up">
            {t('newVersion')}
          </button>
        )}

        {queueCount > 0 && (
          <PendingCard
            count={queueCount}
            label={t('waitingToSend')}
            sendNowLabel={t('sendNow')}
            onSendNow={flushQueue}
            onOpen={() => setView({ name: 'speak' })}
          />
        )}

        {hfActive && (
          <div className="mb-4 card p-4 border-2 border-accent/40 animate-fade-up" role="status" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="inline-flex items-center gap-2 font-bold text-accent-dark min-w-0 break-words">
                {hfPhase === 'listening' ? <Mic size={18} className="animate-pulse shrink-0" /> : hfPhase === 'speaking' || hfPhase === 'prompt' ? <Volume2 size={18} className="shrink-0" /> : <Loader2 size={18} className="animate-spin shrink-0" />}
                <span className="break-words">{t('handsFreeLabel')}: {hfPhase === 'listening' ? t('handsFreeListening') : hfPhase === 'speaking' ? t('handsFreeSpeaking') : hfPhase === 'prompt' ? t('handsFreePrompt') : t('handsFreeThinking')}</span>
              </span>
              <button type="button" onClick={stopHandsFree} className="btn-secondary !min-h-[44px] text-sm inline-flex items-center gap-1.5 shrink-0"><Square size={14} /> {t('handsFreeStop')}</button>
            </div>
            {hfOnScreen && (
              <p className="text-xs font-semibold text-warn mt-1.5 break-words">{t('onScreenPromptBanner', { language: t(`langName_${lang}`) })}</p>
            )}
            {hfHeard && hfPhase === 'listening' && <p className="text-sm italic text-ink/70 mt-2 break-words">“{hfHeard}”</p>}
            {(hfPrompt || (hfLog.length > 0 && hfLog[hfLog.length - 1].role === 'app')) && (
              <p className={hfOnScreen ? 'text-lg sm:text-xl font-bold text-ink mt-2 leading-relaxed break-words' : 'text-sm text-ink/75 mt-2 break-words leading-relaxed'}>
                {hfPrompt || hfLog[hfLog.length - 1].text}
              </p>
            )}
          </div>
        )}

        {pending.length > 0 && view.name !== 'status' && (
          <button type="button" onClick={() => setView({ name: 'status', id: pending[0].id, initialComplaint: undefined })} className="mb-4 w-full min-h-[44px] text-left rounded-2xl bg-accent-wash border border-accent/40 px-4 py-3 text-sm font-semibold text-accent-dark">
            {pending[0].id} was marked resolved. Was it fixed? Tap to answer{pending.length > 1 ? ` (${pending.length} waiting)` : ''}.
          </button>
        )}

        {backendOk === false && (
          <div className="mb-4 rounded-2xl bg-warn-wash border border-warn/30 text-warn px-4 py-3 text-sm font-semibold flex items-center justify-between gap-3" role="alert">
            <span>{t('backendUnavailable')}</span>
            <button type="button" onClick={checkBackend} className="underline underline-offset-4 shrink-0 min-h-[44px] px-2">{t('retry')}</button>
          </div>
        )}

        {recAvailable && !ttsAvailable && (
          <div className="mb-4 rounded-2xl bg-warn-wash border border-warn/30 text-warn px-4 py-3 text-sm font-semibold" role="status">
            {t('onScreenPromptBanner', { language: t(`langName_${lang}`) })}
          </div>
        )}

        {/* voice support banner */}
        {!recAvailable && (
          <div className="mb-4 rounded-2xl bg-warn-wash border border-warn/30 text-warn px-4 py-3 text-sm font-semibold" role="alert">
            {supported ? t('recognitionMissingTyped', { language: t(`langName_${lang}`) }) : t('voiceUnsupported')}
          </div>
        )}
        {micError === 'denied' && (
          <div className="mb-4 rounded-2xl bg-danger-wash border border-danger/30 text-danger px-4 py-3 text-sm font-semibold" role="alert">
            {t('micDenied')}
          </div>
        )}
        {micError === 'no-speech' && (
          <div className="mb-4 rounded-2xl bg-warn-wash border border-warn/30 text-warn px-4 py-3 text-sm font-semibold" role="status">
            {t('noSpeech')}
          </div>
        )}
        {micError === 'network' && (
          <div className="mb-4 rounded-2xl bg-danger-wash border border-danger/30 text-danger px-4 py-3 text-sm font-semibold" role="alert">
            {t('voiceNetworkError')}
          </div>
        )}

        {view.name === 'speak' && (
          <section className="animate-fade-up pt-1">
            <h2 className="text-xl sm:text-3xl font-extrabold text-center text-ink tracking-tight mb-2">
              {t('tagline')}
            </h2>

            <MicOrb
              listening={listening}
              busy={busy}
              hfPhase={hfActive ? hfPhase : null}
              onClick={listening ? stopListening : startListening}
              lang={lang}
              disabled={busy || !recAvailable}
            />

            <Card glass className="mt-3 px-5 py-3.5 text-center max-w-lg mx-auto" aria-live="polite">
              {transcript ? (
                <p key={transcript} className="text-[15px] text-ink/90 italic animate-fade-up">“{transcript}”</p>
              ) : (
                <p className="text-sm text-ink/50">{t('transcriptPlaceholder')}</p>
              )}
              {suggestedLang && suggestedLang !== lang && (
                <div className="mt-2.5">
                  <Chip
                    active
                    onClick={() => switchToSuggested(suggestedLang)}
                    className="text-xs font-bold"
                  >
                    {t('switchToLang', { language: t(LANG_LABEL_KEYS[suggestedLang] || 'langEn') })}
                  </Chip>
                </div>
              )}
            </Card>

            <div className="mt-4 text-center animate-fade-up" style={{ animationDelay: '60ms' }}>
              <Button
                variant="secondary"
                onClick={startHF}
                disabled={!recAvailable || busy || hfActive}
                className="rounded-full px-6"
              >
                <Headphones size={18} className="text-accent shrink-0" /> {t('handsFreeButton')}
              </Button>
              <p className="text-xs text-ink/60 mt-2 max-w-md mx-auto">
                {!recAvailable
                  ? t('recognitionMissingTyped', { language: t(`langName_${lang}`) })
                  : ttsAvailable
                    ? t('handsFreeFullHint')
                    : t('handsFreeOnScreenHint')}
              </p>
            </div>

            <div className="mt-5 text-center animate-fade-up" style={{ animationDelay: '120ms' }}>
              <div className="text-xs font-semibold uppercase tracking-widest text-ink/50 mb-2.5">{t('tryThese')}</div>
              <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center gap-2">
                {[t('example1'), t('example2'), t('example3')].map((ex) => (
                  <Chip key={ex} disabled={busy} onClick={() => { filingRef.current = { mode: null, startedAt: null }; runPipeline(ex); }}>
                    “{ex}”
                  </Chip>
                ))}
              </div>
            </div>

            <div className="mt-6 text-center">
              <button type="button" className="inline-flex items-center gap-1.5 text-accent-dark font-semibold underline underline-offset-4 min-h-[44px] hover:text-accent" onClick={() => setShowTyped((s) => !s)}>
                <Keyboard size={17} /> {t('typeInstead')}
              </button>
              {showTyped && (
                <form
                  className="mt-3 flex gap-2 max-w-md mx-auto animate-fade-up"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (typedText.trim() && !busy) { runPipeline(typedText.trim()); setTypedText(''); }
                  }}
                >
                  <input
                    type="text"
                    value={typedText}
                    onChange={(e) => { if (e.target.value && !typedText) filingRef.current = { mode: 'typed', startedAt: Date.now() }; setTypedText(e.target.value); }}
                    placeholder={t('typePlaceholder')}
                    aria-label={t('typeInstead')}
                    className="flex-1 rounded-2xl border border-ink/15 bg-white px-4 py-3 text-base min-h-[48px] focus:border-accent"
                  />
                  <button type="submit" disabled={busy || !typedText.trim()} className="btn-primary">{t('submitTyped')}</button>
                </form>
              )}
            </div>

            {statusReply && (
              <div className="mt-6 card p-5 text-center animate-fade-up" aria-live="polite">
                <p className="text-[15px] text-ink/80">{statusReply.display}</p>
              </div>
            )}
          </section>
        )}

        {view.name === 'confirm' && (
          <section className="mt-4">
            <ConfirmCard
              key={`${view.draft.category}|${view.draft.locationText}|${view.draft.severity}|${(view.draft.duplicates || []).length}`}
              draft={view.draft}
              onConfirm={(p: Record<string, unknown>) => { if (hfRef.current) stopHandsFree(); return registerComplaint(p); }}
              onFiled={(fields: string[]) => {
                api.logEvent('draft_corrected', eventModeFor(), { fields: fields.join(','), lang });
                if (fields.length > 0) api.logEvent('core_step', 'tap', { step: 'correct', channel: 'tap', is_demo: false, lang });
              }}
              onSupport={supportDuplicate}
              onSpeakAgain={cancelDraft}
              busy={busy || backendOk === false}
              lang={lang}
              suggestedLang={suggestedLang}
              onSwitchLang={switchToSuggested}
            />
          </section>
        )}

        {view.name === 'success' && (
          <section className="mt-4">
            <SuccessCard complaint={view.complaint} lang={lang} onToast={showToast} />
            {followUp && (
              <div className="mt-4 card p-5 border-2 border-accent/40 animate-fade-up" role="status">
                <p className="text-sm font-semibold mb-3">{t('followUpAsk', { category: t(`category${followUp.category}`) })}</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    className="btn-primary flex-1"
                    disabled={busy}
                    onClick={() => {
                      const fu = followUp; setFollowUp(null);
                      filingRef.current = { mode: null, startedAt: null };
                      setView({ name: 'confirm', draft: { intent: 'file', category: fu.category, locationText: fu.locationText, city: fu.city, severity: fu.severity, confidence: 1, needsLocation: false, duplicates: [], also: [], rawText: '' } as unknown as Draft });
                    }}
                  >
                    {t('followUpYes')}
                  </button>
                  <button type="button" className="btn-secondary flex-1" onClick={() => setFollowUp(null)}>{t('followUpNo')}</button>
                </div>
              </div>
            )}
            <div className="mt-5 text-center">
              <button type="button" onClick={resetToSpeak} className="btn-secondary">{t('tapAndSpeak')}</button>
            </div>
          </section>
        )}

        {view.name === 'status' && (
          <section className="mt-4">
            <StatusView
              complaintId={view.id}
              initialComplaint={view.initialComplaint}
              lang={lang}
              onBack={resetToSpeak}
              onToast={showToast}
            />
            {statusReply && (
              <div className="mt-5 card p-5 text-center" aria-live="polite">
                <p className="text-[15px] text-ink/80">{statusReply.display}</p>
              </div>
            )}
          </section>
        )}

        <div className="mt-8 space-y-4">
          <MyComplaints ids={myIds} lang={lang} queuedCount={queueCount} onOpen={(id: string) => { api.logEvent('core_step', 'tap', { step: 'status', channel: 'tap', is_demo: false, lang }); setStatusReply(null); setView({ name: 'status', id }); }} />
          <DemoControls
            complaintId={view.name === 'status' ? view.id : view.name === 'success' ? view.complaint.id : null}
            onUpdated={(c: Complaint) => setView((v) => (v.name === 'status' ? { ...v, initialComplaint: c } : v.name === 'success' ? { name: 'success', complaint: c } : v))}
            onToast={showToast}
          />
          <div className="flex justify-center gap-4 text-sm flex-wrap">
            <a href="/insights" className="inline-flex items-center gap-1.5 min-h-[44px] px-1 text-accent-dark font-semibold underline underline-offset-4"><BarChart3 size={15} /> Insights</a>
            <a href="/officer" className="inline-flex items-center gap-1.5 min-h-[44px] px-1 text-accent-dark font-semibold underline underline-offset-4"><ShieldCheck size={15} /> Officer console (simulated)</a>
            <a href="/privacy" className="inline-flex items-center gap-1.5 min-h-[44px] px-1 text-accent-dark font-semibold underline underline-offset-4"><Lock size={15} /> Privacy</a>
          </div>
        </div>
      </main>

      <Toast toast={toast} onDone={() => setToast(null)} />
    </div>
  );
}

// Header status chip: online | waking (with retry countdown) | offline.
function StatusChip({ state, seconds, t }: { state: 'online' | 'waking' | 'offline'; seconds: number; t: (k: string, p?: Record<string, unknown>) => string }) {
  if (state === 'online') return null;
  const label = state === 'offline' ? t('youAreOffline') : t('serverWaking', { s: seconds || 5 });
  const cls = state === 'offline'
    ? 'bg-warn-wash border-warn/30 text-warn'
    : 'bg-ink/5 border-ink/15 text-ink/70';
  return (
    <div className={`mt-3 rounded-2xl border px-4 py-2.5 text-sm font-semibold text-center ${cls}`} role="status" aria-live="polite">
      {label}
    </div>
  );
}

// ---------- header ----------

function Header({ lang, setLang, theme, toggleTheme, t }: { lang: string; setLang: (l: string) => void; theme: 'light' | 'dark'; toggleTheme: () => void; t: (k: string, p?: Record<string, unknown>) => string }) {
  return (
    <header className="w-full glass-card !rounded-none !border-x-0 !border-t-0">
      <div className="max-w-2xl mx-auto px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-2xl bg-brand-gradient text-white flex items-center justify-center shrink-0 shadow-soft" aria-hidden="true">
              <LadderIcon size={18} />
            </span>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold leading-tight truncate">{t('appName')}</h1>
              <p className="text-[11px] text-ink/55 leading-tight truncate">{t('tagline')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="sm:hidden w-11 h-11 rounded-full border border-ink/10 bg-surface flex items-center justify-center text-ink/75 hover:border-accent hover:text-accent-dark transition-all duration-200 shrink-0"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        <div className="flex items-center gap-2 min-w-0">
          <LanguageSelector lang={lang} setLang={setLang} t={t} />
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="hidden sm:inline-flex w-11 h-11 rounded-full border border-ink/10 bg-surface items-center justify-center text-ink/75 hover:border-accent hover:text-accent-dark transition-all duration-200 shrink-0"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}

const LANG_LABEL_KEYS: Record<string, string> = {
  en: 'langEn',
  hi: 'langHi',
  ta: 'langTa',
  kn: 'langKn',
  te: 'langTe',
};

function LanguageSelector({ lang, setLang, t }: { lang: string; setLang: (l: string) => void; t: (k: string, p?: Record<string, unknown>) => string }) {
  return (
    <div
      className="flex flex-nowrap items-center overflow-x-auto no-scrollbar rounded-full bg-ink/5 p-1 border border-ink/10 max-w-full"
      role="group"
      aria-label="Language"
    >
      {LANGS.map((l) => {
        const active = lang === l;
        return (
          <button
            key={l}
            type="button"
            aria-pressed={active}
            onClick={() => setLang(l)}
            className={[
              'px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 min-h-[44px] whitespace-nowrap shrink-0 active:scale-[0.97]',
              active ? 'bg-brand-gradient text-white shadow-soft' : 'text-ink/65 hover:text-accent-dark',
            ].join(' ')}
          >
            {t(LANG_LABEL_KEYS[l] || 'langEn')}
          </button>
        );
      })}
    </div>
  );
}
