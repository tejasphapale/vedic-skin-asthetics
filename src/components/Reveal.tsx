import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

type Direction = 'up' | 'down' | 'left' | 'right' | 'zoom'

const hiddenFor = (direction: Direction, y: number) => {
  switch (direction) {
    case 'left':
      return { opacity: 0, x: -y * 1.6 }
    case 'right':
      return { opacity: 0, x: y * 1.6 }
    case 'down':
      return { opacity: 0, y: -y }
    case 'zoom':
      return { opacity: 0, scale: 0.92 }
    default:
      return { opacity: 0, y }
  }
}

const visibleFor = (direction: Direction) => {
  if (direction === 'zoom') return { opacity: 1, scale: 1 }
  return { opacity: 1, x: 0, y: 0 }
}

export function Reveal({
  children,
  delay = 0,
  className = '',
  y = 28,
  direction = 'up',
  once = true,
}: {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
  direction?: Direction
  once?: boolean
}) {
  return (
    <motion.div
      className={className}
      initial={hiddenFor(direction, y)}
      whileInView={visibleFor(direction)}
      viewport={{ once, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease }}
    >
      {children}
    </motion.div>
  )
}
