// StepIndicator: compact 3-step pills with active brand gradient and completed check icon.
import { Check } from 'lucide-react';
import { makeT } from '@/i18n';

export default function StepIndicator({ step, lang }) {
  const t = makeT(lang);
  const steps = [
    { n: 1, key: 'speak' },
    { n: 2, key: 'confirm' },
    { n: 3, key: 'track' },
  ];
  return (
    <div className="flex items-center justify-center gap-1.5 sm:gap-3" role="list" aria-label="Progress">
      {steps.map(({ n, key }, i) => {
        const active = step === n;
        const done = step > n;
        return (
          <div key={key} className="flex items-center gap-1.5 sm:gap-3">
            {i > 0 && <div className={`w-5 sm:w-10 h-px transition-colors duration-200 ${done ? 'bg-accent' : 'bg-ink/15'}`} />}
            <div
              role="listitem"
              aria-current={active ? 'step' : undefined}
              className={[
                'flex items-center gap-1.5 rounded-full pl-1.5 pr-3 py-1 text-xs sm:text-sm font-semibold transition-all duration-200',
                active
                  ? 'bg-brand-gradient text-white shadow-soft'
                  : done
                    ? 'bg-accent-wash text-accent-dark border border-accent/25'
                    : 'text-ink/55 bg-surface/75 border border-ink/10',
              ].join(' ')}
            >
              <span
                className={[
                  'w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold',
                  active ? 'bg-white/25 text-white' : done ? 'bg-accent text-white' : 'bg-ink/10 text-ink/60',
                ].join(' ')}
              >
                {done ? <Check size={12} strokeWidth={3} /> : n}
              </span>
              <span className="whitespace-nowrap">{t(`steps.${key}`)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
