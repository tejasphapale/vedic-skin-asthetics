import { useEffect, useState, ReactNode } from 'react'
import { Plus, Pencil, Trash2, Eye, EyeOff, X, Upload } from 'lucide-react'
import { adminDelete, adminInsert, adminList, adminUpdate, adminUploadImage } from '../services/api'

export interface FieldDef {
  name: string
  label: string
  type?: 'text' | 'textarea' | 'number' | 'select' | 'checkbox' | 'image' | 'date' | 'email'
  options?: { value: string; label: string }[]
  placeholder?: string
  required?: boolean
}

interface Column {
  key: string
  label: string
  render?: (row: Record<string, unknown>) => ReactNode
}

interface CrudPageProps {
  table: string
  title: string
  fields: FieldDef[]
  columns: Column[]
  defaults?: Record<string, unknown>
}

const inputCls = 'input-field !bg-white'

export function CrudPage({ table, title, fields, columns, defaults = {} }: CrudPageProps) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null)
  const [form, setForm] = useState<Record<string, unknown>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      setRows(await adminList<Record<string, unknown>>(table))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [table])

  const openNew = () => {
    setForm({ ...defaults })
    setEditing({})
    setError('')
  }

  const openEdit = (row: Record<string, unknown>) => {
    setForm({ ...row })
    setEditing(row)
    setError('')
  }

  const setField = (name: string, value: unknown) =>
    setForm((f) => ({ ...f, [name]: value }))

  const uploadImage = async (name: string, file: File) => {
    setBusy(true)
    setError('')
    try {
      const url = await adminUploadImage(file, table)
      setField(name, url)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  const save = async () => {
    setBusy(true)
    setError('')
    try {
      if (editing?.id) {
        await adminUpdate(table, String(editing.id), form)
      } else {
        await adminInsert(table, form)
      }
      setEditing(null)
      setNotice('Saved successfully.')
      setTimeout(() => setNotice(''), 3000)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  const remove = async (row: Record<string, unknown>) => {
    if (!confirm('Delete this item? This cannot be undone.')) return
    try {
      await adminDelete(table, String(row.id))
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  const togglePublish = async (row: Record<string, unknown>) => {
    try {
      await adminUpdate(table, String(row.id), { published: !row.published })
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed')
    }
  }

  const hasPublish = fields.some((f) => f.name === 'published')

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-dark">{title}</h1>
          <p className="text-sm text-muted mt-1">{rows.length} item{rows.length === 1 ? '' : 's'}</p>
        </div>
        <button onClick={openNew} className="btn-primary !py-2.5 !px-5 text-xs">
          <Plus size={15} /> Add New
        </button>
      </div>

      {error && <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 px-4 py-3">{error}</div>}
      {notice && <div className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 px-4 py-3">{notice}</div>}

      {/* Editor */}
      {editing !== null && (
        <div className="fixed inset-0 z-50 bg-dark/50 flex items-start justify-center overflow-y-auto p-4" onClick={() => setEditing(null)}>
          <div className="bg-white w-full max-w-2xl my-10 p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-2xl text-dark">{editing.id ? 'Edit' : 'Add'} {title.replace(/ Management$/, '')}</h2>
              <button onClick={() => setEditing(null)} aria-label="Close"><X size={22} className="text-coal hover:text-dark" /></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-5">
              {fields.map((f) => {
                if (f.type === 'checkbox') {
                  return (
                    <label key={f.name} className="flex items-center gap-3 sm:col-span-2 cursor-pointer">
                      <input type="checkbox" checked={Boolean(form[f.name])} onChange={(e) => setField(f.name, e.target.checked)} className="w-4 h-4 accent-primary" />
                      <span className="text-sm text-coal">{f.label}</span>
                    </label>
                  )
                }
                if (f.type === 'textarea') {
                  return (
                    <div key={f.name} className="sm:col-span-2">
                      <label className="label-field">{f.label}</label>
                      <textarea rows={4} className={inputCls} value={String(form[f.name] ?? '')} onChange={(e) => setField(f.name, e.target.value)} placeholder={f.placeholder} />
                    </div>
                  )
                }
                if (f.type === 'select') {
                  return (
                    <div key={f.name}>
                      <label className="label-field">{f.label}</label>
                      <select className={inputCls} value={String(form[f.name] ?? '')} onChange={(e) => setField(f.name, e.target.value)}>
                        {(f.options ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </div>
                  )
                }
                if (f.type === 'image') {
                  return (
                    <div key={f.name} className="sm:col-span-2">
                      <label className="label-field">{f.label}</label>
                      <div className="flex gap-3 items-start">
                        <input className={inputCls} value={String(form[f.name] ?? '')} onChange={(e) => setField(f.name, e.target.value)} placeholder="https://… or upload" />
                        <label className="btn-outline !py-2.5 !px-4 text-xs cursor-pointer shrink-0">
                          <Upload size={14} /> Upload
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) uploadImage(f.name, file)
                            e.target.value = ''
                          }} />
                        </label>
                      </div>
                      {form[f.name] ? <img src={String(form[f.name])} alt="preview" className="mt-3 h-24 object-cover border border-gold/30" /> : null}
                    </div>
                  )
                }
                return (
                  <div key={f.name}>
                    <label className="label-field">{f.label}{f.required ? ' *' : ''}</label>
                    <input
                      type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'email' ? 'email' : 'text'}
                      className={inputCls}
                      value={String(form[f.name] ?? '')}
                      onChange={(e) => setField(f.name, f.type === 'number' ? (e.target.value === '' ? null : Number(e.target.value)) : e.target.value)}
                      placeholder={f.placeholder}
                    />
                  </div>
                )
              })}
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={save} disabled={busy} className="btn-primary flex-1">{busy ? 'Saving…' : 'Save'}</button>
              <button onClick={() => setEditing(null)} className="btn-outline">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <p className="text-muted">Loading…</p>
      ) : rows.length === 0 ? (
        <div className="bg-white border border-gold/30 p-12 text-center text-muted">
          No items yet. Click "Add New" to create one.
        </div>
      ) : (
        <div className="bg-white border border-gold/30 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gold/30 text-left">
                {columns.map((c) => (
                  <th key={c.key} className="px-4 py-3 text-xs tracking-widest uppercase text-muted font-medium">{c.label}</th>
                ))}
                <th className="px-4 py-3 text-xs tracking-widest uppercase text-muted font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={String(row.id)} className="border-b border-gold/10 hover:bg-cream/60">
                  {columns.map((c) => (
                    <td key={c.key} className="px-4 py-3 text-coal max-w-xs truncate">
                      {c.render ? c.render(row) : String(row[c.key] ?? '—')}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {hasPublish && (
                        <button onClick={() => togglePublish(row)} title={row.published ? 'Unpublish' : 'Publish'} className="p-2 text-coal hover:text-primary">
                          {row.published ? <Eye size={16} /> : <EyeOff size={16} />}
                        </button>
                      )}
                      <button onClick={() => openEdit(row)} className="p-2 text-coal hover:text-primary" title="Edit"><Pencil size={16} /></button>
                      <button onClick={() => remove(row)} className="p-2 text-coal hover:text-red-600" title="Delete"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
