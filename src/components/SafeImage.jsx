import { useState, useEffect } from 'react'

// Renders an image with robust fallback handling so missing/broken images
// never show broken-image icons. Displays an intentional, elegant craft-styled
// tonal placeholder with subtle branding.
export default function SafeImage({ src, alt, className = '', fallbackSrc, ...rest }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const imageSrc = failed && fallbackSrc ? fallbackSrc : src

  if (!imageSrc || (failed && !fallbackSrc)) {
    return (
      <div
        className={`safe-image safe-image--fallback ${className}`}
        role="img"
        aria-label={alt || 'Craftora Indian Handicraft'}
      >
        <div className="craft-placeholder" aria-hidden="true">
          <svg className="craft-placeholder__icon" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
            <path d="M24 14V34M14 24H34M17 17L31 31M31 17L17 31" stroke="currentColor" strokeWidth="1" opacity="0.3" />
            <circle cx="24" cy="24" r="8" fill="currentColor" opacity="0.15" />
            <circle cx="24" cy="24" r="3" fill="currentColor" opacity="0.5" />
          </svg>
        </div>
      </div>
    )
  }

  return (
    <img
      className={`safe-image ${className}`}
      src={imageSrc}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      {...rest}
    />
  )
}

