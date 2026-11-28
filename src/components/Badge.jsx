export default function Badge({ children, tone = 'ivory', className = '' }) {
  return <span className={`badge badge--${tone} ${className}`}>{children}</span>
}
