import { motion } from 'framer-motion'
import { useSiteData } from '../context/SiteDataContext'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function Preloader() {
  const { data } = useSiteData()
  const name = data.settings?.clinic_name ?? 'Vedic Skin Aesthetics'

  return (
    <motion.div
      className="fixed inset-0 z-[200] bg-cream flex flex-col items-center justify-center gap-7 px-6"
      exit={{ opacity: 0, scale: 1.03, transition: { duration: 0.55, ease } }}
      aria-hidden="true"
    >
      {/* Logo with expanding gold ring */}
      <div className="relative flex items-center justify-center">
        <motion.span
          className="absolute inset-0 rounded-full border border-gold/50"
          animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
          style={{ width: 96, height: 96 }}
        />
        <motion.span
          className="absolute inset-0 rounded-full border border-gold/40"
          animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut', delay: 0.6 }}
          style={{ width: 96, height: 96 }}
        />
        <motion.img
          src="/images/vedic-skin-aesthetics-logo.png"
          alt=""
          className="h-20 w-auto object-contain"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease }}
          onError={(e) => {
            ;(e.target as HTMLImageElement).style.display = 'none'
          }}
        />
      </div>

      {/* Brand name — staggered letter reveal */}
      <div className="overflow-hidden">
        <motion.p
          className="font-serif text-2xl md:text-3xl text-dark tracking-wide text-center"
          initial={{ y: '110%' }}
          animate={{ y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease }}
        >
          {name}
        </motion.p>
      </div>
      <motion.p
        className="eyebrow !text-gold/80"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.35 }}
      >
        Skin · Hair · Wellness
      </motion.p>

      {/* Progress bar */}
      <div className="w-44 h-[3px] bg-gold/15 rounded-full overflow-hidden">
        <motion.div
          className="h-full w-1/3 bg-gradient-to-r from-transparent via-gold to-transparent"
          animate={{ x: ['-100%', '320%'] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    </motion.div>
  )
}
