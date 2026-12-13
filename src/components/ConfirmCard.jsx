// ConfirmCard: review and correct the extracted draft before registering.
import { useState } from 'react';
import { MapPin, Home, Flag, Quote, AlertCircle, Users, LocateFixed, Loader2 } from 'lucide-react';
import { makeT } from '@/i18n';
import api from '@/api/client';

const CATEGORIES = ['POTHOLE', 'GARBAGE', 'STREETLIGHT'];
const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH'];

const CATEGORY_ICONS = {
  POTHOLE: '🛣️',
  GARBAGE: '🗑️',
  STREETLIGHT: '💡',
};

export default function ConfirmCard({ draft, onConfirm, onSpeakAgain, onSupport, onFiled, busy, lang, suggestedLang, onSwitchLang }) {
  const t = makeT(lang);
  const [category, setCategory] = useState(draft.category || '');
  const [location, setLocation] = useState(draft.locationText || '');
  const [severity, setSeverity] = useState(draft.severity || 'MEDIUM');
  const [showCatError, setShowCatError] = useState(false);
  const [gpsState, setGpsState] = useState('idle'); // idle | locating | ok | error
  const [gpsMsg, setGpsMsg] = useState('');
  const [gpsFix, setGpsFix] = useState(null); // { lat, lng } sent with the filing
  // Detect user corrections (draft_corrected telemetry): initial values vs submitted values.
  const initial = { category: draft.category || '', location: draft.locationText || '', severity: draft.severity || 'MEDIUM' };

  // Browser GPS: fills the location box with the nearest known (approximate) area
  // and keeps the raw fix so it is sent with the filing for duplicate detection.
  const useMyLocation = () => {
    if (!('geolocation' in navigator)) { setGpsState('error'); setGpsMsg(t('gpsUnavailable')); return; }
    setGpsState('locating'); setGpsMsg('');
    let done = false;
    const finish = (state, msg, fix = null) => { if (!done) { done = true; setGpsState(state); setGpsMsg(msg); setGpsFix(fix); } };
    const timer = setTimeout(() => finish('error', t('gpsTimeout')), 10000);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        clearTimeout(timer);
        const lat = pos?.coords?.latitude;
        const lng = pos?.coords?.longitude;
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return finish('error', t('gpsUnavailable'));
        try {
          const r = await api.geoNearest(lat, lng);
          if (r?.nearest?.area) {
            setLocation((prev) => prev.trim() || r.nearest.area);
            finish('ok', t('gpsFound', { area: r.nearest.area }), { lat, lng });
          } else {
            finish('ok', t('gpsOutOfRange'), { lat, lng });
          }
        } catch { finish('error', t('gpsUnavailable')); }
      },
      (err) => {
        clearTimeout(timer);
        const denied = err && (err.code === 1 || err.PERMISSION_DENIED);
        const timedOut = err && (err.code === 3 || err.POSITION_TIMEOUT);
        finish('error', denied ? t('gpsDenied') : timedOut ? t('gpsTimeout') : t('gpsUnavailable'));
      },
      { enableHighAccuracy: true, timeout: 9500, maximumAge: 60000 }
    );
  };

  const submit = () => {
    if (!category) {
      setShowCatError(true);
      return;
    }
    if (!location.trim()) return;
    onConfirm({ category, location_text: location.trim(), city: draft.city || 'Chennai', severity, original_text: draft.rawText, ...(gpsFix ? { lat: gpsFix.lat, lng: gpsFix.lng } : {}) });
    if (onFiled) {
      const corrected = [];
      if (category !== initial.category) corrected.push('category');
      if (location.trim() !== initial.location) corrected.push('location');
      if (severity !== initial.severity) corrected.push('severity');
      if (corrected.length) onFiled(corrected);
    }
  };

  return (
    <div className="card p-6 sm:p-8 animate-fade-up" aria-label={t('confirmTitle')}>
      <h2 className="text-xl sm:text-2xl font-bold mb-6">{t('confirmTitle')}</h2>

      {suggestedLang && suggestedLang !== lang && onSwitchLang && (
        <div className="mb-5 flex items-center justify-between gap-2 rounded-2xl bg-accent-wash border border-accent/30 px-4 py-2.5 text-sm">
          <button
            type="button"
            onClick={() => onSwitchLang(suggestedLang)}
            className="font-semibold text-accent-dark underline underline-offset-4 hover:text-accent text-left"
          >
            {t('switchToLang', { language: t(`lang${suggestedLang.charAt(0).toUpperCase()}${suggestedLang.slice(1)}`) })}
          </button>
        </div>
      )}

      {showCatError && (
        <div className="flex items-center gap-2 bg-danger-wash text-danger rounded-xl px-4 py-3 mb-5 text-sm font-semibold" role="alert">
          <AlertCircle size={18} /> {t('categoryMissing')}
        </div>
      )}

      {(draft.duplicates || []).length > 0 && (
        <div className="rounded-2xl bg-accent-wash border border-accent/30 p-4 mb-5" role="status">
          <div className="flex items-center gap-2 font-bold text-accent-dark mb-1"><Users size={16} /> Already reported nearby</div>
          <p className="text-sm text-ink/70 mb-3">Adding your voice raises its priority without making a new complaint.</p>
          <ul className="space-y-2">
            {(draft.duplicates || []).map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 text-sm">
                <span><span className="font-bold">{d.id}</span> · {d.location_text}{d.distance_m != null ? ` · about ${d.distance_m} m away` : ''} · {d.support_count + 1} {d.support_count === 0 ? 'person' : 'people'}{d.is_demo === 1 ? ' (sample)' : ''}</span>
                <button type="button" className="btn-secondary !min-h-[44px] text-sm shrink-0" disabled={busy} onClick={() => onSupport && onSupport(d.id)}>Add my voice</button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {(draft.placeCandidates || []).length >= 2 && (
        <div className="rounded-2xl bg-warn-wash border border-warn/30 p-4 mb-5" role="status">
          <div className="flex items-center gap-2 font-bold text-warn mb-2">
            <MapPin size={16} />
            {t('didYouMeanPlace', { a: draft.placeCandidates[0], b: draft.placeCandidates[1] })}
          </div>
          <div className="flex flex-wrap gap-2">
            {draft.placeCandidates.slice(0, 2).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setLocation(opt)}
                className={`btn-secondary !min-h-[44px] text-sm break-words ${location.trim().toLowerCase() === opt.toLowerCase() ? '!border-accent !bg-accent-wash !text-accent-dark font-bold' : ''}`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
      {draft.needsLocation && !location.trim() && !(draft.placeCandidates || []).length && (
        <div className="flex items-center gap-2 bg-warn-wash text-warn rounded-xl px-4 py-3 mb-5 text-sm font-semibold" role="status"><MapPin size={16} /> I did not catch where this is. Type the street or area below.</div>
      )}
      {(draft.also || []).length > 0 && (
        <div className="rounded-xl bg-cream px-4 py-3 mb-5 text-sm text-ink/70" role="status">
          You also mentioned {draft.also.map((c) => t(`category${c}`)).join(' and ')}.
          File this one first, then report that next.
        </div>
      )}

      <div className="grid gap-5">
        <div>
          <label className="block text-sm font-semibold text-ink/70 mb-2" htmlFor="confirm-category">{t('confirmCategory')}</label>
          <div className="flex flex-wrap gap-2" id="confirm-category" role="radiogroup" aria-label={t('confirmCategory')}>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={category === c}
                onClick={() => { setCategory(c); setShowCatError(false); }}
                className={[
                  'flex-1 min-w-[92px] flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 py-3 px-2 transition-all duration-150 min-h-[72px] text-center',
                  category === c ? 'border-accent bg-accent-wash text-accent-dark font-bold' : 'border-ink/10 bg-white text-ink/70 hover:border-ink/30',
                ].join(' ')}
              >
                <span aria-hidden="true" className="text-xl">{CATEGORY_ICONS[c]}</span>
                <span className="text-xs sm:text-sm break-words leading-snug">{t(`category${c}`)}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="confirm-location" className="flex items-center gap-1.5 text-sm font-semibold text-ink/70 mb-2">
            <MapPin size={15} /> {t('confirmLocation')}
          </label>
          <input
            id="confirm-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t('locationPlaceholder')}
            maxLength={200}
            className="w-full rounded-2xl border border-ink/15 bg-white px-4 py-3 text-base min-h-[48px] focus:border-accent"
          />
          <button
            type="button"
            onClick={useMyLocation}
            disabled={gpsState === 'locating' || busy}
            className="mt-2 btn-secondary !min-h-[44px] text-sm inline-flex items-center gap-1.5"
          >
            {gpsState === 'locating' ? <Loader2 size={15} className="animate-spin" /> : <LocateFixed size={15} />}
            {gpsState === 'locating' ? t('gpsLocating') : t('gpsUseMyLocation')}
          </button>
          {gpsMsg && (
            <p className={`mt-2 text-sm font-semibold ${gpsState === 'error' ? 'text-danger' : 'text-success'}`} role="status">{gpsMsg}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="confirm-city" className="flex items-center gap-1.5 text-sm font-semibold text-ink/70 mb-2">
              <Home size={15} /> {t('confirmCity')}
            </label>
            <input
              id="confirm-city"
              type="text"
              value={draft.city || 'Chennai'}
              readOnly
              className="w-full rounded-2xl border border-ink/15 bg-ink/5 px-4 py-3 text-base min-h-[48px] text-ink/70"
            />
          </div>
          <div>
            <span className="flex items-center gap-1.5 text-sm font-semibold text-ink/70 mb-2">
              <Flag size={15} /> {t('confirmSeverity')}
            </span>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={t('confirmSeverity')}>
              {SEVERITIES.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={severity === s}
                  onClick={() => setSeverity(s)}
                  className={[
                    'pill flex-1',
                    severity === s
                      ? s === 'HIGH' ? 'bg-danger-wash border-danger text-danger' : s === 'MEDIUM' ? 'bg-warn-wash border-warn text-warn' : 'bg-success-wash border-success text-success'
                      : 'border-ink/15 bg-white text-ink/60 hover:border-ink/30',
                  ].join(' ')}
                >
                  {t(`severity${s.charAt(0)}${s.slice(1).toLowerCase()}`)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {draft.rawText && (
          <div className="rounded-2xl bg-cream p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink/50 uppercase tracking-wide mb-1">
              <Quote size={12} /> {t('yourWords')}
            </div>
            <p className="text-[15px] italic text-ink/80">“{draft.rawText}”</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button type="button" onClick={submit} disabled={busy} className="btn-primary flex-1">
            {busy ? t('registering') : t('confirmRegister')}
          </button>
          <button type="button" onClick={onSpeakAgain} disabled={busy} className="btn-secondary flex-1">
            {t('speakAgain')}
          </button>
        </div>
      </div>
    </div>
  );
}
