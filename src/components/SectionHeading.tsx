import { motion } from 'framer-motion'
import { Reveal } from './Reveal'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  dark = false,
  align = 'center',
}: {
  eyebrow?: string
  title: string
  subtitle?: string
  dark?: boolean
  align?: 'center' | 'left'
}) {
  const center = align === 'center'
  return (
    <Reveal className={center ? 'text-center' : 'text-left'}>
      {eyebrow && <p className={`eyebrow mb-4 ${dark ? '!text-gold' : ''}`}>{eyebrow}</p>}
      <h2 className={`font-serif text-4xl md:text-5xl leading-[1.15] tracking-tight text-balance ${dark ? 'text-cream' : 'text-dark'}`}>
        {title}
      </h2>
      <div className={`mt-5 ${center ? 'flex justify-center' : 'flex justify-start'}`}>
        <motion.span
          initial={{ scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, delay: 0.25, ease }}
          className="hairline block origin-center"
        />
      </div>
      {subtitle && (
        <p className={`mt-5 max-w-2xl text-base leading-relaxed ${center ? 'mx-auto' : ''} ${dark ? 'text-cream/70' : 'text-coal'}`}>
          {subtitle}
        </p>
      )}
    </Reveal>
  )
}
