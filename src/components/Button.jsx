import { Link } from 'react-router-dom'

// Renders a router <Link> when `to` is passed, otherwise a <button>.
export default function Button({ to, variant = 'primary', icon, iconRight, children, className = '', ...rest }) {
  const cls = `btn btn--${variant} ${className}`
  const content = (
    <>
      {icon}
      <span>{children}</span>
      {iconRight}
    </>
  )
  if (to) return <Link to={to} className={cls} {...rest}>{content}</Link>
  return <button type="button" className={cls} {...rest}>{content}</button>
}
