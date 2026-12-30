import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { Menu, X, Phone, CalendarCheck, Clock, ChevronDown } from 'lucide-react'
import { Logo } from './Logo'
import { useSiteData } from '../context/SiteDataContext'
import type { TreatmentCategory } from '../types'

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/doctor', label: 'Consultant' },
  { to: '/team', label: 'Team' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/contact', label: 'Contact' },
]

const treatmentMenus: { key: TreatmentCategory; label: string; desc: string }[] = [
  { key: 'skin', label: 'Skin Care', desc: 'Assessment, rejuvenation & scar care' },
  { key: 'hair', label: 'Hair & Trichology', desc: 'Scalp analysis & hair wellness' },
  { key: 'cosmetology', label: 'Cosmetology', desc: 'Professional cosmetic guidance' },
  { key: 'nutrition', label: 'Nutrition & Wellness', desc: 'Diet plans for skin & hair' },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const location = useLocation()
  const { data } = useSiteData()
  const s = data.settings
  const phone = s?.phone
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
    setMegaOpen(false)
  }, [location.pathname])

  // Close mega menu on outside click / Escape
  useEffect(() => {
    if (!megaOpen) return
    const onDown = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('[data-mega-menu]')) setMegaOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMegaOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [megaOpen])

  const canHover = typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches

  return (
    <>
    <header>
      {/* Scroll progress — fixed to the viewport's top edge */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-gold via-primary to-gold origin-left z-[60]"
      />
      {/* Top utility bar */}
      <div className="hidden md:block bg-dark text-cream/80">
        <div className="container-x flex items-center justify-between py-1.5 text-[11px] tracking-wide">
          <div className="flex items-center gap-6">
            {phone && (
              <a href={`tel:${phone.replace(/\s/g, '')}`} className="flex items-center gap-1.5 hover:text-gold transition-colors">
                <Phone size={11} /> {phone}
              </a>
            )}
            <span className="flex items-center gap-1.5 text-cream/60">
              <Clock size={11} /> {s?.timings?.split('\n')[0] ?? 'Mon – Sat: 10 AM – 7 PM'}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <span className="text-cream/50">Personalised Skin · Hair · Wellness Care</span>
          </div>
        </div>
      </div>
    </header>

    {/* Floating pill nav — sibling of <header> so sticky isn't constrained
        to the contact bar's height. -top-3 cancels the pt-3 gap so the
        pill's own top edge lands exactly at top:0 once stuck. */}
    <div className="sticky -top-3 z-50 px-4 pt-3">
        <div
          className={`mx-auto max-w-6xl flex items-center justify-between rounded-full border px-4 md:px-6 transition-all duration-500 ${
            scrolled
              ? 'bg-cream/95 backdrop-blur-xl border-gold/30 shadow-[0_10px_40px_rgba(36,39,34,0.14)] py-2'
              : 'bg-cream/85 backdrop-blur-lg border-gold/20 shadow-lg py-2.5'
          }`}
        >
          <Logo compact />

          <nav className="hidden lg:flex items-center gap-4">
            {links.slice(0, 3).map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `relative text-[11px] tracking-[0.14em] uppercase font-medium pb-1 transition-colors ${
                    isActive ? 'text-primary' : 'text-cocoa hover:text-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {l.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-gold rounded-full"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}

            {/* Treatments mega menu */}
            <div
              className="relative"
              data-mega-menu
              onMouseEnter={() => canHover && setMegaOpen(true)}
              onMouseLeave={() => canHover && setMegaOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMegaOpen((o) => !o)}
                aria-expanded={megaOpen}
                aria-haspopup="true"
                className={`relative flex items-center gap-1 text-[11px] tracking-[0.14em] uppercase font-medium pb-1 transition-colors ${
                  megaOpen || location.pathname.startsWith('/treatments')
                    ? 'text-primary'
                    : 'text-cocoa hover:text-primary'
                }`}
              >
                Treatments
                <ChevronDown size={12} className={`transition-transform duration-300 ${megaOpen ? 'rotate-180' : ''}`} />
                {(megaOpen || location.pathname.startsWith('/treatments')) && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-gold rounded-full"
                  />
                )}
              </button>

              <AnimatePresence>
                {megaOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-1/2 -translate-x-1/2 top-full pt-4"
                  >
                    <div className="w-[560px] bg-white rounded-3xl border border-gold/25 shadow-2xl p-6 grid grid-cols-2 gap-2">
                      {treatmentMenus.map((t) => (
                        <Link
                          key={t.key}
                          to={`/treatments?category=${t.key}`}
                          className="group p-4 rounded-2xl hover:bg-cream transition-colors"
                        >
                          <p className="font-serif text-lg text-dark group-hover:text-primary transition-colors">
                            {t.label}
                          </p>
                          <p className="text-xs text-muted mt-1 leading-relaxed">{t.desc}</p>
                        </Link>
                      ))}
                      <Link
                        to="/treatments"
                        className="col-span-2 mt-2 pt-4 border-t border-gold/20 flex items-center justify-between text-[11px] tracking-[0.18em] uppercase text-primary font-medium hover:text-dark transition-colors"
                      >
                        View All Treatments <span>→</span>
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {links.slice(3).map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `relative text-[11px] tracking-[0.14em] uppercase font-medium pb-1 transition-colors ${
                    isActive ? 'text-primary' : 'text-cocoa hover:text-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {l.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-gold rounded-full"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-4">
            <Link to="/appointment" className="btn-gold !py-2 !px-5 !text-[11px]">
              <CalendarCheck size={14} /> Book Appointment
            </Link>
          </div>

          <button
            className="lg:hidden p-2 text-dark"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

      {/* Mobile menu — inside the sticky wrapper so it stays with the navbar */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden mt-2 rounded-3xl bg-cream/95 backdrop-blur-xl border border-gold/25 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-5 flex flex-col max-h-[75vh] overflow-y-auto">
              <p className="text-[10px] tracking-[0.3em] uppercase text-bronze mb-2">Treatments</p>
              {treatmentMenus.map((t, i) => (
                <motion.div
                  key={t.key}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <NavLink
                    to={`/treatments?category=${t.key}`}
                    className="flex items-center justify-between py-2.5 text-sm text-cocoa border-b border-gold/10"
                  >
                    {t.label} <span className="text-bronze text-xs">→</span>
                  </NavLink>
                </motion.div>
              ))}
              <div className="my-3 border-t border-gold/20" />
              {links.map((l, i) => (
                <motion.div
                  key={l.to}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.04 }}
                >
                  <NavLink
                    to={l.to}
                    end={l.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center justify-between py-3 text-sm tracking-[0.14em] uppercase font-medium ${
                        isActive ? 'text-primary' : 'text-cocoa'
                      }`
                    }
                  >
                    {l.label}
                    <span className="text-bronze text-xs">→</span>
                  </NavLink>
                </motion.div>
              ))}
              {phone && (
                <a
                  href={`tel:${phone.replace(/\s/g, '')}`}
                  className="flex items-center gap-3 py-4 text-sm font-medium text-primary"
                >
                  <Phone size={16} /> {phone}
                </a>
              )}
              <Link to="/appointment" className="btn-primary mt-2 justify-center">
                <CalendarCheck size={16} /> Book Appointment
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
    </>
  )
}
