import { useState } from 'react'
import { PageShell } from '../layouts/PageShell'
import { Reveal } from '../components/Reveal'
import { useSiteData } from '../context/SiteDataContext'
import { Phone, MessageCircle, Mail, MapPin, Clock, CheckCircle2 } from 'lucide-react'
import { mapsSearchUrl, mapsEmbedUrl } from '../lib/maps'

export default function Contact() {
  const { data } = useSiteData()
  const s = data.settings
  const [sent, setSent] = useState(false)

  const waNumber = s?.whatsapp?.replace(/\D/g, '')

  return (
    <PageShell>
      <section className="pt-12 pb-16 md:pt-16 bg-cream">
        <div className="container-x text-center">
          <Reveal>
            <p className="eyebrow mb-4">Contact Us</p>
            <h1 className="font-serif text-fluid-display text-dark">We'd Love to Hear From You</h1>
          </Reveal>
        </div>
      </section>

      <section className="section-padding !pt-0 bg-white">
        <div className="container-x grid lg:grid-cols-2 gap-14">
          {/* Info cards */}
          <div className="space-y-5">
            {s?.phone && (
              <Reveal>
                <a href={`tel:${s.phone}`} className="card card-lift flex items-center gap-5 p-6 group">
                  <Phone size={22} className="text-primary" />
                  <div>
                    <p className="text-xs tracking-widest uppercase text-muted">Call Now</p>
                    <p className="font-serif text-xl text-dark group-hover:text-primary transition-colors">{s.phone}</p>
                  </div>
                </a>
              </Reveal>
            )}
            {waNumber && (
              <Reveal delay={0.05}>
                <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noreferrer" className="card card-lift flex items-center gap-5 p-6 group">
                  <MessageCircle size={22} className="text-primary" />
                  <div>
                    <p className="text-xs tracking-widest uppercase text-muted">WhatsApp</p>
                    <p className="font-serif text-xl text-dark group-hover:text-primary transition-colors">Chat with us</p>
                  </div>
                </a>
              </Reveal>
            )}
            {s?.email && (
              <Reveal delay={0.1}>
                <a href={`mailto:${s.email}`} className="card card-lift flex items-center gap-5 p-6 group">
                  <Mail size={22} className="text-primary" />
                  <div>
                    <p className="text-xs tracking-widest uppercase text-muted">Email</p>
                    <p className="font-serif text-xl text-dark group-hover:text-primary transition-colors break-all">{s.email}</p>
                  </div>
                </a>
              </Reveal>
            )}
            <Reveal delay={0.15}>
              <div className="card flex items-start gap-5 p-6">
                <MapPin size={22} className="text-primary mt-1" />
                <div>
                  <p className="text-xs tracking-widest uppercase text-muted">Address</p>
                  <a
                    href={mapsSearchUrl(s?.address ?? '')}
                    target="_blank"
                    rel="noreferrer"
                    className="font-serif text-xl text-dark hover:text-primary transition-colors whitespace-pre-line"
                  >
                    {s?.address}
                  </a>
                  {s?.maps_url && (
                    <a href={s.maps_url} target="_blank" rel="noreferrer" className="text-sm text-primary underline mt-2 inline-block">Get Directions</a>
                  )}
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="card flex items-start gap-5 p-6">
                <Clock size={22} className="text-primary mt-1" />
                <div>
                  <p className="text-xs tracking-widest uppercase text-muted">Operating Hours</p>
                  <p className="text-dark whitespace-pre-line mt-1">{s?.timings ?? '—'}</p>
                </div>
              </div>
            </Reveal>

            {/* Map */}
            {(s?.maps_url || s?.address) && (
              <Reveal delay={0.25}>
                <div className="card overflow-hidden">
                  <iframe
                    title="Clinic location"
                    src={mapsEmbedUrl(s.maps_url, s?.address)}
                    className="w-full h-64"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </Reveal>
            )}
          </div>

          {/* Form */}
          <Reveal delay={0.1}>
            <div className="card p-8 md:p-10">
              <h2 className="font-serif text-3xl text-dark">Send Us a Message</h2>
              {sent ? (
                <div className="mt-10 text-center py-10">
                  <CheckCircle2 size={48} className="mx-auto text-primary" />
                  <p className="mt-4 text-coal">Thank you for reaching out. We'll get back to you soon.</p>
                </div>
              ) : (
                <form
                  className="mt-8 space-y-5"
                  onSubmit={(e) => { e.preventDefault(); setSent(true) }}
                >
                  <div>
                    <label className="label-field">Name *</label>
                    <input required name="name" autoComplete="name" className="input-field" placeholder="Your name" />
                  </div>
                  <div>
                    <label className="label-field">Mobile *</label>
                    <input required name="mobile" autoComplete="tel" className="input-field" placeholder="10-digit mobile" inputMode="numeric" />
                  </div>
                  <div>
                    <label className="label-field">Email</label>
                    <input name="email" type="email" autoComplete="email" className="input-field" placeholder="you@example.com" />
                  </div>
                  <div>
                    <label className="label-field">Message *</label>
                    <textarea required name="message" rows={5} className="input-field" placeholder="How can we help?" />
                  </div>
                  <button type="submit" className="btn-primary w-full">Send Message</button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </PageShell>
  )
}
