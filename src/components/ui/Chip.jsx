// Reusable Chip primitive for quick-example prompts and compact interactive tags.
export default function Chip({
  active = false,
  className = '',
  type = 'button',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={[
        'chip inline-flex items-center justify-center gap-1.5',
        active ? '!border-accent !bg-accent-wash !text-accent-dark font-semibold' : '',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </button>
  );
}
