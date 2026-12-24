import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowRight,
  ArrowDown,
  Sparkles,
  Leaf,
  HeartHandshake,
  Award,
  CalendarCheck,
  Stethoscope,
  ClipboardList,
  Route,
  Star,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react'
import { PageShell } from '../layouts/PageShell'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { useSiteData } from '../context/SiteDataContext'
import { OPEN_CHAT_EVENT } from '../components/Chatbot'
import type { TreatmentCategory } from '../types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

const categories: { key: TreatmentCategory; label: string; blurb: string; icon: typeof Sparkles }[] = [
  { key: 'skin', label: 'Skin Care', blurb: 'In-depth skin assessment, personalised routines and dermatologist-grade guidance.', icon: Sparkles },
  { key: 'hair', label: 'Hair & Trichology', blurb: 'Scalp analysis, shedding evaluation and hair wellness rooted in trichology.', icon: Leaf },
  { key: 'cosmetology', label: 'Cosmetology', blurb: 'Professional cosmetic care designed to enhance — never mask — your natural features.', icon: HeartHandshake },
  { key: 'nutrition', label: 'Nutrition & Wellness', blurb: 'The skin-gut connection, understood. Nutrition plans that show on your face.', icon: Award },
]

const steps = [
  {
    icon: CalendarCheck,
    title: 'Book a Consultation',
    text: 'Choose a time that suits you. Every first visit begins with a relaxed, unhurried conversation about your concerns.',
  },
  {
    icon: ClipboardList,
    title: 'Personal Assessment',
    text: 'We analyse your skin, hair, lifestyle and history — no templates, no rushed verdicts.',
  },
  {
    icon: Route,
    title: 'Your Care Plan',
    text: 'A clear, honest roadmap with realistic expectations and guidance you can actually follow.',
  },
  {
    icon: Stethoscope,
    title: 'Ongoing Support',
    text: 'Follow-ups, adjustments and progress reviews keep your care evolving with you.',
  },
]

const whyUs = [
  { icon: HeartHandshake, title: 'Personalised Consultation', text: 'Every visit begins with understanding you — your skin, hair, lifestyle and goals.' },
  { icon: Sparkles, title: 'Individual Attention', text: 'Unhurried, one-on-one care with recommendations built around you.' },
  { icon: Leaf, title: 'Skin & Hair Wellness', text: 'A holistic view connecting skincare, hair health and everyday habits.' },
  { icon: Award, title: 'Professional Guidance', text: 'Qualified expertise across cosmetology, trichology and nutrition.' },
  { icon: CalendarCheck, title: 'Client-Focused Care', text: 'Flexible appointment scheduling and clear, honest communication.' },
]

