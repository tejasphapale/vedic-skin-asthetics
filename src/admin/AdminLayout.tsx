import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  LayoutDashboard, Building2, UserRound, Sparkles, Users, CalendarDays,
  Image as ImageIcon, MessageSquareQuote, Award, Tag, Phone, Share2, Clock,
  Search, Settings, LogOut, Menu, X, Globe,
} from 'lucide-react'
import { useAdminAuth } from './AdminAuthContext'
import { Logo } from '../components/Logo'

const sections = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/settings?section=clinic', label: 'Clinic Information', icon: Building2 },
  { to: '/admin/settings?section=doctor', label: 'Doctor Profile', icon: UserRound },
  { to: '/admin/treatments', label: 'Treatments Management', icon: Sparkles },
  { to: '/admin/team', label: 'Team Management', icon: Users },
  { to: '/admin/appointments', label: 'Appointment Management', icon: CalendarDays },
  { to: '/admin/gallery', label: 'Gallery Management', icon: ImageIcon },
  { to: '/admin/testimonials', label: 'Testimonials Management', icon: MessageSquareQuote },
  { to: '/admin/awards', label: 'Awards Management', icon: Award },
  { to: '/admin/offers', label: 'Offers Management', icon: Tag },
  { to: '/admin/settings?section=contact', label: 'Contact Information', icon: Phone },
  { to: '/admin/settings?section=social', label: 'Social Media Settings', icon: Share2 },
  { to: '/admin/settings?section=timings', label: 'Clinic Timings', icon: Clock },
  { to: '/admin/settings?section=seo', label: 'SEO Settings', icon: Search },
  { to: '/admin/settings?section=website', label: 'Website Settings', icon: Settings },
]

export default function AdminLayout() {
  const { signOut } = useAdminAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const logout = async () => {
    await signOut()
    navigate('/admin/login')
  }

  const sidebar = (
    <div className="h-full flex flex-col bg-dark text-cream">
      <div className="p-6 border-b border-cream/10 [&_span]:!text-cream">
        <Logo />
        <p className="text-[10px] tracking-[0.3em] uppercase text-gold mt-2 ml-1">Admin Dashboard</p>
      </div>
      <nav className="flex-1 overflow-y-auto py-4">
        {sections.map((s) => (
          <NavLink
            key={s.label}
            to={s.to}
            end={s.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-6 py-2.5 text-[13px] tracking-wide transition-colors ${
                isActive ? 'bg-primary text-white' : 'text-cream/70 hover:bg-cream/10 hover:text-cream'
              }`
            }
          >
            <s.icon size={17} /> {s.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-cream/10 space-y-2">
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-4 py-2 text-[13px] text-cream/70 hover:text-gold">
          <Globe size={17} /> View Website
        </a>
        <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-2 text-[13px] text-cream/70 hover:text-red-400">
          <LogOut size={17} /> Logout
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-cream flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 fixed inset-y-0 left-0 z-40">{sidebar}</aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-dark/50 z-40 lg:hidden"
              onClick={() => setOpen(false)}
            />
            <motion.aside
              initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed inset-y-0 left-0 w-72 z-50 lg:hidden"
            >
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 lg:ml-72 min-w-0">
        <div className="lg:hidden bg-dark text-cream px-5 py-4 flex items-center justify-between sticky top-0 z-30">
          <span className="font-serif text-lg">Vedic Skin Aesthetics</span>
          <button onClick={() => setOpen(true)} aria-label="Menu"><Menu size={24} /></button>
        </div>
        <main className="p-5 md:p-10 max-w-6xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
