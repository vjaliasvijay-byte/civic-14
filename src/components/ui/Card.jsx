// Reusable Card primitive: 22px radius, subtle 1px border, layered soft shadow, optional glass surface.
export default function Card({ glass = false, className = '', children, ...props }) {
  return (
    <div
      className={[
        glass ? 'glass-card' : 'card',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}
