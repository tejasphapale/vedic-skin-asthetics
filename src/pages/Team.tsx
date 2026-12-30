import { PageShell } from '../layouts/PageShell'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { useSiteData } from '../context/SiteDataContext'
import { Link } from 'react-router-dom'

export default function Team() {
  const { data } = useSiteData()

  return (
    <PageShell>
      <section className="pt-12 pb-16 md:pt-16 bg-cream">
        <div className="container-x text-center">
          <Reveal>
            <p className="eyebrow mb-4">Our Team</p>
            <h1 className="font-serif text-fluid-display text-dark">Meet the People Behind Your Care</h1>
            <p className="mt-5 text-coal max-w-2xl mx-auto leading-relaxed">
              A small, dedicated team focused on personalised attention and professional guidance.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section-padding !pt-0 bg-white">
        <div className="container-x grid sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {data.team.map((m, i) => (
            <Reveal key={m.id} delay={(i % 3) * 0.1}>
              <div className="group card card-lift overflow-hidden">
                <div className="overflow-hidden aspect-[4/5]">
                  <img src={m.photo_url} alt={m.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                </div>
                <div className="p-7">
                  <h3 className="font-serif text-2xl text-dark">{m.name}</h3>
                  <p className="text-xs tracking-widest uppercase text-primary mt-1">{m.designation}</p>
                  <p className="text-sm text-coal mt-2">{m.qualification}</p>
                  <p className="text-sm text-coal mt-4 leading-relaxed">{m.bio}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="text-center mt-16">
          <SectionHeading title="Want to meet us in person?" />
          <Link to="/appointment" className="btn-primary mt-6">Book an Appointment</Link>
        </Reveal>
      </section>
    </PageShell>
  )
}
