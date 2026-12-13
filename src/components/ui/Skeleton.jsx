// Reusable Skeleton placeholder respecting prefers-reduced-motion.
export default function Skeleton({ className = 'h-4 w-full', rounded = 'rounded-xl' }) {
  return (
    <div
      aria-hidden="true"
      className={[
        'bg-ink/10 animate-pulse',
        rounded,
        className,
      ].join(' ')}
    />
  );
}
