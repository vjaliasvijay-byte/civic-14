// SuccessCard: huge complaint ID, friendly deadline, copy button, ladder.
import { useState } from 'react';
import { Copy, Check, PartyPopper, Timer, Volume2 } from 'lucide-react';
import OfficerLadder from './OfficerLadder';
import voiceAdapter from '@/voice/voiceAdapter';
import { friendlyDate, makeT, spellId } from '@/i18n';

export default function SuccessCard({ complaint, lang, onToast = () => {} }) {
  const t = makeT(lang);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(complaint.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable (e.g. http) — ignore
    }
  };

  const readAloud = () => {
    const msg = t('registeredSpoken', {
      id: spellId(complaint.id, lang),
      date: friendlyDate(complaint.level_deadline, lang),
    });
    const ok = voiceAdapter.speak(msg, lang);
    if (!ok) onToast(t('onScreenPromptBanner', { language: t(`langName_${lang}`) }));
  };

  return (
    <div className="animate-fade-up space-y-5">
      <div className="card p-6 sm:p-8 text-center" aria-live="polite">
        <div className="inline-flex items-center gap-2 bg-success-wash text-success rounded-full px-4 py-1.5 text-sm font-bold mb-4">
          <PartyPopper size={16} /> {t('registered')}
        </div>
        <div className="text-xs font-semibold uppercase tracking-widest text-ink/50">{t('complaintId')}</div>
        <div className="text-4xl sm:text-5xl font-extrabold text-accent-dark tracking-wide my-3">{complaint.id}</div>
        <div className="text-ink/70 text-[15px]">
          {t('expectedBy')} <span className="font-bold text-ink">{friendlyDate(complaint.level_deadline, lang)}</span>
        </div>
        {complaint.deadline_reason && (
          <div className="inline-flex items-center gap-1.5 mt-3 bg-warn-wash text-warn rounded-full px-3 py-1 text-xs font-bold" title="Deadline shortened for a high-priority location or strong resident support">
            <Timer size={13} /> Shortened: {complaint.deadline_reason}
          </div>
        )}
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={copy} className="btn-secondary inline-flex items-center gap-2 text-sm min-h-[44px]">
            {copied ? <Check size={17} /> : <Copy size={17} />}
            {copied ? t('copied') : t('copyId')}
          </button>
          <button type="button" onClick={readAloud} className="btn-secondary inline-flex items-center gap-2 text-sm min-h-[44px]">
            <Volume2 size={17} /> {t('readAloud')}
          </button>
        </div>
      </div>

      <OfficerLadder complaint={complaint} lang={lang} />
    </div>
  );
}
