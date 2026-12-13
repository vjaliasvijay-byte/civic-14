// /privacy: what the app stores, in plain language, plus "delete my data".
import { useEffect, useState } from 'react';
import { ArrowLeft, ShieldCheck, Trash2 } from 'lucide-react';
import api from '@/api/client';

export default function Privacy() {
  const [checking, setChecking] = useState(true);
  const [found, setFound] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const peek = () => {
    setChecking(true);
    setErr('');
    api.peekMyData()
      .then((r) => setFound(r))
      .catch(() => { setFound(null); setErr('Could not reach the server. Try again when you are online.'); })
      .finally(() => setChecking(false));
  };
  useEffect(peek, []);

  const del = () => {
    setBusy(true); setErr('');
    api.deleteMyData()
      .then((r) => { setDone(r.deleted); setConfirming(false); setFound(null); })
      .catch(() => setErr('Could not delete right now. Please try again later.'))
      .finally(() => setBusy(false));
  };

  return (
    <div className="min-h-screen bg-cream">
      <div className="max-w-2xl mx-auto p-4 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold flex items-center gap-2"><ShieldCheck className="text-accent" /> Privacy</h1>
          <a href="/" className="btn-secondary text-sm !min-h-[40px] inline-flex items-center gap-1"><ArrowLeft size={14} /> Back to the app</a>
        </div>

        <section className="card p-5 sm:p-6 space-y-3 text-[15px] text-ink/80">
          <p className="font-bold text-ink">What we store</p>
          <p>Your complaint text, the place you name, and an anonymous device id created by this browser. That is all.</p>
          <p className="font-bold text-ink">What we never ask for</p>
          <p>Your name, phone number, email, or any account. The app works without signing in.</p>
          <p className="font-bold text-ink">Voice</p>
          <p>
            If you use microphone input, your browser's speech service processes the audio.
            Depending on your browser, that service may send the audio to its vendor (for example
            Google or Apple) to turn it into text. We receive only the transcribed text — never the audio —
            but the vendor's handling of the audio itself is outside our control. Typed input never touches a speech service.
          </p>
          <p className="font-bold text-ink">Where it lives</p>
          <p>On the CivicLadder server, in a database. Officers (simulated in this demo) can read complaint text to act on it. Nothing is sold or used for advertising.</p>
          <p className="font-bold text-ink">Deleting your data</p>
          <p>Below, you can remove the text of every complaint filed from this device and the device id itself. The complaint's category, area and dates stay so public accountability numbers remain honest.</p>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="text-lg font-extrabold mb-2 flex items-center gap-2"><Trash2 size={18} className="text-danger" /> Delete my data</h2>
          {checking && <p className="text-sm text-ink/60">Checking…</p>}
          {!checking && done && (
            <div className="rounded-2xl bg-success-wash border border-success/30 text-success-dark px-4 py-3 text-sm font-semibold" role="status">
              Done. {done.complaints} complaint{done.complaints === 1 ? '' : 's'} anonymised and {done.usageEvents} usage event{done.usageEvents === 1 ? '' : 's'} removed. The text is gone; the category and area remain for the public numbers.
            </div>
          )}
          {!checking && !done && found && found.complaints > 0 && !confirming && (
            <div className="space-y-3">
              <p className="text-sm text-ink/75">This device has <b>{found.complaints}</b> complaint{found.complaints === 1 ? '' : 's'} with text that can be removed.</p>
              <button type="button" className="btn-primary" onClick={() => setConfirming(true)}>Delete my complaint text and device id</button>
            </div>
          )}
          {!checking && !done && found && found.complaints === 0 && !confirming && (
            <p className="text-sm text-ink/70">No removable complaint text was found for this device. Nothing to delete.</p>
          )}
          {confirming && (
            <div className="space-y-3 rounded-2xl bg-warn-wash border border-warn/40 p-4" role="alertdialog" aria-label="Confirm deletion">
              <p className="text-sm font-semibold text-warn">This cannot be undone.</p>
              <p className="text-sm text-ink/75">Your complaint text and this device's id will be removed from the database. Complaint categories, areas and dates stay for the public accountability numbers. Saved copies on this phone (the offline queue and "my complaints" list) will still show the old text until you clear the browser storage.</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button type="button" disabled={busy} className="btn-primary" onClick={del}>{busy ? 'Deleting…' : 'Yes, delete it'}</button>
                <button type="button" disabled={busy} className="btn-secondary" onClick={() => setConfirming(false)}>Cancel</button>
              </div>
            </div>
          )}
          {err && <p className="text-danger text-sm font-semibold" role="alert">{err}</p>}
        </section>
      </div>
    </div>
  );
}
