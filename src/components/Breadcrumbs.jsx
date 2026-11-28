import { Link } from 'react-router-dom'

// items: [{ label, to? }] — last item is the current page.
export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <ol>
        {items.map((item, i) => (
          <li key={item.label}>
            {item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
            {i < items.length - 1 && <span className="breadcrumbs__sep" aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
