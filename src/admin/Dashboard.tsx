import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminList } from '../services/api'
import type { Appointment, Treatment, Testimonial } from '../types'
import { CalendarDays, Clock, CheckCircle2, XCircle, Sparkles, MessageSquareQuote, ArrowRight } from 'lucide-react'

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, pending: 0, confirmed: 0, completed: 0, treatments: 0, testimonials: 0 })
  const [recent, setRecent] = useState<Appointment[]>([])

  useEffect(() => {
    Promise.all([
      adminList<Appointment>('appointments'),
      adminList<Treatment>('treatments'),
      adminList<Testimonial>('testimonials'),
    ]).then(([apps, treatments, testimonials]) => {
      setStats({
        total: apps.length,
        pending: apps.filter((a) => a.status === 'pending').length,
        confirmed: apps.filter((a) => a.status === 'confirmed').length,
        completed: apps.filter((a) => a.status === 'completed').length,
        treatments: treatments.length,
        testimonials: testimonials.length,
      })
      setRecent(apps.sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5))
    }).catch(() => {})
  }, [])

  const cards = [
    { label: 'Total Enquiries', value: stats.total, icon: CalendarDays, color: 'text-primary' },
    { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-amber-600' },
    { label: 'Confirmed', value: stats.confirmed, icon: CheckCircle2, color: 'text-green-600' },
    { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: 'text-blue-600' },
    { label: 'Treatments', value: stats.treatments, icon: Sparkles, color: 'text-primary' },
    { label: 'Testimonials', value: stats.testimonials, icon: MessageSquareQuote, color: 'text-primary' },
  ]

  return (
    <div>
      <h1 className="font-serif text-3xl text-dark">Dashboard</h1>
      <p className="text-sm text-muted mt-1">Overview of your clinic website.</p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-8">
        {cards.map((c) => (
          <div key={c.label} className="bg-white border border-gold/30 p-5">
            <c.icon size={22} className={c.color} />
            <p className="font-serif text-3xl text-dark mt-3">{c.value}</p>
            <p className="text-xs tracking-widest uppercase text-muted mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 bg-white border border-gold/30">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gold/20">
          <h2 className="font-serif text-xl text-dark">Recent Enquiries</h2>
          <Link to="/admin/appointments" className="text-xs text-primary flex items-center gap-1 hover:underline">
            View all <ArrowRight size={13} />
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="p-6 text-sm text-muted">No appointment enquiries yet.</p>
        ) : (
          <ul className="divide-y divide-gold/10">
            {recent.map((a) => (
              <li key={a.id} className="px-6 py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-dark truncate">{a.full_name} <span className="text-muted font-normal">· {a.mobile}</span></p>
                  <p className="text-sm text-muted truncate">{a.treatment_type}{a.preferred_date ? ` · ${a.preferred_date}` : ''}</p>
                </div>
                <span className={`text-xs tracking-widest uppercase px-3 py-1 shrink-0 ${
                  a.status === 'pending' ? 'bg-amber-100 text-amber-800'
                  : a.status === 'confirmed' ? 'bg-green-100 text-green-800'
                  : a.status === 'rejected' ? 'bg-red-100 text-red-700'
                  : 'bg-blue-100 text-blue-800'
                }`}>{a.status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 flex items-center gap-2 text-sm text-muted">
        <XCircle size={14} /> Tip: publish treatments, team members and gallery photos to update the public website.
      </div>
    </div>
  )
}
