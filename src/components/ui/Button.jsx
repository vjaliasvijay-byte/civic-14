// Reusable Button primitive: primary (teal-emerald gradient), secondary, ghost; 48px min touch target.
export default function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}) {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
  };
  const sizes = {
    sm: '!min-h-[44px] px-4 text-sm',
    md: 'min-h-[48px] text-[15px]',
    lg: 'min-h-[52px] px-7 text-base',
  };
  return (
    <button
      type={type}
      className={[
        'inline-flex items-center justify-center gap-2',
        variants[variant] || variants.primary,
        sizes[size] || sizes.md,
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </button>
  );
}
