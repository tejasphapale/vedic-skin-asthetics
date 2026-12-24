import { Link } from 'react-router-dom'
import { PageShell } from '../layouts/PageShell'

export default function NotFound() {
  return (
    <PageShell>
      <section className="min-h-[80vh] flex items-center justify-center bg-cream">
        <div className="text-center px-6">
          <p className="font-serif text-8xl text-primary">404</p>
          <h1 className="font-serif text-3xl text-dark mt-4">Page Not Found</h1>
          <p className="text-coal mt-3">The page you're looking for doesn't exist or has moved.</p>
          <Link to="/" className="btn-primary mt-8">Back to Home</Link>
        </div>
      </section>
    </PageShell>
  )
}
