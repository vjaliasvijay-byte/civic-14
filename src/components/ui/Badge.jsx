// Reusable Badge primitive for semantic statuses (neutral, accent, success, warn, danger).
const TONES = {
  neutral: 'bg-ink/5 text-ink/75 border-ink/10',
  accent: 'bg-accent-wash text-accent-dark border-accent/25',
  success: 'bg-success-wash text-success border-success/25',
  warn: 'bg-warn-wash text-warn border-warn/25',
  danger: 'bg-danger-wash text-danger border-danger/25',
};

export default function Badge({ tone = 'neutral', className = '', children, ...props }) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
        TONES[tone] || TONES.neutral,
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </span>
  );
}
