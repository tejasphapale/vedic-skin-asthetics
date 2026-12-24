import { Link } from 'react-router-dom'
import { useSiteData } from '../context/SiteDataContext'

export function Logo({
  dark = false,
  compact = false,
  className = '',
}: {
  dark?: boolean
  compact?: boolean
  className?: string
}) {
  const { data } = useSiteData()
  const name = data.settings?.clinic_name ?? 'Vedic Skin Aesthetics'
  return (
    <Link to="/" className={`flex items-center gap-2.5 group ${className}`} aria-label={name}>
      <img
        src="/images/vedic-skin-aesthetics-logo.png"
        alt={name}
        className={`${compact ? 'h-9' : 'h-12'} w-auto object-contain transition-transform duration-300 group-hover:scale-105`}
        onError={(e) => {
          ;(e.target as HTMLImageElement).style.display = 'none'
        }}
      />
      <span
        className={`font-serif leading-tight ${
          compact ? 'text-base' : 'text-xl'
        } ${dark ? 'text-cream' : 'text-dark'}`}
      >
        {name}
      </span>
    </Link>
  )
}
