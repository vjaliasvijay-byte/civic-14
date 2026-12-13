// MicOrb: 160px gradient orb with distinct animations for idle, listening, processing, and speaking states.
// All animations are transform/opacity only (compositor-friendly), and paused while the
// tab is hidden (prefers-reduced-motion is handled globally in index.css).
import { useEffect, useState } from 'react';
import { Mic, Square, Volume2 } from 'lucide-react';
import { makeT } from '@/i18n';

export default function MicOrb({ listening, busy = false, hfPhase = null, onClick, lang, disabled }) {
  const t = makeT(lang);
  const [hidden, setHidden] = useState(() => typeof document !== 'undefined' && document.hidden);
  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  // animation-play-state: paused keeps the current frame while the tab is hidden.
  const pauseStyle = hidden ? { animationPlayState: 'paused' } : undefined;

  const isSpeaking = hfPhase === 'speaking' || hfPhase === 'prompt';
  const isListening = listening || hfPhase === 'listening';
  const isProcessing = !isListening && !isSpeaking && (busy || hfPhase === 'thinking');

  const label = isListening
    ? t('listening')
    : isProcessing
      ? (hfPhase === 'thinking' ? t('handsFreeThinking') : t('loading'))
      : isSpeaking
        ? (hfPhase === 'prompt' ? t('handsFreePrompt') : t('handsFreeSpeaking'))
        : t('tapAndSpeak');

  return (
    <div className="flex flex-col items-center gap-3.5">
      <div className="relative flex items-center justify-center w-[196px] h-[196px]">
        {/* Idle: slow ambient breathing glow */}
        {!isListening && !isProcessing && !isSpeaking && !disabled && (
          <span
            aria-hidden="true"
            className="absolute w-[176px] h-[176px] rounded-full bg-accent/20 animate-orb-breathe pointer-events-none"
            style={pauseStyle}
          />
        )}

        {/* Listening: animated concentric rings */}
        {isListening && (
          <>
            <span aria-hidden="true" className="absolute w-[160px] h-[160px] rounded-full bg-accent/35 animate-pulse-ring pointer-events-none" style={pauseStyle} />
            <span
              aria-hidden="true"
              className="absolute w-[160px] h-[160px] rounded-full bg-accent/20 animate-pulse-ring pointer-events-none"
              style={{ animationDelay: '0.55s', ...(pauseStyle || {}) }}
            />
          </>
        )}

        {/* Speaking: emerald ring ripple */}
        {isSpeaking && (
          <>
            <span aria-hidden="true" className="absolute w-[160px] h-[160px] rounded-full border-2 border-accent-light/60 animate-speak-ripple pointer-events-none" style={pauseStyle} />
            <span
              aria-hidden="true"
              className="absolute w-[160px] h-[160px] rounded-full border-2 border-accent/45 animate-speak-ripple pointer-events-none"
              style={{ animationDelay: '0.45s', ...(pauseStyle || {}) }}
            />
          </>
        )}

        {/* Processing: rotating SVG arc */}
        {isProcessing && (
          <svg
            aria-hidden="true"
            viewBox="0 0 184 184"
            className="absolute w-[184px] h-[184px] animate-spin-arc pointer-events-none"
            style={pauseStyle}
          >
            <circle
              cx="92"
              cy="92"
              r="86"
              fill="none"
              stroke="rgb(var(--cl-accent-rgb))"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="135 410"
              opacity="0.9"
            />
          </svg>
        )}

        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          aria-label={isListening ? t('tapToStop') : t('tapAndSpeak')}
          style={{ boxShadow: 'var(--cl-shadow-glow)' }}
          className={[
            'relative w-[160px] h-[160px] rounded-full flex flex-col items-center justify-center gap-2',
            'text-white transition-all duration-200 ease-out active:scale-[0.96] disabled:opacity-45 disabled:cursor-not-allowed',
            isListening ? 'bg-danger' : 'bg-brand-gradient hover:brightness-105',
          ].join(' ')}
        >
          {isListening ? (
            <Square size={32} fill="currentColor" />
          ) : isSpeaking ? (
            <Volume2 size={44} />
          ) : (
            <Mic size={46} strokeWidth={2.1} />
          )}

          {/* Listening: live CSS/SVG waveform bars inside orb */}
          {isListening && (
            <svg viewBox="0 0 56 20" className="w-14 h-5" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((i) => (
                <rect
                  key={i}
                  x={4 + i * 11}
                  y={2}
                  width="5"
                  height="16"
                  rx="2.5"
                  fill="currentColor"
                  className="origin-center animate-wave"
                  style={{ animationDelay: `${i * 0.12}s`, ...(pauseStyle || {}) }}
                />
              ))}
            </svg>
          )}
        </button>
      </div>

      <div className="text-center min-h-[32px] px-2 max-w-[300px]" aria-live="polite" role="status">
        <span className={`text-base sm:text-lg font-bold tracking-tight break-words leading-relaxed inline-block ${isListening || isSpeaking ? 'text-accent-dark' : 'text-ink'}`}>
          {label}
        </span>
      </div>
    </div>
  );
}
