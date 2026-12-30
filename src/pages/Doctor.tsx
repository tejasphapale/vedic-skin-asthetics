import { PageShell } from '../layouts/PageShell'
import { Reveal } from '../components/Reveal'
import { Link } from 'react-router-dom'
import { GraduationCap, Stethoscope, Heart, CalendarCheck } from 'lucide-react'
import { useSiteData } from '../context/SiteDataContext'

export default function Doctor() {
  const { data } = useSiteData()
  const d = data.doctor

  if (!d) {
    return (
      <PageShell>
        <section className="section-padding pt-24 text-center">
          <h1 className="font-serif text-4xl text-dark">Consultant profile coming soon</h1>
        </section>
      </PageShell>
    )
  }

  return (
    <PageShell>
      <section className="pt-12 pb-16 md:pt-16 md:pb-20 bg-cream">
        <div className="container-x grid md:grid-cols-2 gap-16 items-start">
          <Reveal>
            <div className="relative w-full max-w-[360px] mx-auto md:mx-0">
              <div className="absolute -inset-3 border border-gold/40 -translate-x-3 translate-y-3 rounded-[1.5rem]" />
              <img src="/images/dr_samiksha_website_portrait_4x5.jpg" alt={d.name} className="relative w-full aspect-[4/5] object-cover object-[center_25%] rounded-[1.5rem] shadow-lg" />
              <div className="absolute bottom-0 inset-x-0 bg-dark/85 backdrop-blur-sm text-cream p-6 rounded-b-3xl">
                <h2 className="font-serif text-3xl">{d.name}</h2>
                <p className="text-gold text-xs tracking-widest uppercase mt-1">Lead Consultant</p>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <p className="eyebrow mb-4">About Your Consultant</p>
              <h1 className="font-serif text-fluid-display text-dark">{d.name}</h1>
              <div className="flex flex-wrap gap-2 mt-5">
                {d.credentials.map((c) => (
                  <span key={c} className="text-[11px] tracking-[0.18em] uppercase bg-white border border-gold/40 text-dark px-4 py-1.5 rounded-full">{c}</span>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mt-8 text-coal leading-relaxed text-lg">{d.bio}</p>
            </Reveal>

            <Reveal delay={0.15}>
              <h3 className="font-serif text-2xl text-dark mt-12 mb-5">Areas of Expertise</h3>
              <ul className="grid sm:grid-cols-2 gap-3">
                {d.expertise.map((e) => (
                  <li key={e} className="flex items-start gap-3 text-coal">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                    {e}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="card p-8 md:p-10">
                <h3 className="font-serif text-2xl text-dark flex items-center gap-3">
                  <Heart size={20} className="text-primary" /> Professional Philosophy
                </h3>
                <p className="mt-4 text-coal leading-relaxed italic font-serif text-lg">“{d.philosophy}”</p>
              </div>
            </Reveal>

            <Reveal delay={0.25}>
              <div className="mt-8 grid sm:grid-cols-2 gap-4">
                <div className="card p-6">
                  <GraduationCap size={22} className="text-primary" />
                  <p className="text-sm text-coal mt-3">{d.credentials.join(' · ')}</p>
                </div>
                <div className="card p-6">
                  <Stethoscope size={22} className="text-primary" />
                  <p className="text-sm text-coal mt-3">{d.experience_text}</p>
                </div>
              </div>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link to="/appointment" className="btn-primary">Book Consultation</Link>
                <Link to="/contact" className="btn-outline">Contact Clinic</Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* CTA strip */}
      <section className="bg-primary text-cream">
        <div className="container-x py-14 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <CalendarCheck size={30} className="text-gold" />
            <p className="font-serif text-2xl">Ready for your consultation?</p>
          </div>
          <Link to="/appointment" className="btn-gold">Book Appointment</Link>
        </div>
      </section>
    </PageShell>
  )
}
