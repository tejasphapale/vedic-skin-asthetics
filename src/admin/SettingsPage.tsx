import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { adminList, adminInsert, adminUpdate } from '../services/api'
import type { ClinicSettings, DoctorProfile } from '../types'

type Section = 'clinic' | 'doctor' | 'contact' | 'social' | 'timings' | 'seo' | 'website'

const sectionTitles: Record<Section, string> = {
  clinic: 'Clinic Information',
  doctor: 'Doctor Profile',
  contact: 'Contact Information',
  social: 'Social Media Settings',
  timings: 'Clinic Timings',
  seo: 'SEO Settings',
  website: 'Website Settings',
}

function SettingsForm<T extends object>({ table, row, fields, onSaved }: {
  table: string
  row: T | null
  fields: { name: string; label: string; type?: string; placeholder?: string; textarea?: boolean }[]
  onSaved: () => void
}) {
  const [form, setForm] = useState<Record<string, unknown>>({})
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    setForm(row ? { ...(row as unknown as Record<string, unknown>) } : {})
  }, [row])

  const save = async () => {
    setBusy(true)
    setMsg('')
    try {
      const payload: Record<string, unknown> = { ...form }
      if (table === 'doctor_profiles') {
        payload.credentials = String(form.credentials ?? '').split(',').map((x) => x.trim()).filter(Boolean)
        payload.expertise = String(form.expertise ?? '').split('\n').map((x) => x.trim()).filter(Boolean)
      }
      const rid = (row as { id?: string } | null)?.id
      if (rid) await adminUpdate(table, rid, payload)
      else await adminInsert(table, payload)
      setMsg('Saved successfully.')
      onSaved()
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="bg-white border border-gold/30 p-8 max-w-2xl">
      <div className="space-y-5">
        {fields.map((f) => (
          <div key={f.name}>
            <label className="label-field">{f.label}</label>
            {f.textarea ? (
              <textarea
                rows={4}
                className="input-field"
                value={String(form[f.name] ?? '')}
                onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                placeholder={f.placeholder}
              />
            ) : f.type === 'checkbox' ? (
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form[f.name])}
                  onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.checked }))}
                  className="w-4 h-4 accent-primary"
                />
                <span className="text-sm text-coal">{f.label}</span>
              </label>
            ) : (
              <input
                type={f.type === 'number' ? 'number' : 'text'}
                className="input-field"
                value={String(form[f.name] ?? '')}
                onChange={(e) => setForm((p) => ({ ...p, [f.name]: e.target.value }))}
                placeholder={f.placeholder}
              />
            )}
          </div>
        ))}
      </div>
      <div className="mt-8 flex items-center gap-4">
        <button onClick={save} disabled={busy} className="btn-primary">{busy ? 'Saving…' : 'Save Changes'}</button>
        {msg && <span className={`text-sm ${msg.includes('failed') ? 'text-red-600' : 'text-green-700'}`}>{msg}</span>}
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const [params] = useSearchParams()
  const section = (params.get('section') ?? 'clinic') as Section
  const [settings, setSettings] = useState<ClinicSettings | null>(null)
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const [s, d] = await Promise.all([
        adminList<ClinicSettings>('clinic_settings'),
        adminList<DoctorProfile>('doctor_profiles'),
      ])
      setSettings(s[0] ?? null)
      setDoctor(d[0] ?? null)
    } catch {
      /* Supabase not configured */
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  if (loading) return <p className="text-muted">Loading…</p>

  const clinicFields = (names: string[]) =>
    names.map((n) => ({
      name: n,
      label: n.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      textarea: ['timings', 'address', 'seo_description', 'bio', 'philosophy'].includes(n),
      placeholder: n === 'whatsapp' ? 'Country code + number, digits only, e.g. 919876543210' : undefined,
    }))

  const doctorFields = [
    { name: 'name', label: 'Doctor Name' },
    { name: 'credentials', label: 'Credentials (comma-separated)', placeholder: 'B.Pharmacy, Cosmetologist, Trichologist, Nutritionist' },
    { name: 'photo_url', label: 'Photo URL' },
    { name: 'bio', label: 'Biography', textarea: true },
    { name: 'expertise', label: 'Areas of Expertise (one per line)', textarea: true },
    { name: 'philosophy', label: 'Professional Philosophy', textarea: true },
    { name: 'experience_text', label: 'Experience Details' },
    { name: 'published', label: 'Published', type: 'checkbox' },
  ]

  const render = () => {
    switch (section) {
      case 'clinic':
        return <SettingsForm table="clinic_settings" row={settings} fields={clinicFields(['clinic_name', 'tagline', 'address', 'maps_url', 'announcement'])} onSaved={load} />
      case 'doctor':
        return <SettingsForm table="doctor_profiles" row={doctor} fields={doctorFields} onSaved={load} />
      case 'contact':
        return <SettingsForm table="clinic_settings" row={settings} fields={clinicFields(['phone', 'whatsapp', 'email', 'address', 'maps_url'])} onSaved={load} />
      case 'social':
        return <SettingsForm table="clinic_settings" row={settings} fields={clinicFields(['instagram', 'facebook', 'youtube'])} onSaved={load} />
      case 'timings':
        return <SettingsForm table="clinic_settings" row={settings} fields={[{ name: 'timings', label: 'Clinic Timings (one per line)', textarea: true }]} onSaved={load} />
      case 'seo':
        return <SettingsForm table="clinic_settings" row={settings} fields={clinicFields(['seo_title', 'seo_description'])} onSaved={load} />
      case 'website':
        return <SettingsForm table="clinic_settings" row={settings} fields={clinicFields(['clinic_name', 'tagline', 'show_price_list', 'announcement'])} onSaved={load} />
      default:
        return null
    }
  }

  return (
    <div>
      <h1 className="font-serif text-3xl text-dark">{sectionTitles[section]}</h1>
      <p className="text-sm text-muted mt-1 mb-8">Changes are saved to the database and appear on the public website.</p>
      {render()}
    </div>
  )
}
