import { Link } from 'react-router-dom'
import SafeImage from './SafeImage'

export default function CategoryCard({ category }) {
  return (
    <Link to={`/explore?category=${category.id}`} className="category-card">
      <div className="category-card__media"><SafeImage src={category.image} alt={category.alt} /></div>
      <h3 className="category-card__name">{category.name}</h3>
      <p className="category-card__regions">{category.regions}</p>
    </Link>
  )
}
