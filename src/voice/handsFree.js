// Hands-free conversation loop: the app reads the draft back, listens for a command,
// and files / changes / cancels by voice. Every spoken prompt comes from the i18n
// strings (en.json / ta.json) for the active language; the server parses commands with
// the matching language pack. The server decides what a phrase means (/api/interpret
// with a `context`); this file only runs the conversation. Every step has a tap
// fallback on screen.

import voiceAdapter from './voiceAdapter';
import api from '@/api/client';
import { makeT, spellId } from '@/i18n';

const SUPPORTED_LANGS = ['en', 'hi', 'ta', 'kn', 'te'];
const CAT_KEY = { POTHOLE: 'spokenPOTHOLE', GARBAGE: 'spokenGARBAGE', STREETLIGHT: 'spokenSTREETLIGHT' };
const SEV_KEY = { LOW: 'severityLOW', MEDIUM: 'severityMEDIUM', HIGH: 'severityHIGH' };
// Exit words per language.
const EXIT = {
  en: /^(?:stop|exit|quit|goodbye|bye|that'?s all|i'?m done)(?:\s+(?:hands.?free|listening|mode))?[.!]?$/i,
  hi: /^(?:रुकें|रुको|रुक|बंद\s*करें|बंद\s*करो|बाहर\s*निकलें)(?:\s|$)|^(?:stop|exit|quit|ruko|bas|band\s*karo)(?:\s|$)/i,
  ta: /^(?:நிறுத்து|வெளியேறு|போகிறேன்)(?:\s|$)|^(?:stop|exit|quit|bye)$/i,
  kn: /^(?:ನಿಲ್ಲಿಸು|ನಿಲ್ಲಿಸಿ|ಹೊರಬನ್ನಿ|ಸಾಕು)(?:\s|$)|^(?:stop|exit|quit|nillisu|saaku)(?:\s|$)/i,
  te: /^(?:ఆపు|ఆపండి|బయటకు\s*రా|చాలు)(?:\s|$)|^(?:stop|exit|quit|aapu|chalu)(?:\s|$)/i,
};

/**
 * h: {
 *   lang: 'en' | 'hi' | 'ta' | 'kn' | 'te'  conversation language
 *   onScreen?: boolean                      true -> show large prompt + chime instead of TTS
 *   getIds(): string[]                      newest first
 *   onPhase(phase)                          'speaking' | 'prompt' | 'listening' | 'thinking'
 *   onPrompt?(text)                         latest prompt text for on-screen display
 *   onScriptDetected?(lang)                 called when server detects another script
 *   onInterim(text) / onLog(role, text)
 *   onDraft(draft|null)                     show the draft on screen
 *   register(draft) -> complaint            files it (marks input_mode handsfree)
 *   onExit(reason)
 * }
 */
