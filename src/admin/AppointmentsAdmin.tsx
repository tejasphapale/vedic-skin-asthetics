import { useEffect, useState } from 'react'
import { adminList, adminUpdate } from '../services/api'
import type { Appointment, AppointmentStatus } from '../types'

const statuses: AppointmentStatus[] = ['pending', 'confirmed', 'rejected', 'completed']
const statusColor: Record<AppointmentStatus, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-700',
  completed: 'bg-blue-100 text-blue-800',
}

export default function AppointmentsAdmin() {
  const [rows, setRows] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [notesFor, setNotesFor] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const data = await adminList<Appointment>('appointments')
      setRows(data.sort((a, b) => b.created_at.localeCompare(a.created_at)))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const setStatus = async (id: string, status: AppointmentStatus) => {
    try {
      await adminUpdate('appointments', id, { status })
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed')
    }
  }

  const saveNotes = async (id: string) => {
    try {
      await adminUpdate('appointments', id, { notes })
      setNotesFor(null)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed')
    }
  }

  const filtered = filter === 'all' ? rows : rows.filter((r) => r.status === filter)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-3xl text-dark">Appointment Management</h1>
          <p className="text-sm text-muted mt-1">{rows.length} enquiry{rows.length === 1 ? '' : 'ies'}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', ...statuses].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 text-xs tracking-widest uppercase border transition-colors ${
                filter === s ? 'bg-primary text-white border-primary' : 'border-gold/50 text-coal hover:border-primary'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 px-4 py-3">{error}</div>}

      {loading ? (
        <p className="text-muted">Loading…</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-gold/30 p-12 text-center text-muted">No appointment enquiries.</div>
      ) : (
        <div className="space-y-4">
          {filtered.map((a) => (
            <div key={a.id} className="bg-white border border-gold/30 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-serif text-xl text-dark">{a.full_name}</p>
                  <p className="text-sm text-coal mt-1">
                    {a.mobile} {a.email && `· ${a.email}`}
                  </p>
                  <p className="text-sm text-coal mt-2">
                    <span className="text-primary font-medium">{a.treatment_type}</span>
                    {a.preferred_date && ` · ${a.preferred_date}`}
                    {a.preferred_time && ` · ${a.preferred_time}`}
                  </p>
                  {a.message && <p className="text-sm text-coal mt-2 italic">“{a.message}”</p>}
                  {a.notes && <p className="text-xs text-muted mt-2 bg-cream border border-gold/20 px-3 py-2">Note: {a.notes}</p>}
                  <p className="text-xs text-muted mt-2">Received {new Date(a.created_at).toLocaleString('en-IN')}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-xs tracking-widest uppercase px-3 py-1.5 ${statusColor[a.status]}`}>{a.status}</span>
                  <select
                    value={a.status}
                    onChange={(e) => setStatus(a.id, e.target.value as AppointmentStatus)}
                    className="input-field !w-auto !py-1.5 text-xs"
                  >
                    {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button
                    onClick={() => { setNotesFor(a.id); setNotes(a.notes ?? '') }}
                    className="text-xs text-primary underline"
                  >
                    {a.notes ? 'Edit note' : 'Add note'}
                  </button>
                </div>
              </div>
              {notesFor === a.id && (
                <div className="mt-4 flex gap-2">
                  <input className="input-field" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Internal note (not visible publicly)" />
                  <button onClick={() => saveNotes(a.id)} className="btn-primary !py-2 !px-4 text-xs shrink-0">Save</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
