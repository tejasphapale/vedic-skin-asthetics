import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Bot, Send, X, MessageSquareText, RotateCcw } from 'lucide-react'
import { useSiteData } from '../context/SiteDataContext'
import { submitAppointment } from '../services/api'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

type Role = 'bot' | 'user'
interface Msg {
  id: number
  from: Role
  text: string
}

type Step =
  | 'idle'
  | 'name'
  | 'mobile'
  | 'treatment'
  | 'treatmentOther'
  | 'date'
  | 'time'
  | 'message'
  | 'confirm'
  | 'done'

interface Booking {
  name: string
  mobile: string
  treatment: string
  dateIso: string | null
  time: string
  message: string
}

const freshBooking = (): Booking => ({
  name: '',
  mobile: '',
  treatment: '',
  dateIso: null,
  time: '',
  message: '',
})

export const OPEN_CHAT_EVENT = 'vedic:open-chat'

const MENU_CHIPS = ['Book Appointment', 'Our Treatments', 'Clinic Timings', 'Contact Us']
const TIME_CHIPS = ['10:00 AM', '12:00 PM', '02:00 PM', '04:00 PM', '06:00 PM', 'Any time']

const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const parseDate = (input: string): string | null => {
  const t = input.trim().toLowerCase()
  const now = new Date()
  if (t === 'today') return toISO(now)
  if (t === 'tomorrow') {
    const d = new Date(now)
    d.setDate(d.getDate() + 1)
    return toISO(d)
  }
  const iso = t.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  const dmy = t.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/)
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`
  const parsed = new Date(t)
  return isNaN(parsed.getTime()) ? null : toISO(parsed)
}

const dateChipValue = (label: string): string | null => {
  const now = new Date()
  switch (label) {
    case 'Today':
      return toISO(now)
    case 'Tomorrow': {
      const d = new Date(now)
      d.setDate(d.getDate() + 1)
      return toISO(d)
    }
    case 'This Weekend': {
      const d = new Date(now)
      const diff = (6 - d.getDay() + 7) % 7 || 7
      d.setDate(d.getDate() + diff)
      return toISO(d)
    }
    case 'Next Week': {
      const d = new Date(now)
      d.setDate(d.getDate() + 7)
      return toISO(d)
    }
    default:
      return null
  }
}

export function Chatbot() {
  const { data } = useSiteData()
  const s = data.settings
  const wa = s?.whatsapp?.replace(/\D/g, '')

  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [chips, setChips] = useState<string[]>([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [unread, setUnread] = useState(false)

  const stepRef = useRef<Step>('idle')
  const bookingRef = useRef<Booking>(freshBooking())
  const idRef = useRef(0)
  const scrollRef = useRef<HTMLDivElement>(null)
  const greetedRef = useRef(false)

  const push = (from: Role, text: string) =>
    setMsgs((m) => [...m, { id: ++idRef.current, from, text }])

  const botSay = (text: string, nextChips: string[] = [], delay = 750) => {
    setTyping(true)
    setChips([])
    window.setTimeout(() => {
      setTyping(false)
      push('bot', text)
      setChips(nextChips)
      if (!open) setUnread(true)
    }, delay)
  }

  const waLink = (text?: string) =>
    `https://wa.me/${wa}?text=${encodeURIComponent(
      text ?? 'Hello, I would like to enquire about an appointment at Vedic Skin Aesthetics.',
    )}`

  const startBooking = () => {
    stepRef.current = 'name'
    bookingRef.current = freshBooking()
    botSay('Happy to help you book a consultation! What is your full name?', [], 500)
  }

  const resetChat = () => {
    stepRef.current = 'idle'
    bookingRef.current = freshBooking()
    setMsgs([])
    greetedRef.current = false
    botSay(
      "Hello! I'm the Vedic Assistant. How can I help you today?",
      MENU_CHIPS,
      400,
    )
    greetedRef.current = true
  }

  const finishBooking = async () => {
    const b = bookingRef.current
    stepRef.current = 'done'
    botSay('One moment — sending your booking request…', [], 400)
    window.setTimeout(async () => {
      const res = await submitAppointment({
        full_name: b.name,
        mobile: b.mobile,
        email: '',
        treatment_type: b.treatment,
        preferred_date: b.dateIso ?? '',
        preferred_time: b.time,
        message: b.message,
        source: 'website_chatbot',
        consent: true, // user explicitly tapped "Confirm Booking" after reviewing details
      })
      if (res.ok) {
        push(
          'bot',
          `Thank you, ${b.name}! Your appointment request has been received.\nOur team will call ${b.mobile} to confirm your slot — this is an enquiry and will be confirmed by the clinic.`,
        )
        setChips(['Book Another Appointment', 'Chat on WhatsApp'])
      } else {
        push('bot', `Sorry, something went wrong (${res.error ?? 'unknown error'}). Please try again or reach us on WhatsApp.`)
        setChips(['Try Again', 'Chat on WhatsApp'])
      }
    }, 900)
  }

  const handleUser = (raw: string) => {
    const text = raw.trim()
    if (!text) return
    push('user', text)
    setInput('')

    const lower = text.toLowerCase()
    const step = stepRef.current
    const b = bookingRef.current

    // Global commands
    if (lower === 'cancel' || lower === 'start over' || lower === 'restart') {
      resetChat()
      return
    }

    if (step === 'idle') {
      if (/^(hi|hello|hey|hii|namaste)\b/.test(lower)) {
        botSay('Hello! Welcome to Vedic Skin Aesthetics. How can I help you today?', MENU_CHIPS)
      } else if (/book|appointment|consult|schedule/.test(lower)) {
        startBooking()
      } else if (/treatment|service|offer|what do you|pricing|price|cost|package/.test(lower)) {
        const cats = ['Skin Care', 'Hair & Trichology', 'Cosmetology', 'Nutrition & Wellness']
        const offers = data.offers.filter((o) => o.published)
        botSay(
          `We offer four pillars of care: ${cats.join(', ')}.\nEvery plan is personalised after a consultation.${offers.length ? `\n\nCurrent offers: ${offers.map((o) => o.title).join('; ')}.` : ''}`,
          ['Book Appointment', 'Clinic Timings', 'Contact Us'],
        )
      } else if (/timing|hour|open|close|when/.test(lower)) {
        botSay(`Our clinic hours:\n${s?.timings ?? 'Mon – Sat: 10 AM – 7 PM'}`, MENU_CHIPS)
      } else if (/address|location|where|direction|map|visit/.test(lower)) {
        botSay(`You can visit us at:\n${s?.address ?? 'Please check our Contact page.'}${s?.maps_url ? '\n\nDirections: ' + s.maps_url : ''}`, ['Contact Us', 'Book Appointment'])
      } else if (/phone|call|contact|email/.test(lower)) {
        botSay(
          `You can reach us at:\n📞 ${s?.phone ?? '—'}\n✉️ ${s?.email ?? '—'}${wa ? `\n💬 WhatsApp: +${wa}` : ''}`,
          wa ? ['Chat on WhatsApp', 'Book Appointment'] : MENU_CHIPS,
        )
      } else if (/doctor|surgeon|specialist|who/.test(lower)) {
        botSay(
          `Your specialist is ${data.doctor?.name ?? 'Drx Samiksha Godge'} — ${data.doctor?.credentials?.join(', ') ?? 'Cosmetologist, Trichologist, Nutritionist'}.\n${data.doctor?.philosophy ?? ''}`,
          ['Book Appointment', 'Our Treatments'],
        )
      } else if (/whatsapp|what's app|chat/.test(lower)) {
        if (wa) {
          window.open(waLink(), '_blank')
          botSay('Opening WhatsApp for you — feel free to continue here too!', MENU_CHIPS, 300)
        } else {
          botSay('WhatsApp booking is not configured yet, but I can take your booking right here!', ['Book Appointment'])
        }
      } else if (/thank/.test(lower)) {
        botSay('You are most welcome! Anything else I can help with?', MENU_CHIPS)
      } else if (/human|agent|person|real/.test(lower)) {
        botSay(
          wa
            ? 'Of course — our team is happy to help on WhatsApp anytime.'
            : 'Our team will call you back — you can also book right here!',
          wa ? ['Chat on WhatsApp'] : ['Book Appointment', 'Contact Us'],
        )
      } else {
        botSay(
          "I'm not fully sure about that — but I can help you book a consultation, share treatments, timings or contact details.",
          MENU_CHIPS,
        )
      }
      return
    }

    // Booking flow
    switch (step) {
      case 'name': {
        if (text.length < 2) {
          botSay('Please share your full name to begin.', [], 400)
          return
        }
        b.name = text
        stepRef.current = 'mobile'
        botSay(`Nice to meet you, ${b.name}! What is your 10-digit mobile number?`, [], 600)
        return
      }
      case 'mobile': {
        const digits = text.replace(/\D/g, '')
        if (!/^[6-9]\d{9}$/.test(digits)) {
          botSay('That does not look like a valid 10-digit Indian mobile number. Please try again.', [], 500)
          return
        }
        b.mobile = digits
        stepRef.current = 'treatment'
        const titles = data.treatments.slice(0, 4).map((t) => t.title)
        botSay('Thank you! What would you like to consult about?', [...titles, 'Other'], 600)
        return
      }
      case 'treatment':
      case 'treatmentOther': {
        b.treatment = text
        stepRef.current = 'date'
        botSay(
          'Great choice. Which date works for you? Type DD/MM/YYYY or pick one:',
          ['Today', 'Tomorrow', 'This Weekend', 'Next Week', 'Flexible'],
          600,
        )
        return
      }
      case 'date': {
        const iso = dateChipValue(text) ?? parseDate(text)
        if (text.toLowerCase() !== 'flexible' && !iso) {
          botSay('Please pick a date from the options or type it as DD/MM/YYYY.', ['Today', 'Tomorrow', 'This Weekend', 'Next Week', 'Flexible'], 500)
          return
        }
        b.dateIso = text.toLowerCase() === 'flexible' ? null : iso
        stepRef.current = 'time'
        botSay('Perfect. What time of day suits you best?', TIME_CHIPS, 500)
        return
      }
      case 'time': {
        b.time = text
        stepRef.current = 'message'
        botSay('Almost done — anything specific you would like us to know?', ['Skip'], 500)
        return
      }
      case 'message': {
        b.message = lower === 'skip' || lower === 'no' || lower === 'nothing' ? '' : text
        stepRef.current = 'confirm'
        const dateLabel = b.dateIso
          ? new Date(b.dateIso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
          : 'Flexible'
        botSay(
          `Please confirm your booking:\n\nName: ${b.name}\nMobile: ${b.mobile}\nConsultation: ${b.treatment}\nDate: ${dateLabel}\nTime: ${b.time}${b.message ? `\nNote: ${b.message}` : ''}\n\nBy tapping "Confirm Booking" you agree to be contacted by Vedic Skin Aesthetics regarding this appointment enquiry.`,
          ['Confirm Booking', 'Start Over'],
          600,
        )
        return
      }
      case 'confirm': {
        if (/confirm|yes|ok|book/.test(lower)) {
          finishBooking()
        } else {
          startBooking()
        }
        return
      }
      case 'done':
      default:
        stepRef.current = 'idle'
        botSay('How can I help you today?', MENU_CHIPS)
    }
  }

  // Chip click handler — route through same pipeline
  const handleChip = (chip: string) => {
    const map: Record<string, string> = {
      'Book Appointment': 'book appointment',
      'Book Another Appointment': 'book appointment',
      'Try Again': 'book appointment',
      'Our Treatments': 'treatments',
      'Clinic Timings': 'timings',
      'Contact Us': 'contact',
      'Chat on WhatsApp': 'whatsapp',
    }
    if (stepRef.current === 'idle' || stepRef.current === 'done') {
      stepRef.current = 'idle'
      handleUser(map[chip] ?? chip)
      return
    }
    handleUser(chip)
  }

  // Notify floating buttons when chat opens/closes (WhatsApp hides while open)
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('chatbot:open', { detail: open }))
  }, [open])

  // Greeting on first open
  useEffect(() => {
    if (open && !greetedRef.current) {
      greetedRef.current = true
      botSay("Hello! I'm the Vedic Assistant. How can I help you today?", MENU_CHIPS, 500)
    }
    if (open) setUnread(false)
  }, [open])

  // External "Book" buttons can open the chat and jump into the booking flow
  useEffect(() => {
    const onOpen = () => {
      setOpen(true)
      setUnread(false)
      const step = stepRef.current
      if (step === 'idle' || step === 'done') {
        window.setTimeout(
          () => {
            const s = stepRef.current
            if (s === 'idle' || s === 'done') startBooking()
          },
          greetedRef.current ? 700 : 2000,
        )
      }
    }
    window.addEventListener(OPEN_CHAT_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, typing, chips, open])

  // Escape closes chat; lock background scroll while open
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open])

  return createPortal(
    <>
      {/* Chat bubble */}
      <motion.button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close chat' : 'Open chat'}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.8, type: 'spring', stiffness: 300, damping: 20 }}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center shadow-2xl hover:scale-110 hover:bg-dark transition-all"
      >
        {open ? <X size={24} /> : <Bot size={26} />}
        {!open && unread && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gold border-2 border-cream" />
        )}
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <>
          {/* Backdrop — blocks all background interaction */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[9998] bg-dark/30 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ duration: 0.3, ease }}
            className="fixed z-[9999] flex flex-col overflow-hidden rounded-3xl border border-gold/30 shadow-2xl bg-white right-6 bottom-4 w-[400px] max-w-[calc(100vw-3rem)] h-[min(620px,calc(100dvh-32px))] max-sm:inset-0 max-sm:w-full max-sm:h-[100dvh] max-sm:max-h-none max-sm:rounded-none max-sm:right-0 max-sm:bottom-0"
          >
            {/* Header */}
            <div className="bg-primary text-cream px-5 py-4 flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center">
                <Bot size={20} className="text-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-serif text-lg leading-none">Vedic Assistant</p>
                <p className="text-[10px] tracking-[0.2em] uppercase text-gold/90 mt-1">
                  Here to help you book
                </p>
              </div>
              {wa && (
                <a
                  href={waLink()}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Chat on WhatsApp"
                  className="p-2 rounded-full hover:bg-white/10 transition-colors"
                >
                  <MessageSquareText size={18} />
                </a>
              )}
              <button
                onClick={resetChat}
                aria-label="Restart chat"
                className="p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                <RotateCcw size={16} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-3 bg-cream/60">
              {msgs.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line rounded-2xl ${
                      m.from === 'user'
                        ? 'bg-primary text-cream rounded-br-md'
                        : 'bg-white text-dark border border-gold/25 rounded-bl-md shadow-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                </motion.div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gold/25 rounded-2xl rounded-bl-md px-4 py-3 flex gap-1.5 shadow-sm">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.15 }}
                        className="w-1.5 h-1.5 rounded-full bg-primary/60"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick replies */}
            {chips.length > 0 && (
              <div className="px-3 pt-2 flex gap-2 overflow-x-auto shrink-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {chips.map((c) => (
                  <button
                    key={c}
                    onClick={() => handleChip(c)}
                    className="shrink-0 px-3.5 py-1.5 text-[11px] tracking-wide rounded-full border border-primary/40 text-primary bg-white hover:bg-primary hover:text-white transition-colors"
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleUser(input)
              }}
              className="px-3 py-3 flex gap-2 shrink-0 border-t border-gold/20 bg-white"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message…"
                className="flex-1 min-w-0 bg-cream/70 border border-gold/30 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
              <button
                type="submit"
                aria-label="Send"
                className="w-10 h-10 shrink-0 rounded-full bg-primary text-white flex items-center justify-center hover:bg-dark transition-colors"
              >
                <Send size={16} />
              </button>
            </form>
          </motion.div>
          </>
        )}
      </AnimatePresence>
    </>,
    document.body,
  )
}
