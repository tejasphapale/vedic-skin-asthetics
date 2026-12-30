import { Link, Navigate, useParams } from 'react-router-dom'
import { PageShell } from '../layouts/PageShell'
import { Reveal } from '../components/Reveal'
import { useSiteData } from '../context/SiteDataContext'

export default function TreatmentDetail() {
  const { slug } = useParams()
  const { data } = useSiteData()
  const t = data.treatments.find((x) => x.slug === slug)

  if (!t) return <Navigate to="/treatments" replace />

  const related = data.treatments.filter((x) => x.category === t.category && x.id !== t.id).slice(0, 3)

  return (
    <PageShell>
      <section className="pt-12 pb-14 md:pt-16 bg-cream">
        <div className="container-x">
          <Reveal>
            <Link to="/treatments" className="text-xs tracking-widest uppercase text-primary hover:text-dark">← All Treatments</Link>
            <div className="mt-8 grid md:grid-cols-2 gap-12 items-center">
              <img src={t.image_url} alt={t.title} className="w-full aspect-[4/3] object-cover rounded-3xl" />
              <div>
                <p className="eyebrow">{t.category.replace('-', ' & ')}</p>
                <h1 className="font-serif text-4xl md:text-5xl text-dark mt-3 leading-tight">{t.title}</h1>
                <p className="mt-6 text-coal leading-relaxed">{t.description}</p>
                {data.settings?.show_price_list && t.price && (
                  <p className="mt-5 text-lg font-medium text-primary">{t.price}</p>
                )}
                <Link
                  to={`/appointment?treatment=${encodeURIComponent(t.title)}`}
                  className="btn-primary mt-8"
                >
                  Book Consultation
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-padding bg-white">
          <div className="container-x">
            <h2 className="font-serif text-3xl text-dark text-center">Related Treatments</h2>
            <div className="mt-10 grid sm:grid-cols-3 gap-6">
              {related.map((r) => (
                <Link key={r.id} to={`/treatments/${r.slug}`} className="group card card-lift overflow-hidden">
                  <img src={r.image_url} alt={r.title} className="w-full aspect-[16/10] object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="p-5">
                    <h3 className="font-serif text-lg text-dark group-hover:text-primary">{r.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </PageShell>
  )
}
