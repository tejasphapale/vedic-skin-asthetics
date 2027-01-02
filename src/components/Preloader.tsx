import { motion, useReducedMotion } from 'framer-motion'
import { useSiteData } from '../context/SiteDataContext'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function Preloader() {
  const { data } = useSiteData()
  const name = data.settings?.clinic_name ?? 'Vedic Skin Aesthetics'
  const reduced = useReducedMotion()

  return (
    <motion.div
      className="fixed inset-0 z-[200] bg-[#F7F2EA] flex flex-col items-center justify-center gap-8 px-6"
      exit={{ opacity: 0, scale: 1.02, transition: { duration: 0.6, ease } }}
      aria-hidden="true"
    >
      {/* Logo inside a slowly rotating hairline ring */}
      <div className="relative flex items-center justify-center">
        <svg
          viewBox="0 0 120 120"
          className="absolute inset-0 h-28 w-28 -rotate-90"
          aria-hidden="true"
        >
          <circle cx="60" cy="60" r="56" fill="none" stroke="#C9B98F" strokeOpacity="0.35" strokeWidth="1" />
          <motion.circle
            cx="60" cy="60" r="56" fill="none" stroke="#8A6D3B" strokeWidth="1.5"
            strokeLinecap="round" strokeDasharray="70 282"
            animate={reduced ? {} : { rotate: 360 }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '60px 60px' }}
          />
          <circle cx="60" cy="60" r="48" fill="none" stroke="#C9B98F" strokeOpacity="0.25" strokeWidth="0.75" strokeDasharray="2 6" />
        </svg>
        <motion.img
          src="/images/vedic-logo.png"
          alt=""
          className="h-16 w-auto object-contain"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease }}
          onError={(e) => {
            ;(e.target as HTMLImageElement).style.display = 'none'
          }}
        />
      </div>

      {/* Brand name */}
      <div className="text-center">
        <div className="overflow-hidden">
          <motion.p
            className="font-serif text-xl md:text-2xl text-[#2E2A24] tracking-[0.28em] uppercase"
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease }}
          >
            {name}
          </motion.p>
        </div>
        <motion.p
          className="mt-3 text-[11px] tracking-[0.42em] uppercase text-[#8A6D3B]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.55 }}
        >
          Skin <span className="text-[#C9B98F]">•</span> Hair <span className="text-[#C9B98F]">•</span> Aesthetics
        </motion.p>
      </div>

      {/* Progress indicator — fills over ~3s then holds */}
      <div className="w-48">
        <div className="h-px w-full bg-[#C9B98F]/30 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-[#8A6D3B]"
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 3, delay: 0.2, ease: 'easeInOut' }}
          />
        </div>
      </div>
    </motion.div>
  )
}
