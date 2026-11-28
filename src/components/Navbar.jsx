import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Menu, ShoppingBag, Sparkles, X } from 'lucide-react'
import SearchBar from './SearchBar'
import { useCart } from '../features/cart/CartContext'

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore Crafts' },
  { to: '/artisans', label: 'Artisans' },
  { to: '/craft-finder', label: 'Craft Finder' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { itemCount } = useCart()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  const search = (q) => {
    navigate(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : '/explore')
    setQuery('')
    setOpen(false)
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="brand" aria-label="CRAFTORA home">
          <span className="brand__mark" aria-hidden="true">C</span>
          <span className="brand__text">
            <span className="brand__name">CRAFTORA</span>
            <span className="brand__sub">Indian Craft Guild</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="navbar__links">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `navbar__link ${isActive ? 'is-active' : ''}`}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar__actions">
          <SearchBar id="nav-search" className="navbar__search" value={query} onChange={setQuery} onSubmit={search} placeholder="Discover handmade treasures..." label="Search crafts" />
          <Link to="/craft-finder" className="navbar__finder"><Sparkles size={16} aria-hidden="true" /> Craft Finder</Link>
          <Link to="/artisan-dashboard" className="navbar__finder" title="Open Artisan Seller Studio">
            <LayoutDashboard size={16} aria-hidden="true" /> Artisan Studio
          </Link>
          <Link to="/cart" className="icon-btn" aria-label={`Shopping cart with ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}>
            <ShoppingBag size={20} aria-hidden="true" />
            {itemCount > 0 && <span className="icon-btn__badge">{itemCount}</span>}
          </Link>
          <button type="button" className="icon-btn navbar__toggle" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="mobile-menu">
          <div className="container">
            <SearchBar id="mobile-search" value={query} onChange={setQuery} onSubmit={search} placeholder="Search pottery, silk, brass..." label="Search crafts" />
            <nav aria-label="Mobile">
              {LINKS.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `mobile-menu__link ${isActive ? 'is-active' : ''}`}>
                  {l.label}
                </NavLink>
              ))}
              <NavLink to="/artisan-dashboard" className="mobile-menu__link">Artisan Studio</NavLink>
              <NavLink to="/cart" className="mobile-menu__link">Cart ({itemCount})</NavLink>
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
