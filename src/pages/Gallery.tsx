import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { PageShell } from '../layouts/PageShell'
import { Reveal } from '../components/Reveal'
import { useSiteData } from '../context/SiteDataContext'

export default function Gallery() {
  const { data } = useSiteData()
  const [filter, setFilter] = useState('All')
  const [lightbox, setLightbox] = useState<number | null>(null)

  const filters = useMemo(() => {
    const cats = Array.from(
      new Set(data.gallery.filter((g) => g.published).map((g) => g.category).filter(Boolean)),
    )
    return ['All', ...cats]
  }, [data.gallery])

  const images = useMemo(
    () => data.gallery.filter((g) => g.published && (filter === 'All' || g.category === filter)),
    [data.gallery, filter],
  )

  const close = () => setLightbox(null)
  const step = (dir: number) =>
    setLightbox((i) => (i === null ? i : (i + dir + images.length) % images.length))

  return (
    <PageShell>
      <section className="pt-12 pb-14 md:pt-16 bg-cream">
        <div className="container-x text-center">
          <Reveal>
            <p className="eyebrow mb-4">Gallery</p>
            <h1 className="font-serif text-fluid-display text-dark">Our Clinic & Team</h1>
            <p className="mt-5 text-coal max-w-2xl mx-auto">A look inside our warm, welcoming space.</p>
          </Reveal>
        </div>
      </section>

      <section className="pb-24 bg-white">
        <div className="container-x">
          <Reveal className="flex flex-wrap justify-center gap-3 mb-12">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => { setFilter(f); setLightbox(null) }}
                className={`relative px-6 py-2.5 text-xs tracking-[0.18em] uppercase rounded-full border transition-colors duration-300 ${
                  filter === f ? 'text-white border-transparent' : 'border-gold/50 text-coal hover:border-primary hover:text-primary bg-white'
                }`}
              >
                {filter === f && (
                  <motion.span
                    layoutId="gallery-filter-pill"
                    className="absolute inset-0 bg-primary rounded-full shadow-lg"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{f}</span>
              </button>
            ))}
          </Reveal>

          {images.length === 0 ? (
            <p className="text-center text-muted">No photos in this category yet.</p>
          ) : (
            <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
              {images.map((g, i) => (
                <button key={g.id} onClick={() => setLightbox(i)} className="group relative block w-full overflow-hidden rounded-2xl">
                  <img
                    src={g.image_url}
                    alt={g.title}
                    loading="lazy"
                    className="w-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-dark/0 group-hover:bg-dark/40 transition-colors flex items-end">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-cream text-xs tracking-widest uppercase p-4">
                      {g.title} · {g.category}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox !== null && images[lightbox] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-dark/90 flex items-center justify-center p-4"
            onClick={close}
          >
            <button onClick={close} className="absolute top-5 right-5 text-cream hover:text-gold" aria-label="Close">
              <X size={30} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); step(-1) }}
              className="absolute left-4 md:left-8 text-cream hover:text-gold"
              aria-label="Previous"
            >
              <ChevronLeft size={36} />
            </button>
            <motion.img
              key={images[lightbox].id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              src={images[lightbox].image_url}
              alt={images[lightbox].title}
              className="max-h-[85vh] max-w-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={(e) => { e.stopPropagation(); step(1) }}
              className="absolute right-4 md:right-8 text-cream hover:text-gold"
              aria-label="Next"
            >
              <ChevronRight size={36} />
            </button>
            <p className="absolute bottom-5 text-cream/70 text-sm tracking-wide">
              {images[lightbox].title} — {images[lightbox].category}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  )
}
