import { Search } from 'lucide-react'

export default function SearchBar({ value, onChange, onSubmit, placeholder, id, className = '', label = 'Search' }) {
  return (
    <form
      role="search"
      className={`searchbar ${className}`}
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.(value)
      }}
    >
      <label htmlFor={id} className="sr-only">{label}</label>
      <Search size={18} aria-hidden="true" className="searchbar__icon" />
      <input id={id} type="search" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </form>
  )
}
