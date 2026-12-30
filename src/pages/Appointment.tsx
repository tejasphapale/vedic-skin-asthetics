import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PageShell } from '../layouts/PageShell'
import { Reveal } from '../components/Reveal'
import { submitAppointment } from '../services/api'
import { useSiteData } from '../context/SiteDataContext'
import { CheckCircle2, AlertCircle, MessageCircle, Phone, Clock } from 'lucide-react'

const timeSlots = ['10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM']

export default function Appointment() {
  const { data } = useSiteData()
  const s = data.settings
  const [params] = useSearchParams()
  const [form, setForm] = useState({
    full_name: '',
    mobile: '',
    email: '',
    treatment_type: params.get('treatment') ?? '',
    preferred_doctor: '',
    preferred_date: '',
    preferred_time: '',
    message: '',
    company: '', // honeypot — must remain empty
  })
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [bookingRef, setBookingRef] = useState('')

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.full_name.trim()) e.full_name = 'Full name is required'
    if (!/^[6-9]\d{9}$/.test(form.mobile.replace(/\s/g, ''))) e.mobile = 'Enter a valid 10-digit Indian mobile number'
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address'
    if (!form.treatment_type) e.treatment_type = 'Please select a consultation type'
    if (!form.preferred_date) e.preferred_date = 'Preferred date is required'
    if (!consent) e.consent = 'Please confirm you agree to share your details'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    setStatus('loading')
    const res = await submitAppointment(form)
    if (res.ok) {
      setBookingRef(res.bookingRef ?? '')
      setStatus('success')
    } else {
      setStatus('error')
      setErrorMsg(res.error ?? 'Something went wrong. Please try again.')
    }
  }

  const waNumber = s?.whatsapp?.replace(/\D/g, '')
  const waMessage = encodeURIComponent(
    `Appointment Enquiry — Vedic Skin Aesthetics\nName: ${form.full_name || '-'}\nMobile: ${form.mobile || '-'}\nEmail: ${form.email || '-'}\nConsultation: ${form.treatment_type || '-'}\nPreferred Date: ${form.preferred_date || '-'}\nPreferred Time: ${form.preferred_time || '-'}\nMessage: ${form.message || '-'}`,
  )

  const treatmentOptions = ['General Consultation', 'Skin Care Consultation', 'Hair & Scalp Consultation', 'Trichology Consultation', 'Nutrition Consultation', 'Cosmetology Consultation']
  const extraTreatments = data.treatments.map((t) => t.title)
  const options = Array.from(new Set([...treatmentOptions, ...extraTreatments]))

  if (status === 'success') {
    return (
      <PageShell>
        <section className="pt-16 pb-24 bg-cream">
          <div className="container-x max-w-xl text-center">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center"
            >
              <CheckCircle2 size={44} className="text-primary" />
            </motion.div>
            <h1 className="font-serif text-4xl text-dark mt-6">Enquiry Received</h1>
            {bookingRef && (
              <p className="mt-3 inline-block rounded-lg border border-gold/40 bg-white px-4 py-1.5 font-mono text-sm tracking-wider text-primary">
                Booking reference: {bookingRef}
              </p>
            )}
            <p className="mt-4 text-coal leading-relaxed">
              Thank you, {form.full_name}. Your appointment enquiry has been received. Our team will
              contact you shortly to confirm your appointment. This is an enquiry request and will be
              confirmed by the clinic.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button onClick={() => { setStatus('idle'); setForm({ ...form, preferred_date: '', preferred_time: '', message: '' }) }} className="btn-outline">Submit Another Enquiry</button>
              <Link to="/" className="btn-primary">Back to Home</Link>
            </div>
          </div>
        </section>
      </PageShell>
    )
  }

  return (
    <PageShell>
      <section className="pt-12 pb-20 md:pt-16 md:pb-24 bg-cream">
        <div className="container-x grid lg:grid-cols-5 gap-12">
          {/* Form */}
          <Reveal className="lg:col-span-3">
            <img src="/images/vedic-skin-aesthetics-logo.png" alt="Vedic Skin Aesthetics" className="h-16 w-auto mb-8" />
            <h1 className="font-serif text-fluid-display text-dark">Book Your Appointment</h1>
            <p className="mt-4 text-coal leading-relaxed">
              Share your details and our team will reach out to confirm your slot. Appointments are
              confirmed by the clinic — this form sends an enquiry request.
            </p>

            {status === 'error' && (
              <div className="mt-6 flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                <AlertCircle size={18} /> {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="card mt-10 p-6 md:p-9 space-y-5" noValidate>
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="label-field">Full Name *</label>
                  <input name="full_name" className="input-field" value={form.full_name} onChange={set('full_name')} placeholder="Your full name" autoComplete="name" />
                  {errors.full_name && <p className="text-red-600 text-xs mt-1">{errors.full_name}</p>}
                </div>
                <div>
                  <label className="label-field">Mobile Number *</label>
                  <input name="mobile" className="input-field" value={form.mobile} onChange={set('mobile')} placeholder="10-digit mobile" inputMode="numeric" maxLength={10} autoComplete="tel" />
                  {errors.mobile && <p className="text-red-600 text-xs mt-1">{errors.mobile}</p>}
                </div>
              </div>
              <div>
                <label className="label-field">Email Address</label>
                <input name="email" type="email" className="input-field" value={form.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" />
                {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email}</p>}
              </div>
              <div>
                <label className="label-field">Treatment / Consultation Type *</label>
                <select name="treatment_type" className="input-field" value={form.treatment_type} onChange={set('treatment_type')}>
                  <option value="">Select…</option>
                  {options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
                {errors.treatment_type && <p className="text-red-600 text-xs mt-1">{errors.treatment_type}</p>}
              </div>
              <div>
                <label className="label-field">Preferred Doctor <span className="text-muted font-normal">(optional)</span></label>
                <select name="preferred_doctor" className="input-field" value={form.preferred_doctor} onChange={set('preferred_doctor')}>
                  <option value="">No preference</option>
                  {data.doctor?.name && <option value={data.doctor.name}>{data.doctor.name}</option>}
                  {data.team.map((m) => <option key={m.id} value={m.name}>{m.name}{m.designation ? ` — ${m.designation}` : ''}</option>)}
                </select>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="label-field">Preferred Date *</label>
                  <input name="preferred_date" type="date" className="input-field" value={form.preferred_date} onChange={set('preferred_date')} min={new Date().toISOString().split('T')[0]} autoComplete="off" />
                  {errors.preferred_date && <p className="text-red-600 text-xs mt-1">{errors.preferred_date}</p>}
                </div>
                <div>
                  <label className="label-field">Preferred Time</label>
                  <select name="preferred_time" className="input-field" value={form.preferred_time} onChange={set('preferred_time')}>
                    <option value="">Any time</option>
                    {timeSlots.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label-field">Additional Message</label>
                <textarea name="message" rows={4} className="input-field" value={form.message} onChange={set('message')} placeholder="Tell us about your concern…" />
              </div>
              {/* Honeypot — hidden from humans, bots fill it and get silently discarded */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="company">Company</label>
                <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" value={form.company} onChange={set('company')} />
              </div>
              <label className="flex items-start gap-3 text-sm text-coal cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-primary"
                />
                <span>
                  I agree to share my details with Vedic Skin Aesthetics so the clinic can contact me
                  about this appointment enquiry. <span className="text-red-600">*</span>
                </span>
              </label>
              {errors.consent && <p className="text-red-600 text-xs">{errors.consent}</p>}
              <button type="submit" disabled={status === 'loading'} className="btn-primary w-full sm:w-auto disabled:opacity-60">
                {status === 'loading' ? 'Sending…' : 'Request Appointment'}
              </button>
              <p className="text-xs text-muted leading-relaxed">
                By submitting, you agree to our privacy policy. Your enquiry will be reviewed and
                confirmed by the clinic team — it is not an instantly confirmed appointment.
              </p>
            </form>
          </Reveal>

          {/* Side info */}
          <Reveal delay={0.15} className="lg:col-span-2">
            <div className="card p-8 md:p-10 space-y-8 lg:sticky lg:top-32">
              <div>
                <h3 className="font-serif text-2xl text-dark">Quick Options</h3>
                {waNumber && (
                  <a
                    href={`https://wa.me/${waNumber}?text=${waMessage}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-gold w-full mt-5"
                  >
                    <MessageCircle size={16} /> WhatsApp Appointment
                  </a>
                )}
                {s?.phone && (
                  <a href={`tel:${s.phone}`} className="btn-outline w-full mt-3">
                    <Phone size={16} /> Call Now — {s.phone}
                  </a>
                )}
              </div>
              <div className="border-t border-gold/20 pt-6">
                <h4 className="text-xs tracking-widest uppercase text-coal flex items-center gap-2">
                  <Clock size={14} className="text-primary" /> Clinic Hours
                </h4>
                <p className="mt-3 text-sm text-coal whitespace-pre-line">{s?.timings ?? '—'}</p>
              </div>
              <div className="border-t border-gold/20 pt-6">
                <h4 className="text-xs tracking-widest uppercase text-coal">Visit Us</h4>
                <p className="mt-3 text-sm text-coal">{s?.address}</p>
                {s?.maps_url && (
                  <a href={s.maps_url} target="_blank" rel="noreferrer" className="text-sm text-primary underline mt-2 inline-block">Get Directions</a>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </PageShell>
  )
}
