import { PageShell } from '../layouts/PageShell'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { useSiteData } from '../context/SiteDataContext'

export default function Awards() {
  const { data } = useSiteData()
  const awards = data.awards.filter((a) => a.published)

  return (
    <PageShell>
      <section className="pt-40 pb-20 bg-cream">
        <div className="container-x text-center">
          <Reveal>
            <p className="eyebrow mb-4">Recognition</p>
            <h1 className="font-serif text-5xl md:text-6xl text-dark">Awards & Achievements</h1>
          </Reveal>
        </div>
      </section>

      <section className="section-padding !pt-0 bg-white">
        <div className="container-x">
          {awards.length === 0 ? (
            <Reveal>
              <SectionHeading
                title="Milestones & Recognition"
                subtitle="Verified awards, certificates and professional achievements will be showcased here as they are published."
              />
            </Reveal>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {awards.map((a, i) => (
                <Reveal key={a.id} delay={(i % 3) * 0.08}>
                  <div className="card p-8 h-full">
                    {a.year && <p className="text-xs tracking-widest uppercase text-bronze">{a.year}</p>}
                    <h3 className="font-serif text-2xl text-dark mt-2">{a.title}</h3>
                    {a.description && <p className="text-sm text-coal mt-3 leading-relaxed">{a.description}</p>}
                    {a.image_url && <img src={a.image_url} alt={a.title} className="mt-5 w-full h-40 object-cover" />}
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageShell>
  )
}