export default function Home() {
  const { data } = useSiteData()
  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 90])
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 50])
  const heroFade = useTransform(scrollYProgress, [0.45, 0.95], [1, 0])
  const s = data.settings
  const featured = data.treatments.slice(0, 4)
  const testimonials = data.testimonials.slice(0, 3)
  const gallery = data.gallery.slice(0, 4)
  const activeOffers = data.offers.filter((o) => o.published)

  return (
    <PageShell>
      {/* ============ HERO ============ */}
      <section ref={heroRef} className="relative overflow-hidden bg-cream">
        {/* ambient glows */}
        <div
          className="absolute -top-40 -right-40 w-[560px] h-[560px] rounded-full opacity-40 blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, #B89450 0%, transparent 65%)' }}
        />
        <div
          className="absolute -bottom-40 -left-40 w-[480px] h-[480px] rounded-full opacity-30 blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, #1E4D3B 0%, transparent 65%)' }}
        />

        <div className="container-x relative grid lg:grid-cols-2 gap-14 items-center min-h-[100svh] pt-32 pb-20 md:pt-36 md:pb-24">
          {/* Copy */}
          <motion.div style={{ y: copyY, opacity: heroFade }}>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease }}
              className="flex items-center gap-4 mb-7"
            >
              <span className="h-px w-12 bg-gold" />
              <p className="eyebrow">Vedic Skin Aesthetics</p>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.1, ease }}
              className="font-serif text-5xl sm:text-6xl xl:text-[4.4rem] text-dark leading-[1.06] tracking-tight text-balance"
            >
              Reveal Your Natural Beauty.
              <span className="block italic text-gradient-gold mt-2">
                Rediscover Your Confidence.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.3, ease }}
              className="mt-7 text-dark text-lg font-medium max-w-xl leading-relaxed text-pretty"
            >
              Personalised skin, hair and wellness care — led by a qualified
              cosmetologist, trichologist and nutritionist. No templates.
              No pressure. Just honest, individual care.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.45, ease }}
              className="mt-10 flex flex-wrap gap-4"
            >
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT))}
                className="btn-primary"
              >
                Book Your Consultation <MessageCircle size={16} />
              </button>
              <Link to="/treatments" className="btn-outline">
                Explore Our Care
              </Link>
            </motion.div>

            {/* Trust strip — rating + credentials in one clean row */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6, ease }}
              className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3"
            >
              {data.testimonials.length > 0 && (
                <Link to="/reviews" className="group flex items-center gap-2.5">
                  <div className="flex gap-0.5 text-gold">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={14} className="fill-gold" />
                    ))}
                  </div>
                  <span className="font-serif text-xl text-dark leading-none">
                    {(
                      data.testimonials.reduce((sum, t) => sum + t.rating, 0) /
                      data.testimonials.length
                    ).toFixed(1)}
                  </span>
                  <span className="text-[10px] tracking-[0.22em] uppercase text-dark font-semibold group-hover:text-primary transition-colors">
                    Client Rating
                  </span>
                </Link>
              )}
              {(data.doctor?.credentials?.length ?? 0) > 0 && (
                <>
                  {data.testimonials.length > 0 && (
                    <span className="hidden sm:block h-5 w-px bg-gold/50" />
                  )}
                  <p className="text-[10px] tracking-[0.22em] uppercase text-dark font-semibold leading-relaxed">
                    {data.doctor!.credentials.slice(0, 4).join('  ·  ')}
                  </p>
                </>
              )}
            </motion.div>
          </motion.div>

          {/* Visual composition */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.35, ease }}
            className="relative hidden sm:block"
          >
            <motion.div style={{ y: visualY }} className="relative max-w-lg mx-auto">
              {/* offset frame */}
              <div className="absolute -inset-3 border border-gold/40 rounded-[2rem] translate-x-5 translate-y-5" />
              {/* main image */}
              <div className="relative rounded-[2rem] overflow-hidden aspect-[4/5] shadow-2xl">
                <img
                  src={data.doctor?.photo_url || data.gallery[0]?.image_url}
                  alt={data.doctor?.name ?? 'Vedic Skin Aesthetics'}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark/40 via-transparent to-transparent" />
              </div>
              {/* secondary image */}
              <div className="absolute -bottom-10 -left-10 w-44 h-56 rounded-3xl overflow-hidden border-4 border-cream shadow-xl animate-float-slow">
                <img
                  src={data.gallery[1]?.image_url || data.treatments[0]?.image_url}
                  alt="Treatment"
                  className="w-full h-full object-cover"
                />
              </div>
              {/* floating badge */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 0.8, ease }}
                className="absolute -top-6 -right-4 card px-5 py-4 flex items-center gap-3 animate-float"
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Award size={18} />
                </div>
                <div>
                  <p className="font-serif text-dark text-lg leading-none">Expert Care</p>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-bronze font-medium mt-1">
                    Skin · Hair · Wellness
                  </p>
                </div>
              </motion.div>
              {/* rating chip */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1, duration: 0.8, ease }}
                className="absolute top-8 -left-8 card px-4 py-3 flex items-center gap-2 shadow-lg animate-float-slow"
              >
                <div className="flex gap-0.5 text-gold">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={12} className="fill-gold" />
                  ))}
                </div>
                <span className="text-[11px] font-medium text-coal">Client Trusted</span>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

        <motion.a
          href="#welcome"
          aria-label="Scroll down"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 1 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-muted hover:text-primary transition-colors"
        >
          <motion.span
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            className="block"
          >
            <ArrowDown size={22} />
          </motion.span>
        </motion.a>
      </section>

      {/* ============ MARQUEE ============ */}
      <div className="bg-dark border-y border-gold/20 py-5 overflow-hidden">
        <div className="flex w-max animate-marquee gap-0">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center shrink-0">
              {[...categories.map((c) => c.label), ...(data.doctor?.credentials ?? [])].map((item, i) => (
                <span key={`${copy}-${i}`} className="flex items-center">
                  <span className="px-8 text-cream/85 text-sm tracking-[0.25em] uppercase whitespace-nowrap font-medium">
                    {item}
                  </span>
                  <span className="text-gold text-xs">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ============ ANNOUNCEMENT ============ */}
      {(s?.announcement || activeOffers.length > 0) && (
        <section className="bg-primary text-cream py-4 text-center text-sm tracking-wide">
          <div className="container-x flex items-center justify-center gap-3">
            <Sparkles size={15} className="text-gold shrink-0" />
            <span>{s?.announcement || activeOffers[0]?.title}</span>
          </div>
        </section>
      )}

      {/* ============ WELCOME ============ */}
      <section id="welcome" className="section-padding bg-cream scroll-mt-20">
        <div className="container-x grid md:grid-cols-2 gap-16 items-center">
          <Reveal className="relative">
            <div className="grid grid-cols-2 gap-4">
              <img
                src={data.doctor?.photo_url || data.gallery[0]?.image_url}
                alt="Inside Vedic Skin Aesthetics"
                className="w-full h-72 md:h-80 object-cover rounded-3xl"
                loading="lazy"
              />
              <img
                src={data.gallery[1]?.image_url || data.gallery[0]?.image_url}
                alt="Clinic ambience"
                className="w-full h-72 md:h-80 object-cover rounded-3xl mt-10"
                loading="lazy"
              />
            </div>
            <div className="absolute -bottom-8 -left-4 md:-left-8 bg-dark text-cream px-7 py-6 max-w-[240px] rounded-2xl shadow-xl">
              <p className="font-serif text-3xl text-gold leading-none">4</p>
              <p className="text-[11px] tracking-[0.25em] uppercase mt-2 text-cream/80">
                Specialties under one roof
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="eyebrow mb-4">Welcome</p>
            <h2 className="font-serif text-4xl md:text-5xl text-dark leading-[1.15]">
              A clinic built on the belief that
              <span className="italic text-primary"> every concern has a story.</span>
            </h2>
            <p className="mt-6 text-coal leading-relaxed">
              Vedic Skin Aesthetics is a professional skin aesthetics, cosmetology,
              trichology and nutrition clinic dedicated to personalised client care.
              We listen first — then we prescribe.
            </p>
            <p className="mt-4 text-coal leading-relaxed">
              From detailed consultations to tailored skincare, hair and nutrition
              guidance, our approach is holistic, honest and centred entirely on
              your natural beauty.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link to="/about" className="btn-primary">
                Our Story <ArrowRight size={16} />
              </Link>
              <div className="flex items-center gap-2 text-sm text-coal">
                <Star size={15} className="text-gold fill-gold" />
                Led by qualified specialists
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ CATEGORIES ============ */}
      <section className="section-padding bg-white">
        <div className="container-x">
          <SectionHeading
            eyebrow="What We Offer"
            title="Four Pillars of Personalised Care"
            subtitle="Skin, hair, cosmetics and nutrition — understood together, because they were never separate to begin with."
          />
          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((c, i) => {
              const img = data.treatments.find((t) => t.category === c.key)?.image_url
              return (
                <Reveal key={c.key} delay={i * 0.08} className="h-full">
                  <Link
                    to={`/treatments?category=${c.key}`}
                    className="group relative flex flex-col justify-end overflow-hidden rounded-3xl h-[400px] card-lift"
                  >
                    {img ? (
                      <>
                        <img
                          src={img}
                          alt={c.label}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/60 to-dark/15 transition-opacity duration-500 group-hover:via-dark/70" />
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-primary via-[#2A5240] to-dark" />
                    )}
                    <div className="relative p-7 flex flex-col h-full">
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-xl bg-white/10 backdrop-blur border border-white/25 flex items-center justify-center text-gold">
                          <c.icon size={18} />
                        </div>
                        <span className="font-serif text-2xl text-white/30 leading-none">0{i + 1}</span>
                      </div>
                      <div className="mt-auto">
                        <h3 className="font-serif text-2xl text-cream leading-snug">
                          {c.label}
                        </h3>
                        <p className="text-sm text-cream/75 mt-2 leading-relaxed line-clamp-3">
                          {c.blurb}
                        </p>
                        <span className="inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-gold font-semibold mt-5">
                          Explore <ArrowRight size={13} className="group-hover:translate-x-1.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ============ FEATURED TREATMENTS ============ */}
      <section className="section-padding bg-cream">
        <div className="container-x">
          <SectionHeading
            eyebrow="Signature Care"
            title="Featured Treatments"
            subtitle="A starting point — your actual care plan is always built around you."
          />
          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((t, i) => (
              <Reveal key={t.id} delay={i * 0.08}>
                <Link
                  to={`/treatments/${t.slug}`}
                  className="group card-lift card overflow-hidden"
                >
                  <div className="overflow-hidden aspect-[4/3] relative">
                    <img
                      src={t.image_url}
                      alt={t.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-dark/0 group-hover:bg-dark/20 transition-colors duration-500" />
                  </div>
                  <div className="p-6">
                    <p className="text-[11px] tracking-[0.25em] uppercase text-bronze">
                      {categories.find((c) => c.key === t.category)?.label}
                    </p>
                    <h3 className="font-serif text-xl text-dark mt-2 leading-snug group-hover:text-primary transition-colors">
                      {t.title}
                    </h3>
                    <p className="text-sm text-coal mt-2 line-clamp-2">{t.description}</p>
                    <span className="inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-primary mt-4 font-medium">
                      Learn More <ArrowRight size={13} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal className="text-center mt-12">
            <Link to="/treatments" className="btn-outline">
              View All Treatments <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ============ COMMON CONCERNS ============ */}
      <section className="py-16 bg-white border-y border-gold/15">
        <div className="container-x text-center">
          <Reveal>
            <p className="eyebrow mb-3">Concerned About?</p>
            <h2 className="font-serif text-3xl md:text-4xl text-dark tracking-tight">
              Common Concerns We Treat
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {[
                'Acne & Scars',
                'Pigmentation',
                'Hair Fall',
                'Dandruff',
                'Anti-Aging',
                'Skin Tan',
                'Dark Circles',
                'Stretch Marks',
                'Open Pores',
                'Weight Wellness',
              ].map((c) => (
                <Link
                  key={c}
                  to="/appointment"
                  className="px-5 py-2.5 rounded-full bg-cream border border-gold/25 text-sm text-coal hover:border-primary hover:text-primary hover:bg-white transition-all"
                >
                  {c}
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ PROCESS ============ */}
      <section className="section-padding bg-dark text-cream relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 30%, #B89450 0%, transparent 40%), radial-gradient(circle at 80% 70%, #1E4D3B 0%, transparent 40%)',
          }}
        />
        <div className="container-x relative">
          <SectionHeading
            dark
            eyebrow="Your Journey"
            title="Care That Starts With Listening"
            subtitle="No rushed verdicts, no one-size-fits-all plans. Here's how every journey with us unfolds."
          />
          <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.1} className="relative">
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-14 h-14 rounded-2xl border border-gold/40 flex items-center justify-center text-gold bg-dark relative">
                    <step.icon size={22} />
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gold text-dark text-[11px] font-semibold flex items-center justify-center">
                      {i + 1}
                    </span>
                  </div>
                </div>
                <h3 className="font-serif text-2xl text-cream">{step.title}</h3>
                <p className="text-sm text-cream/60 mt-3 leading-relaxed">{step.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ DOCTOR ============ */}
      <section className="section-padding bg-cream">
        <div className="container-x grid md:grid-cols-2 gap-16 items-center">
          <Reveal className="relative order-2 md:order-1">
            <div className="relative max-w-md mx-auto">
              <div className="absolute -inset-4 border border-gold/40 -translate-x-4 translate-y-4 rounded-3xl" />
              <img
                src={data.doctor?.photo_url}
                alt={data.doctor?.name ?? 'Doctor'}
                className="relative w-full aspect-[3/4] object-cover rounded-3xl"
                loading="lazy"
              />
              <div className="absolute -bottom-6 -right-4 md:-right-8 bg-primary text-cream px-7 py-5 rounded-2xl shadow-xl">
                <p className="font-serif text-2xl leading-none">{data.doctor?.name ?? 'Drx Samiksha Godge'}</p>
                <p className="text-[10px] tracking-[0.25em] uppercase mt-2 text-gold">Lead Consultant</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.15} className="order-1 md:order-2">
            <p className="eyebrow mb-4">Your Specialist</p>
            <h2 className="font-serif text-4xl md:text-5xl text-dark leading-[1.15]">
              {data.doctor?.name ?? 'Drx Samiksha Godge'}
            </h2>
            <div className="flex flex-wrap gap-2 mt-6">
              {(data.doctor?.credentials ?? []).map((c) => (
                <span
                  key={c}
                  className="text-[11px] tracking-[0.2em] uppercase border border-gold/40 px-3.5 py-1.5 text-coal bg-white"
                >
                  {c}
                </span>
              ))}
            </div>
            <p className="mt-6 text-coal leading-relaxed">{data.doctor?.bio}</p>
            {data.doctor?.philosophy && (
              <blockquote className="mt-6 border-l-2 border-gold pl-5 font-serif italic text-coal text-lg leading-relaxed">
                {data.doctor.philosophy}
              </blockquote>
            )}
            <div className="mt-9 flex flex-wrap gap-4">
              <Link to="/doctor" className="btn-primary">Read More</Link>
              <Link
                to="/appointment"
                className="btn-outline"
              >
                Book Consultation
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ WHY US ============ */}
      <section className="section-padding bg-white relative overflow-hidden">
        <div
          className="absolute -top-32 -right-32 w-[420px] h-[420px] rounded-full opacity-[0.05] blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, #1E4D3B 0%, transparent 65%)' }}
        />
        <div className="container-x grid lg:grid-cols-2 gap-14 items-start">
          <Reveal className="lg:sticky lg:top-36">
            <p className="eyebrow mb-4">The Vedic Difference</p>
            <h2 className="font-serif text-4xl md:text-5xl text-dark leading-[1.15] tracking-tight">
              Why Clients Choose Us
            </h2>
            <div className="hairline !mx-0 mt-6" />
            <p className="mt-6 text-coal leading-relaxed max-w-md">
              The details that turn a first visit into a lasting relationship —
              qualified specialists, unhurried consultations and care plans built
              entirely around you.
            </p>
            <Link to="/about" className="btn-outline mt-9">
              Our Story <ArrowRight size={16} />
            </Link>
          </Reveal>
          <div className="grid sm:grid-cols-2 gap-x-10 gap-y-9">
            {whyUs.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.06} direction="left">
                <div className="flex gap-4">
                  <div className="w-11 h-11 shrink-0 rounded-full bg-primary/10 border border-gold/40 flex items-center justify-center text-primary">
                    <CheckCircle2 size={20} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl text-dark leading-snug">{w.title}</h3>
                    <p className="text-sm text-coal mt-2 leading-relaxed">{w.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ TESTIMONIALS ============ */}
      {testimonials.length > 0 && (
        <section className="section-padding bg-cream">
          <div className="container-x">
            {/* Rating summary */}
            <Reveal className="text-center mb-12">
              <div className="inline-flex items-center gap-3 bg-white rounded-full border border-gold/25 px-7 py-3.5 shadow-sm">
                <div className="flex gap-0.5 text-gold">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={16} className="fill-gold" />
                  ))}
                </div>
                <span className="font-serif text-2xl text-dark leading-none">
                  {(
                    testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length
                  ).toFixed(1)}
                </span>
                <span className="text-[11px] tracking-[0.2em] uppercase text-muted">
                  Client Rating
                </span>
              </div>
            </Reveal>
            <SectionHeading eyebrow="Client Love" title="What Our Clients Say" />
            <div className="mt-14 grid md:grid-cols-3 gap-6">
              {testimonials.map((t, i) => (
                <Reveal key={t.id} delay={i * 0.08}>
                  <figure className="card card-lift p-8 h-full flex flex-col">
                    <div className="flex gap-1 text-gold">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={15}
                          className={idx < t.rating ? 'fill-gold' : 'text-gold/30'}
                        />
                      ))}
                    </div>
                    <blockquote className="mt-5 text-coal leading-relaxed flex-1 font-serif text-lg italic">
                      “{t.review}”
                    </blockquote>
                    <figcaption className="mt-6 text-sm">
                      <span className="font-medium text-dark">{t.client_name}</span>
                      {t.source && <span className="text-muted"> · via {t.source}</span>}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
            <Reveal className="text-center mt-12">
              <Link to="/reviews" className="btn-outline">
                All Reviews <ArrowRight size={16} />
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* ============ GALLERY PREVIEW ============ */}
      {gallery.length > 0 && (
        <section className="section-padding bg-white">
          <div className="container-x">
            <SectionHeading
              eyebrow="Inside the Clinic"
              title="A Glimpse of Our Space"
              subtitle="A calm, private environment designed for unhurried consultations."
            />
            <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4">
              {gallery.map((g, i) => (
                <Reveal key={g.id} delay={i * 0.06} className={i % 2 === 1 ? 'md:mt-8' : ''}>
                  <Link to="/gallery" className="group relative block overflow-hidden aspect-square rounded-3xl">
                    <img
                      src={g.image_url}
                      alt={g.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-4">
                      <span className="text-cream text-xs tracking-[0.2em] uppercase">{g.title}</span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
            <Reveal className="text-center mt-12">
              <Link to="/gallery" className="btn-primary">View Gallery</Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* ============ OFFERS & PACKAGES ============ */}
      {activeOffers.length > 0 && (
        <section className="section-padding bg-cream">
          <div className="container-x">
            <SectionHeading
              eyebrow="Current Offers"
              title="Packages & Special Offers"
              subtitle="Transparent pricing and personalised packages — ask about current offers during your consultation."
            />
            <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeOffers.slice(0, 6).map((o, i) => (
                <Reveal key={o.id} delay={i * 0.08}>
                  <div className="card card-lift overflow-hidden h-full flex flex-col group">
                    {o.image_url && (
                      <div className="overflow-hidden aspect-[16/9] relative">
                        <img
                          src={o.image_url}
                          alt={o.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          loading="lazy"
                        />
                        {o.valid_until && (
                          <span className="absolute top-3 right-3 bg-dark/80 backdrop-blur text-gold text-[10px] tracking-[0.2em] uppercase px-3 py-1.5 rounded-full">
                            Valid till {o.valid_until}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="p-7 flex flex-col flex-1">
                      {!o.image_url && o.valid_until && (
                        <span className="self-start bg-primary/10 text-primary text-[10px] tracking-[0.2em] uppercase px-3 py-1.5 rounded-full mb-4">
                          Valid till {o.valid_until}
                        </span>
                      )}
                      <h3 className="font-serif text-2xl text-dark leading-snug group-hover:text-primary transition-colors">
                        {o.title}
                      </h3>
                      {o.description && (
                        <p className="text-sm text-coal mt-3 leading-relaxed flex-1">{o.description}</p>
                      )}
                      <Link
                        to="/appointment"
                        className="mt-6 inline-flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase text-primary font-medium hover:text-dark transition-colors"
                      >
                        Claim This Offer <ArrowRight size={13} className="group-hover:translate-x-1.5 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ CTA ============ */}
      <section className="relative py-28 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=1600&q=80')" }}>
        <div className="absolute inset-0 bg-primary/85" />
        <div className="container-x relative text-center">
          <Reveal>
            <p className="eyebrow !text-gold mb-4">Begin Today</p>
            <h2 className="font-serif text-4xl md:text-6xl text-cream leading-tight">
              Your Skin Deserves
              <span className="italic text-gold"> Honest Answers.</span>
            </h2>
            <p className="text-cream/80 mt-5 max-w-xl mx-auto leading-relaxed">
              Book a consultation and take the first step towards healthier skin,
              stronger hair and lasting confidence.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link to="/appointment" className="btn-gold !px-10 !py-4">
                Book Appointment <ArrowRight size={16} />
              </Link>
              {s?.phone && (
                <a href={`tel:${s.phone}`} className="btn-outline-light !px-10 !py-4">
                  Call {s.phone}
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </PageShell>
  )
}
