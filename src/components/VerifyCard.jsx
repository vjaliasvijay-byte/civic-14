// "Was it fixed?" — shown when an officer marks a complaint resolved. Answer by tap or by voice.
import { useState } from 'react';
import { CheckCircle2, XCircle, Mic } from 'lucide-react';
import voiceAdapter from '@/voice/voiceAdapter';
import api from '@/api/client';
import { makeT } from '@/i18n';

export default function VerifyCard({ complaint, lang = 'en', onUpdated, onToast }) {
  const t = makeT(lang);
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  if (!complaint || complaint.status !== 'RESOLVED' || complaint.verified !== null) return null;

  const send = async (fixed, channel = 'tap') => {
    setBusy(true);
    try {
      const updated = await api.verifyComplaint(complaint.id, fixed);
      api.logEvent('core_step', channel === 'voice' ? 'voice' : 'tap', {
        step: 'fixed-check', channel, is_demo: complaint.is_demo === 1, lang,
      });
      voiceAdapter.speak(fixed ? t('hf.fixedThanks') : t('hf.reopened'), lang);
      onUpdated(updated);
    } catch { onToast(t('hf.verifySaveFail')); }
    finally { setBusy(false); }
  };

  const byVoice = async () => {
    await voiceAdapter.speakAsync(t('hf.promptVerify'), lang);
    setListening(true);
    voiceAdapter.listen({
      lang,
      onFinal: async (text, alts) => {
        setListening(false);
        try {
          const r = await api.interpret(text, lang, [], alts, { state: 'verify' });
          if (r.command?.type === 'fixed') send(r.command.value, 'voice');
          else onToast(t('hf.verifyYesNo'));
        } catch { onToast(t('networkError')); }
      },
      onError: () => { setListening(false); onToast(t('noSpeech')); },
    });
  };

  return (
    <div className="card p-6 border-2 border-accent/40 bg-accent-wash/60 animate-fade-up" role="region" aria-label="Was it fixed?">
      <h3 className="text-lg font-extrabold mb-1">Was it fixed?</h3>
      <p className="text-sm text-ink/70 mb-4">
        The officer marked this resolved{complaint.resolution_note ? <>: <span className="italic">“{complaint.resolution_note}”</span></> : '.'} Only you can confirm. If it is not fixed, we reopen it and restart the deadline.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <button type="button" disabled={busy} onClick={() => send(true)} className="btn-primary flex-1 inline-flex items-center justify-center gap-2"><CheckCircle2 size={18} /> Yes, it is fixed</button>
        <button type="button" disabled={busy} onClick={() => send(false)} className="btn-secondary flex-1 inline-flex items-center justify-center gap-2"><XCircle size={18} /> No, still a problem</button>
        <button type="button" disabled={busy || listening} onClick={byVoice} className="btn-secondary inline-flex items-center justify-center gap-2" aria-label="Answer by voice"><Mic size={18} /> {listening ? 'Listening…' : 'Answer by voice'}</button>
      </div>
    </div>
  );
}
