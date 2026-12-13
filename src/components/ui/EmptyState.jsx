// Reusable EmptyState primitive with optional icon and action.
export default function EmptyState({ icon = null, title, description = '', action = null, className = '' }) {
  return (
    <div className={['text-center py-8 px-4 space-y-2', className].join(' ')}>
      {icon && (
        <div className="mx-auto w-11 h-11 rounded-2xl bg-accent-wash text-accent-dark flex items-center justify-center mb-2">
          {icon}
        </div>
      )}
      {title && <p className="text-sm font-bold text-ink">{title}</p>}
      {description && <p className="text-xs sm:text-sm text-ink/65 max-w-sm mx-auto leading-relaxed">{description}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
