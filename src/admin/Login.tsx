import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { useAdminAuth, isSupabaseConfigured } from './AdminAuthContext'
import { AlertCircle } from 'lucide-react'

export default function AdminLogin() {
  const { session, isAdmin, loading, signIn } = useAdminAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-6">
        <div className="max-w-md bg-white border border-gold/30 p-10 text-center">
          <Logo />
          <div className="mt-8 flex justify-center text-primary"><AlertCircle size={40} /></div>
          <h1 className="font-serif text-2xl text-dark mt-4">Admin Setup Required</h1>
          <p className="text-sm text-coal mt-3 leading-relaxed">
            Connect Supabase to enable the admin dashboard. Create a <code>.env</code> file with{' '}
            <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>, then run the
            migrations in <code>supabase/migrations</code>. See SETUP.md for instructions.
          </p>
        </div>
      </div>
    )
  }

  if (!loading && session && isAdmin) return <Navigate to="/admin" replace />

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const res = await signIn(email, password)
    setBusy(false)
    if (res.error) setError(res.error)
    else navigate('/admin')
  }

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-cream p-10">
        <div className="flex justify-center"><Logo /></div>
        <h1 className="font-serif text-3xl text-dark text-center mt-8">Admin Login</h1>
        <p className="text-sm text-muted text-center mt-2">Vedic Skin Aesthetics Dashboard</p>
        {error && (
          <div className="mt-6 flex items-center gap-2 text-red-600 text-sm bg-red-50 border border-red-200 px-4 py-3">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        <form onSubmit={submit} className="mt-8 space-y-5">
          <div>
            <label className="label-field">Email</label>
            <input type="email" required className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label-field">Password</label>
            <input type="password" required className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}
