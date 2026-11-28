import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import SafeImage from './SafeImage'
import Badge from './Badge'
import { formatINR } from '../lib/format'
import { getArtisan } from '../data/mockArtisans'

export default function ProductCard({ product, meta }) {
  const [saved, setSaved] = useState(false)
  const artisan = getArtisan(product.artisanId)
  const href = `/product/${product.id}`
  const title = product.shortName || product.name
  const badgeLabel = product.badges?.[0] || product.category || 'Handmade'
  const artisanDisplay = artisan?.name || product.artisanName || 'Craftora Artisan'
  const originDisplay =
    product.city && product.state
      ? `${product.city}, ${product.state}`
      : product.category || 'Handcrafted in India'

  return (
    <article className="product-card">
      <div className="product-card__media">
        <Link to={href} tabIndex={-1} aria-hidden="true" className="product-card__link">
          <SafeImage src={product.image} alt="" />
        </Link>
        <Badge className="product-card__badge">{badgeLabel}</Badge>
        <button
          type="button"
          className={`product-card__save ${saved ? 'is-saved' : ''}`}
          aria-pressed={saved}
          aria-label={`${saved ? 'Remove' : 'Save'} ${title} ${saved ? 'from' : 'to'} wishlist`}
          onClick={() => setSaved((s) => !s)}
        >
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>
      <div className="product-card__body">
        <div>
          <h3 className="product-card__title"><Link to={href}>{title}</Link></h3>
          <p className="product-card__meta">
            {meta ?? `${artisanDisplay} · ${originDisplay}`}
          </p>
        </div>
        <div className="product-card__foot">
          <span className="product-card__price">{formatINR(product.price)}</span>
          <Link to={href} className="product-card__cta">View Piece</Link>
        </div>
      </div>
    </article>
  )
}
