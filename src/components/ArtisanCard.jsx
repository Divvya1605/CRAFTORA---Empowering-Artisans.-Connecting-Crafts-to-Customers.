import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import SafeImage from './SafeImage'

export function ArtisanAvatar({ artisan, className = '' }) {
  if (artisan.portrait) return <SafeImage src={artisan.portrait} alt={`Portrait of ${artisan.name}`} className={className} />
  const initials = artisan.name.split(' ').map((w) => w[0]).join('')
  return <div className={`avatar-fallback ${className}`} role="img" aria-label={`${artisan.name}`}>{initials}</div>
}

export default function ArtisanCard({ artisan, storyLabel }) {
  return (
    <article className="artisan-card">
      <div className="artisan-card__media">
        <ArtisanAvatar artisan={artisan} />
      </div>
      <div className="artisan-card__body">
        <p className="artisan-card__meta">{artisan.city} · {artisan.years} Years Experience</p>
        <h3 className="artisan-card__name">{artisan.name}</h3>
        <p className="artisan-card__bio">{artisan.tagline}</p>
        <Link to={`/artisan/${artisan.id}`} className="text-link">
          {storyLabel ?? `Read ${artisan.name.split(' ')[0]}’s Story`} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
