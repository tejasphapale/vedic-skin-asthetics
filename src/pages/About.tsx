import { PageShell } from '../layouts/PageShell'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { useSiteData } from '../context/SiteDataContext'
import { Link } from 'react-router-dom'

export default function About() {
  const { data } = useSiteData()
  const s = data.settings
  const images = data.gallery.length ? data.gallery : []

  return (
    <PageShell>
      {/* Page header */}
      <section className="relative pt-12 pb-16 md:pt-16 bg-cream">
        <div className="container-x text-center">
          <Reveal>
            <p className="eyebrow mb-4">About Us</p>
            <h1 className="font-serif text-fluid-display text-dark">{s?.clinic_name ?? 'Vedic Skin Aesthetics'}</h1>
            <p className="mt-5 text-coal max-w-2xl mx-auto leading-relaxed">
              A professional skin aesthetics, cosmetology, trichology and nutrition clinic built on
              personalised, honest client care.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Intro */}
      <section className="section-padding !pt-10 bg-white">
        <div className="container-x grid md:grid-cols-2 gap-14 items-center">
          <Reveal>
            <div className="overflow-hidden rounded-3xl">
              <img src={images[0]?.image_url} alt="Clinic" className="w-full h-[380px] md:h-[440px] object-cover" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="font-serif text-3xl md:text-4xl text-dark leading-tight">Our Vision</h2>
            <p className="mt-6 text-coal leading-relaxed">
              {s?.clinic_name ?? 'Vedic Skin Aesthetics'} exists to make skin, hair and wellness care
              feel personal again. We combine professional cosmetology, trichology and nutrition
              guidance into one calm, client-focused experience.
            </p>
            <p className="mt-4 text-coal leading-relaxed">
              Our philosophy is simple: understand first, recommend second. Every skin is different,
              every concern has context, and every plan should be built around the person in the chair
              — not a template.
            </p>
            <ul className="mt-8 space-y-3 text-coal">
              {['Personalised skin and hair wellness', 'Evidence-aware, honest guidance', 'Nutrition as part of beauty care', 'Unhurried, individual attention'].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-gold" /> {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Philosophy */}
      <section className="section-padding bg-dark text-cream">
        <div className="container-x grid md:grid-cols-3 gap-10">
          {[
            { title: 'Skin Wellness', text: 'Thoughtful skincare rooted in understanding your skin barrier, concerns and daily environment.' },
            { title: 'Hair & Scalp Care', text: 'Trichology-informed guidance for healthier hair and a balanced scalp.' },
            { title: 'Inside-Out Care', text: 'Nutrition and lifestyle habits that visibly support how your skin and hair look and feel.' },
          ].map((c, i) => (
            <Reveal key={c.title} delay={i * 0.1}>
              <div className="border-t border-cream/20 pt-8">
                <h3 className="font-serif text-2xl text-gold">{c.title}</h3>
                <p className="mt-4 text-cream/70 leading-relaxed">{c.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Gallery strip */}
      {images.length > 1 && (
        <section className="section-padding bg-cream">
          <div className="container-x">
            <SectionHeading title="Life at the Clinic" />
            <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
              {images.slice(0, 4).map((g) => (
                <img key={g.id} src={g.image_url} alt={g.title} className="w-full h-48 md:h-64 object-cover hover:scale-[1.03] transition-transform duration-700" />
              ))}
            </div>
            <div className="text-center mt-12">
              <Link to="/appointment" className="btn-primary">Book a Visit</Link>
            </div>
          </div>
        </section>
      )}
    </PageShell>
  )
}
