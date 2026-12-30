import { PageShell } from '../layouts/PageShell'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { useSiteData } from '../context/SiteDataContext'
import { Star } from 'lucide-react'

export default function Reviews() {
  const { data } = useSiteData()
  const reviews = data.testimonials.filter((t) => t.published)

  return (
    <PageShell>
      <section className="pt-12 pb-16 md:pt-16 bg-cream">
        <div className="container-x text-center">
          <Reveal>
            <p className="eyebrow mb-4">Testimonials</p>
            <h1 className="font-serif text-fluid-display text-dark">Client Reviews</h1>
            <p className="mt-5 text-coal max-w-2xl mx-auto">Kind words from clients who trusted us with their care.</p>
          </Reveal>
        </div>
      </section>

      <section className="section-padding !pt-0 bg-white">
        <div className="container-x">
          {reviews.length === 0 ? (
            <SectionHeading title="Reviews" subtitle="Client reviews will appear here once published." />
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {reviews.map((t, i) => (
                <Reveal key={t.id} delay={(i % 3) * 0.08}>
                  <figure className="card card-lift p-8 h-full flex flex-col">
                    <div className="flex gap-1 text-gold">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <Star key={j} size={16} className={j < t.rating ? 'fill-gold' : 'text-gold/30'} />
                      ))}
                    </div>
                    <blockquote className="mt-5 text-coal leading-relaxed flex-1">“{t.review}”</blockquote>
                    <figcaption className="mt-6 flex items-center gap-4">
                      {t.image_url && <img src={t.image_url} alt={t.client_name} className="w-12 h-12 rounded-full object-cover" />}
                      <div>
                        <p className="font-medium text-dark">{t.client_name}</p>
                        {t.source && <p className="text-xs text-muted">via {t.source}</p>}
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageShell>
  )
}
