import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

interface AdminAuth {
  session: Session | null
  isAdmin: boolean
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error?: string }>
  signOut: () => Promise<void>
}

const Ctx = createContext<AdminAuth>({
  session: null,
  isAdmin: false,
  loading: true,
  signIn: async () => ({}),
  signOut: async () => {},
})

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      if (data.session) await checkAdmin(data.session.user.id)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange(async (_e, s) => {
      setSession(s)
      if (s) await checkAdmin(s.user.id)
      else setIsAdmin(false)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const checkAdmin = async (userId: string) => {
    if (!supabase) return
    const { data } = await supabase.from('admin_profiles').select('user_id').eq('user_id', userId).maybeSingle()
    setIsAdmin(Boolean(data))
  }

  const signIn = async (email: string, password: string) => {
    if (!supabase) return { error: 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env' }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (!error) {
      const { data } = await supabase.auth.getSession()
      if (data.session) await checkAdmin(data.session.user.id)
    }
    return { error: error?.message }
  }

  const signOut = async () => {
    await supabase?.auth.signOut()
    setIsAdmin(false)
  }

  return (
    <Ctx.Provider value={{ session, isAdmin, loading, signIn, signOut }}>
      {children}
    </Ctx.Provider>
  )
}

export const useAdminAuth = () => useContext(Ctx)
export { isSupabaseConfigured }
