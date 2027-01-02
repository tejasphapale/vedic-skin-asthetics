import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { AnimatePresence, motion } from 'framer-motion'
import { AdminAuthProvider, useAdminAuth } from './admin/AdminAuthContext'
import AdminLogin from './admin/Login'
import AdminLayout from './admin/AdminLayout'
import Dashboard from './admin/Dashboard'
import AppointmentsAdmin from './admin/AppointmentsAdmin'
import SettingsPage from './admin/SettingsPage'
import { TreatmentsAdmin, TeamAdmin, TestimonialsAdmin, GalleryAdmin, AwardsAdmin, OffersAdmin } from './admin/EntityPages'
import Home from './pages/Home'
import About from './pages/About'
import Doctor from './pages/Doctor'
import Treatments from './pages/Treatments'
import TreatmentDetail from './pages/TreatmentDetail'
import Awards from './pages/Awards'
import Gallery from './pages/Gallery'
import Reviews from './pages/Reviews'
import Appointment from './pages/Appointment'
import Contact from './pages/Contact'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import NotFound from './pages/NotFound'
import { Chatbot } from './components/Chatbot'
import { Preloader } from './components/Preloader'
import { useSiteData } from './context/SiteDataContext'
import { useEffect, useState } from 'react'

function ProtectedAdmin() {
  const { session, isAdmin, loading } = useAdminAuth()
  if (loading) return <div className="min-h-screen bg-cream flex items-center justify-center text-coal">Loading…</div>
  if (!session) return <Navigate to="/admin/login" replace />
  if (!isAdmin) return <Navigate to="/admin/login" replace />
  return <AdminLayout />
}

function Seo() {
  const { data } = useSiteData()
  const s = data.settings
  useEffect(() => {
    document.title = s?.seo_title || 'Vedic Skin Aesthetics'
    const meta = document.querySelector('meta[name="description"]')
    if (meta && s?.seo_description) meta.setAttribute('content', s.seo_description)
  }, [s])
  return null
}

function SiteLoader() {
  const { loading } = useSiteData()
  const [minElapsed, setMinElapsed] = useState(false)
  const [maxElapsed, setMaxElapsed] = useState(false)
  const [visible, setVisible] = useState(true)

  // Minimum branded intro (~3s) so the loader feels intentional, plus a hard
  // cap so a slow/failed data fetch can never trap the user on the loader.
  useEffect(() => {
    const t = setTimeout(() => setMinElapsed(true), 3000)
    const cap = setTimeout(() => setMaxElapsed(true), 4500)
    return () => { clearTimeout(t); clearTimeout(cap) }
  }, [])

  useEffect(() => {
    if ((!loading && minElapsed) || maxElapsed) setVisible(false)
  }, [loading, minElapsed, maxElapsed])

  return (
    <AnimatePresence>
      {visible && <Preloader key="site-loader" />}
    </AnimatePresence>
  )
}

function PublicChatbot() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/admin')) return null
  return <Chatbot />
}

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/doctor" element={<Doctor />} />
          <Route path="/treatments" element={<Treatments />} />
          <Route path="/treatments/:slug" element={<TreatmentDetail />} />
          <Route path="/team" element={<Navigate to="/" replace />} />
          <Route path="/awards" element={<Awards />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/appointment" element={<Appointment />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />

          {/* Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<ProtectedAdmin />}>
            <Route index element={<Dashboard />} />
            <Route path="appointments" element={<AppointmentsAdmin />} />
            <Route path="treatments" element={<TreatmentsAdmin />} />
            <Route path="team" element={<TeamAdmin />} />
            <Route path="gallery" element={<GalleryAdmin />} />
            <Route path="testimonials" element={<TestimonialsAdmin />} />
            <Route path="awards" element={<AwardsAdmin />} />
            <Route path="offers" element={<OffersAdmin />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

// The navbar uses position:fixed, which breaks inside the route-transition
// motion.div (its transform becomes the containing block). Render it outside
// the animated subtree so it stays fixed while scrolling. Admin pages have
// their own layout and never show the public navbar.
function PublicNavbar() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/admin')) return null
  return <Navbar />
}

export default function App() {
  return (
    <AdminAuthProvider>
      <Seo />
      <SiteLoader />
      <PublicChatbot />
      <PublicNavbar />
      <AnimatedRoutes />
    </AdminAuthProvider>
  )
}
