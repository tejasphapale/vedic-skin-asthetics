import { useEffect, ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { FloatingButtons } from '../components/FloatingButtons'

export function PageShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingButtons />
    </div>
  )
}
