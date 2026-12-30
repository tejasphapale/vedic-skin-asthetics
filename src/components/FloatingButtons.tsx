import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, MessageCircle } from 'lucide-react'
import { useSiteData } from '../context/SiteDataContext'

export function FloatingButtons() {
  const [showTop, setShowTop] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const { data } = useSiteData()
  const wa = data.settings?.whatsapp?.replace(/\D/g, '')

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500)
    const onChat = (e: Event) => setChatOpen(Boolean((e as CustomEvent).detail))
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('chatbot:open', onChat)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('chatbot:open', onChat)
    }
  }, [])

  return (
    <>
      {wa && !chatOpen && (
        <motion.a
          href={`https://wa.me/${wa}?text=${encodeURIComponent('Hello, I would like to enquire about an appointment at Vedic Skin Aesthetics.')}`}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp us"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1 }}
          className="fixed bottom-24 right-6 z-50 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-xl hover:scale-110 transition-transform animate-pulse-ring"
        >
          <MessageCircle size={26} />
        </motion.a>
      )}
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="fixed bottom-6 left-6 z-50 w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-xl hover:bg-dark hover:scale-105 transition-all"
          >
            <ArrowUp size={20} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}
