import { Link } from 'react-router-dom'
import { Instagram, Facebook, Youtube, Phone, Mail, MapPin, Clock, ArrowUpRight } from 'lucide-react'
import { Logo } from './Logo'
import { useSiteData } from '../context/SiteDataContext'
import { mapsSearchUrl } from '../lib/maps'

const explore = [
  ['/', 'Home'],
  ['/about', 'About Us'],
  ['/doctor', 'Our Consultant'],
  ['/treatments', 'Treatments'],
  ['/team', 'Our Team'],
  ['/gallery', 'Gallery'],
  ['/reviews', 'Client Reviews'],
  ['/contact', 'Contact'],
] as const

const services = [
  { to: '/treatments?category=skin', label: 'Skin Care' },
  { to: '/treatments?category=hair', label: 'Hair & Trichology' },
  { to: '/treatments?category=cosmetology', label: 'Cosmetology' },
  { to: '/treatments?category=nutrition', label: 'Nutrition & Wellness' },
] as const

export function Footer() {
  const { data } = useSiteData()
  const s = data.settings
  const year = new Date().getFullYear()

  return (
    <footer className="bg-dark text-cream/80 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="container-x section-padding !py-16 grid gap-12 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <div className="mb-5 [&_span]:!text-cream">
            <Logo dark />
          </div>
          <p className="text-sm leading-relaxed text-cream/60 max-w-sm">
            A boutique skin, hair and wellness clinic offering unhurried consultations,
            honest guidance and care plans built around you.
          </p>
          {s?.tagline && (
            <p className="mt-4 font-serif italic text-gold/90 text-lg">“{s.tagline}”</p>
          )}
          <div className="flex gap-3 mt-6">
            {s?.instagram && (
              <a href={s.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="p-2.5 border border-cream/20 hover:border-gold hover:text-gold hover:-translate-y-0.5 transition-all">
                <Instagram size={18} />
              </a>
            )}
            {s?.facebook && (
              <a href={s.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="p-2.5 border border-cream/20 hover:border-gold hover:text-gold hover:-translate-y-0.5 transition-all">
                <Facebook size={18} />
              </a>
            )}
            {s?.youtube && (
              <a href={s.youtube} target="_blank" rel="noreferrer" aria-label="YouTube" className="p-2.5 border border-cream/20 hover:border-gold hover:text-gold hover:-translate-y-0.5 transition-all">
                <Youtube size={18} />
              </a>
            )}
          </div>
        </div>

        <div>
          <h4 className="eyebrow !text-gold mb-5">Explore</h4>
          <ul className="space-y-2.5 text-sm">
            {explore.map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="group inline-flex items-center gap-1.5 hover:text-gold transition-colors">
                  {label}
                  <ArrowUpRight size={12} className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="eyebrow !text-gold mb-5">Our Care</h4>
          <ul className="space-y-2.5 text-sm">
            {services.map((svc) => (
              <li key={svc.to}>
                <Link to={svc.to} className="group inline-flex items-center gap-1.5 hover:text-gold transition-colors">
                  {svc.label}
                  <ArrowUpRight size={12} className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="eyebrow !text-gold mb-5">Visit Us</h4>
          <ul className="space-y-3.5 text-sm">
            {s?.phone && (
              <li className="flex items-start gap-3">
                <Phone size={16} className="mt-0.5 text-gold shrink-0" />
                <a href={`tel:${s.phone}`} className="hover:text-gold transition-colors">{s.phone}</a>
              </li>
            )}
            {s?.email && (
              <li className="flex items-start gap-3">
                <Mail size={16} className="mt-0.5 text-gold shrink-0" />
                <a href={`mailto:${s.email}`} className="hover:text-gold transition-colors break-all">{s.email}</a>
              </li>
            )}
            {s?.address && (
              <li className="flex items-start gap-3">
                <MapPin size={16} className="mt-0.5 text-gold shrink-0" />
                <a
                  href={mapsSearchUrl(s.address)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-cream/60 hover:text-gold transition-colors whitespace-pre-line"
                >
                  {s.address}
                </a>
              </li>
            )}
          </ul>
          <div className="flex items-start gap-3 text-sm mt-5 text-cream/60">
            <Clock size={16} className="mt-0.5 text-gold shrink-0" />
            <span className="whitespace-pre-line">{s?.timings ?? '—'}</span>
          </div>
          <Link to="/appointment" className="btn-gold mt-6 !py-2.5 !px-6">
            Book Appointment
          </Link>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-x py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-cream/50">
          <p>© {year} {s?.clinic_name ?? 'Vedic Skin Aesthetics'}. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <div className="flex gap-6">
              <Link to="/privacy" className="hover:text-gold transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-gold transition-colors">Terms & Conditions</Link>
            </div>
            <span className="hidden md:inline text-cream/20">|</span>
            <span>Developed by Onethynk Techmedia</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
