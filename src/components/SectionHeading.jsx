import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function SectionHeading({ title, subtitle, linkTo, linkLabel, as: Tag = 'h2' }) {
  return (
    <div className="section-heading">
      <div>
        <Tag className="section-heading__title">{title}</Tag>
        {subtitle && <p className="section-heading__sub">{subtitle}</p>}
      </div>
      {linkTo && (
        <Link to={linkTo} className="text-link">
          {linkLabel} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}