export function startHandsFree(h) {
  const lang = SUPPORTED_LANGS.includes(h.lang) ? h.lang : 'en';
  const onScreen = h.onScreen !== undefined ? Boolean(h.onScreen) : !voiceAdapter.hasVoice(lang);
  const t = makeT(lang);
  let cancelled = false;
  let stopListen = null;
  let pending = null;

  const say = async (text) => {
    if (cancelled) return;
    h.onLog('app', text);
    h.onPrompt?.(text);
    if (onScreen) {
      h.onPhase('prompt');
      voiceAdapter.playChime?.();
      await new Promise((r) => setTimeout(r, 120));
      return;
    }
    h.onPhase('speaking');
    await voiceAdapter.speakAsync(text, lang);
  };
  const hear = () => new Promise((resolve) => {
    if (cancelled) return resolve({ error: 'cancelled' });
    pending = resolve;
    h.onPhase('listening');
    stopListen = voiceAdapter.listen({
      lang,
      onInterim: (x) => h.onInterim(x),
      onFinal: (text, alts) => resolve({ text, alts: alts || [] }),
      onError: (error) => resolve({ error }),
    });
  });
  const ask = (text, alts, context) => api.interpret(text, lang, h.getIds(), alts, context);
  const logStep = (step, isDemo = false) => {
    try { api.logEvent?.('core_step', 'voice', { step, channel: 'voice', is_demo: Boolean(isDemo), lang }); } catch { /* ignore */ }
  };

  const catName = (c) => t(`hf.${CAT_KEY[c] || 'spokenPOTHOLE'}`);
  const sevName = (s) => t(`hf.${SEV_KEY[s] || 'severityMEDIUM'}`);

  const readBack = (d) => {
    const where = d.city && d.city !== 'Chennai' ? `${d.locationText}, ${d.city}` : d.locationText;
    let s = t('hf.problemAt', { category: catName(d.category), where, severity: sevName(d.severity) });
    if (d.also && d.also.length) s += ' ' + t('hf.alsoMentioned', { also: d.also.map(catName).join(lang === 'en' ? ' and ' : ', ') }) + ' ' + t('hf.sayConfirmOrChange');
    else s += ' ' + t('hf.sayConfirmOrChange');
    const dup = (d.duplicates || [])[0];
    if (dup) {
      const n = (dup.support_count || 0) + 1;
      s += ' ' + (n === 1 ? t('hf.dupOne') : t('hf.dupMany', { n }));
    }
    return s;
  };

  // Browser GPS fix -> nearest known area (approximate) -> set_location. Resolves
  // { ok, text } ; never throws. 10 s timeout, plain-language failure messages.
  const locate = () => new Promise((resolve) => {
    if (!('geolocation' in navigator)) return resolve({ ok: false, text: t('hf.gpsUnavailable') });
    let done = false;
    const finish = (r) => { if (!done) { done = true; resolve(r); } };
    const timer = setTimeout(() => finish({ ok: false, text: t('hf.gpsTimeout') }), 10000);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        clearTimeout(timer);
        const lat = pos?.coords?.latitude;
        const lng = pos?.coords?.longitude;
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return finish({ ok: false, text: t('hf.gpsUnavailable') });
        try {
          const r = await api.geoNearest(lat, lng);
          const area = r?.nearest?.area;
          if (!area) return finish({ ok: false, text: t('hf.gpsOutOfRange'), lat, lng });
          const m = r.nearest.distanceM;
          const near = m < 50 ? t('hf.gpsHere') : m < 1000 ? t('hf.gpsNearby', { m }) : t('hf.gpsKm', { km: (m / 1000).toFixed(1) });
          finish({ ok: true, text: `${area} — ${near}`, area, lat, lng });
        } catch { finish({ ok: false, text: t('hf.gpsUnavailable'), lat, lng }); }
      },
      (err) => {
        clearTimeout(timer);
        const denied = err && (err.code === 1 || err.PERMISSION_DENIED);
        const timedOut = err && (err.code === 3 || err.POSITION_TIMEOUT);
        finish({ ok: false, text: denied ? t('hf.gpsDenied') : timedOut ? t('hf.gpsTimeout') : t('hf.gpsUnavailable') });
      },
      { enableHighAccuracy: true, timeout: 9500, maximumAge: 60000 }
    );
  });

  const listSummary = (list) => {
    if (!list.length) return t('hf.listNone');
    const parts = list.slice(0, 3).map((c) => {
      const status = c.status === 'RESOLVED' ? t('hf.itemResolved') : t('hf.itemLevel', { n: c.current_level });
      return `${spellId(c.id, lang)}, ${catName(c.category)} ${c.location_text}, ${status}`;
    });
    const n = list.length;
    return `${t('hf.listIntro', { n, plural: n === 1 ? t('hf.complaintOne') : t('hf.complaintMany') })} ${parts.join(lang === 'ta' ? '. ' : '. ')}.`;
  };

  const run = async () => {
    let state = 'new';        // new | need_location | confirm | verify | clarify_category | clarify_location
    let draft = null;
    let clarifyDraft = null;
    let pendingFollowUp = null; // multi-issue: offered draft after a successful register
    let verifyId = null;
    let statusIds = [];
    let statusIdx = 0;
    let silent = 0, failures = 0;
    let exitReason = null;

    await say(t('hf.welcome'));

    // Anything marked resolved that the resident has not confirmed yet.
    try {
      const ids = h.getIds();
      if (ids.length) {
        const { complaints } = await api.getComplaints(ids.slice(0, 20), lang);
        const p = (complaints || []).find((c) => c.status === 'RESOLVED' && c.verified === null);
        if (p) { verifyId = p.id; state = 'verify'; await say(t('hf.verifyAsk', { id: spellId(p.id, lang) })); }
      }
    } catch { /* optional step */ }

    while (!cancelled) {
      const heard = await hear();
      if (cancelled) break;
      if (heard.error) {
        if (heard.error === 'not-allowed' || heard.error === 'service-not-allowed') { await say(t('hf.micNeeded')); break; }
        if (heard.error === 'language-not-supported') { await say(t('hf.recUnsupported')); exitReason = 'unsupported'; break; }
        if (heard.error === 'network') { await say(t('hf.networkLost')); break; }
        silent++;
        if (silent >= 3) { await say(t('hf.silence')); break; }
        await say(state === 'confirm' ? t('hf.promptConfirm') : state === 'verify' ? t('hf.promptVerify') : state === 'need_location' ? t('hf.promptLocation') : t('hf.nothingHeard'));
        continue;
      }
      silent = 0;
      const text = heard.text;
      if ((EXIT[lang] || EXIT.en).test(text.trim())) { await say(t('hf.exit')); break; }
      h.onPhase('thinking');

      let res;
      try {
        const ctx = state === 'clarify_location' && clarifyDraft
          ? {
              state: 'clarify_location',
              options: clarifyDraft.placeCandidates || [],
              category: clarifyDraft.category,
              city: clarifyDraft.city,
              severity: clarifyDraft.severity,
            }
          : state === 'clarify_category' && clarifyDraft
            ? { state: 'clarify_category', category: clarifyDraft.category, locationText: clarifyDraft.locationText, city: clarifyDraft.city, severity: clarifyDraft.severity }
            : { state: state === 'new' ? 'idle' : state };
        res = await ask(text, heard.alts, ctx);
        failures = 0;
        if (res?.detectedLang && res.detectedLang !== lang) h.onScriptDetected?.(res.detectedLang);
      }
      catch {
        failures++;
        if (failures >= 2) { await say(t('hf.serverFail')); break; }
        await say(t('hf.serverRetry'));
        continue;
      }

      // A pending follow-up ("file the garbage problem too?") is answered yes/no first.
      // Ask the server to parse it as a confirm-state command so the language pack decides.
      if (pendingFollowUp && state === 'new') {
        let fuCmd = null;
        try {
          const r2 = await ask(text, heard.alts, { state: 'confirm' });
          fuCmd = r2?.command?.type || null;
        } catch { /* fall through as a new report */ }
        if (fuCmd === 'confirm') {
          const fu = pendingFollowUp; pendingFollowUp = null;
          draft = { intent: 'file', category: fu.category, locationText: fu.locationText, city: fu.city, severity: fu.severity, confidence: 1, needsLocation: false, duplicates: [], also: [], rawText: '' };
          state = 'confirm'; h.onDraft(draft); await say(readBack(draft));
          continue;
        }
        if (fuCmd === 'cancel') { pendingFollowUp = null; await say(t('hf.tellAnother')); continue; }
        // anything else: drop the offer implicitly and treat the phrase as a new report
        pendingFollowUp = null;
      }

      if (state === 'new') {
        if (res.intent === 'command' && res.command?.type === 'list') { logStep('status'); await say(listSummary(res.complaints || [])); continue; }
        if (res.intent === 'command' && res.command?.type === 'next') {
          if (statusIds.length > statusIdx + 1) {
            statusIdx++;
            try {
              const c = await api.getComplaint(statusIds[statusIdx], lang);
              logStep('status');
              const msg = c.status === 'RESOLVED'
                ? t('statusResolvedSpoken', { id: spellId(c.id, lang), category: catName(c.category), area: c.area || c.location_text })
                : t('statusSpoken', { id: spellId(c.id, lang), category: catName(c.category), area: c.area || c.location_text, status: c.status === 'ESCALATED' ? t('statusEscalated') : t('statusOpen'), level: c.current_level });
              await say(msg);
              if (c.status === 'RESOLVED' && c.verified === null) { verifyId = c.id; state = 'verify'; await say(t('hf.promptVerify')); }
            } catch { await say(t('hf.notFoundReply')); }
          } else {
            await say(statusIds.length ? t('hf.tellAnother') : t('hf.listNone'));
          }
          continue;
        }
        if (res.intent === 'file' && res.draft) {
          logStep('file');
          draft = { ...res.draft, rawText: text };
          if (draft.needsLocation) { state = 'need_location'; h.onDraft({ ...draft, locationText: '' }); await say(t('hf.gotCategoryWhere', { category: catName(draft.category) })); }
          else { state = 'confirm'; h.onDraft(draft); await say(readBack(draft)); }
        } else if (res.intent === 'clarify') {
          logStep('file');
          if (res.clarify === 'location') {
            state = 'clarify_location';
            clarifyDraft = { ...(res.draft || {}), placeCandidates: res.options || [], rawText: text };
            h.onDraft?.({ ...clarifyDraft, needsLocation: true });
            await say(res.spokenReply || t('didYouMeanPlace', { a: (res.options || [])[0] || '', b: (res.options || [])[1] || '' }));
          } else {
            // Low-confidence extraction: ask "pothole, garbage or streetlight?" and remember
            // what was heard so a bare category answer completes the draft.
            state = 'clarify_category';
            clarifyDraft = res.draft || null;
            await say(res.spokenReply || t('hf.clarifyCategory'));
          }
        } else if (res.intent === 'status') {
          logStep('status');
          if (Array.isArray(res.deviceIds)) { statusIds = res.deviceIds; statusIdx = 0; }
          if (res.needId) { await say(res.spokenReply || t('hf.whichId')); continue; }
          await say(res.spokenReply || res.displayReply || t('hf.notFoundReply'));
          const c = res.complaint;
          if (c && c.status === 'RESOLVED' && c.verified === null) { verifyId = c.id; state = 'verify'; await say(t('hf.promptVerify')); }
        } else {
          await say(res.spokenReply || t('hf.notUnderstood'));
        }
        continue;
      }

      const cmd = res.command || { type: 'unclear' };

      if (state === 'need_location') {
        if (cmd.type === 'use_my_location') { await say(t('hf.gpsChecking')); const r = await locate(); await say(r.ok ? t('hf.gpsFound', { area: r.text }) : r.text); if (!r.ok) await say(t('hf.askLocation')); continue; }
        if (cmd.type === 'set_location') { draft = { ...draft, locationText: cmd.value, city: cmd.city || draft.city, needsLocation: false }; state = 'confirm'; h.onDraft(draft); await say(readBack(draft)); }
        else if (cmd.type === 'cancel') { state = 'new'; draft = null; h.onDraft(null); await say(t('hf.cancelled')); }
        else if (cmd.type === 'repeat') await say(t('hf.askLocation'));
        else await say(t('hf.badLocation'));
        continue;
      }

      if (state === 'clarify_location') {
        if (res.intent === 'file' && res.draft && res.draft.locationText) {
          draft = { ...res.draft, rawText: clarifyDraft?.rawText || clarifyDraft?.heardAs || text, placeCandidates: [] };
          clarifyDraft = null;
          logStep('correct');
          state = 'confirm'; h.onDraft(draft); await say(readBack(draft));
        } else if (cmd.type === 'cancel') {
          state = 'new'; clarifyDraft = null; draft = null; h.onDraft(null); await say(t('hf.cancelled'));
        } else if (cmd.type === 'repeat' && (clarifyDraft?.placeCandidates || []).length >= 2) {
          await say(t('didYouMeanPlace', { a: clarifyDraft.placeCandidates[0], b: clarifyDraft.placeCandidates[1] }));
        } else if (cmd.type === 'set_location') {
          draft = { ...(clarifyDraft || { intent: 'file', category: 'POTHOLE', city: 'Chennai', severity: 'MEDIUM' }), locationText: cmd.value, city: cmd.city || clarifyDraft?.city || 'Chennai', needsLocation: false, placeCandidates: [] };
          clarifyDraft = null;
          logStep('correct');
          state = 'confirm'; h.onDraft(draft); await say(readBack(draft));
        } else {
          await say(t('hf.badLocation'));
        }
        continue;
      }

      if (state === 'clarify_category') {
        // The server already tried a bare-category parse (context.state tells it); a draft
        // here means the category is resolved; otherwise re-ask once and fall back to taps.
        if (res.intent === 'file' && res.draft && res.draft.category) {
          draft = { ...res.draft, rawText: clarifyDraft?.rawText || clarifyDraft?.heardAs || text };
          clarifyDraft = null;
          if (draft.needsLocation) { state = 'need_location'; h.onDraft({ ...draft, locationText: '' }); await say(t('hf.gotCategoryWhere', { category: catName(draft.category) })); }
          else { state = 'confirm'; h.onDraft(draft); await say(readBack(draft)); }
        } else {
          state = 'new'; clarifyDraft = null;
          await say(t('hf.clarifyFail'));
        }
        continue;
      }

      if (state === 'verify') {
        if (cmd.type === 'fixed') {
          try {
            await api.verifyComplaint(verifyId, cmd.value);
            logStep('fixed-check');
            await say(cmd.value ? t('hf.fixedThanks') : t('hf.reopened'));
          } catch { await say(t('hf.verifySaveFail')); }
          state = 'new'; verifyId = null; await say(t('hf.tellAnother'));
        } else if (cmd.type === 'repeat') await say(t('hf.promptVerify'));
        else await say(t('hf.verifyYesNo'));
        continue;
      }

      // state === 'confirm'
      if (cmd.type === 'confirm') {
        if (!draft.locationText) { state = 'need_location'; await say(t('hf.needLocation')); continue; }
        try {
          h.onPhase('thinking');
          const c = await h.register(draft);
          logStep('confirm', c?.is_demo === 1);
          h.onDraft(null);
          await say(t('hf.registered', { id: spellId(c.id, lang) }));
          state = 'new';
          // Multi-issue: offer to file the other mentioned problem at the same place.
          if ((draft.also || []).length) {
            await say(t('hf.followUpAsk', { category: catName(draft.also[0]) }));
            pendingFollowUp = { category: draft.also[0], locationText: draft.locationText, city: draft.city || 'Chennai', severity: draft.severity };
          }
          draft = null;
        } catch { await say(t('hf.registerFail')); }
      } else if (cmd.type === 'support') {
        const dup = (draft.duplicates || [])[0];
        if (!dup) { await say(t('hf.nothingToSupport')); continue; }
        try {
          await api.supportComplaint(dup.id, api.clientId());
          await say(t('hf.supported', { id: spellId(dup.id, lang) }));
          state = 'new'; draft = null; h.onDraft(null);
        } catch { await say(t('hf.supportFail')); }
      } else if (cmd.type === 'use_my_location') {
        await say(t('hf.gpsChecking'));
        const r = await locate();
        if (!r.ok) { await say(r.text); await say(t('hf.confirmHint')); continue; }
        draft = { ...draft, locationText: r.area, city: 'Chennai', duplicates: [] };
        logStep('correct');
        h.onDraft(draft);
        await say(`${t('hf.gpsFound', { area: r.text })} ${readBack(draft)}`);
      } else if (cmd.type === 'cancel') { state = 'new'; draft = null; h.onDraft(null); await say(t('hf.cancelled')); }
      else if (cmd.type === 'repeat') await say(readBack(draft));
      else if (cmd.type === 'set_location') { draft = { ...draft, locationText: cmd.value, city: cmd.city || draft.city, duplicates: [] }; logStep('correct'); h.onDraft(draft); await say(`${t('hf.locChanged')} ${readBack(draft)}`); }
      else if (cmd.type === 'set_category') { draft = { ...draft, category: cmd.value, duplicates: [] }; logStep('correct'); h.onDraft(draft); await say(`${t('hf.catChanged')} ${readBack(draft)}`); }
      else if (cmd.type === 'set_severity') { draft = { ...draft, severity: cmd.value }; logStep('correct'); h.onDraft(draft); await say(`${t('hf.sevChanged')} ${readBack(draft)}`); }
      else await say(t('hf.confirmHint'));
    }
    return cancelled ? 'stopped' : (exitReason || 'ended');
  };

  run().then((r) => { if (!cancelled) h.onExit(r); }).catch(() => { if (!cancelled) h.onExit('error'); });

  return {
    stop() {
      cancelled = true;
      try { if (stopListen) stopListen(); } catch { /* ignore */ }
      voiceAdapter.stop();
      if (pending) pending({ error: 'cancelled' });
    },
  };
}
