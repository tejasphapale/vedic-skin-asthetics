import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PageShell } from '../layouts/PageShell'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { useSiteData } from '../context/SiteDataContext'
import type { TreatmentCategory } from '../types'

const cats: { key: TreatmentCategory | 'all'; label: string }[] = [
  { key: 'all', label: 'All Treatments' },
  { key: 'skin', label: 'Skin Care' },
  { key: 'hair', label: 'Hair Care' },
  { key: 'cosmetology', label: 'Cosmetology' },
  { key: 'nutrition', label: 'Nutrition & Wellness' },
]

const catLabel = (k: TreatmentCategory) => cats.find((c) => c.key === k)?.label ?? k

export default function Treatments() {
  const { data } = useSiteData()
  const s = data.settings
  const [params, setParams] = useSearchParams()
  const paramCategory = params.get('category')
  const active: TreatmentCategory | 'all' = cats.some((c) => c.key === paramCategory)
    ? (paramCategory as TreatmentCategory | 'all')
    : 'all'
  const setActive = (key: TreatmentCategory | 'all') =>
    setParams(key === 'all' ? {} : { category: key })

  const list = useMemo(
    () => data.treatments.filter((t) => active === 'all' || t.category === active),
    [data.treatments, active],
  )

  return (
    <PageShell>
      <section className="pt-40 pb-16 bg-cream">
        <div className="container-x text-center">
          <Reveal>
            <p className="eyebrow mb-4">Our Services</p>
            <h1 className="font-serif text-5xl md:text-6xl text-dark leading-tight">Treatments & Services</h1>
            <div className="hairline mt-6" />
            <p className="mt-6 text-coal max-w-2xl mx-auto leading-relaxed">
              Personalised care across skin, hair, cosmetology and nutrition — every plan tailored to you.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="pb-24 bg-white">
        <div className="container-x">
          <Reveal className="flex flex-wrap justify-center gap-3 mb-14">
            {cats.map((c) => (
              <button
                key={c.key}
                onClick={() => setActive(c.key)}
                className={`relative px-6 py-2.5 text-xs tracking-[0.18em] uppercase rounded-full border transition-colors duration-300 ${
                  active === c.key
                    ? 'text-white border-transparent'
                    : 'border-gold/50 text-coal hover:border-primary hover:text-primary bg-white'
                }`}
              >
                {active === c.key && (
                  <motion.span
                    layoutId="treatment-filter-pill"
                    className="absolute inset-0 bg-primary rounded-full shadow-lg"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{c.label}</span>
              </button>
            ))}
          </Reveal>

          {list.length === 0 ? (
            <p className="text-center text-muted">No treatments in this category yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {list.map((t, i) => (
                <Reveal key={t.id} delay={(i % 3) * 0.08}>
                  <div className="group card card-lift overflow-hidden h-full flex flex-col">
                    <Link to={`/treatments/${t.slug}`} className="block flex-1">
                      <div className="overflow-hidden aspect-[16/10]">
                        <img src={t.image_url} alt={t.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      </div>
                      <div className="p-7">
                        <p className="text-[11px] tracking-widest uppercase text-bronze">{catLabel(t.category)}</p>
                        <h3 className="font-serif text-2xl text-dark mt-2 group-hover:text-primary transition-colors">{t.title}</h3>
                        <p className="text-sm text-coal mt-3 leading-relaxed line-clamp-3">{t.description}</p>
                        {s?.show_price_list && t.price && (
                          <p className="mt-4 text-sm font-medium text-primary">{t.price}</p>
                        )}
                      </div>
                    </Link>
                    <div className="px-7 pb-7 pt-1 mt-auto flex items-center justify-between">
                      <Link
                        to={`/treatments/${t.slug}`}
                        className="text-xs tracking-widest uppercase text-primary font-medium hover:text-dark transition-colors"
                      >
                        Learn More →
                      </Link>
                      <Link
                        to={`/appointment?treatment=${encodeURIComponent(t.title)}`}
                        className="text-xs tracking-widest uppercase border border-primary text-primary px-5 py-2 rounded-full hover:bg-primary hover:text-white transition-colors"
                      >
                        Book Consultation
                      </Link>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}

          <Reveal className="text-center mt-16">
            <SectionHeading title="Not sure where to begin?" subtitle="Book a consultation and we'll guide you to the right care." />
            <Link to="/appointment" className="btn-primary mt-8">Book Your Appointment</Link>
          </Reveal>
        </div>
      </section>
    </PageShell>
  )
}
