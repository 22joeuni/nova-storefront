import { useCallback, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { fetchIsEditor } from '../lib/catalog'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export type AdminStatus =
  | 'unconfigured'
  | 'loading'
  | 'signed-out'
  | 'checking'
  | 'editor'
  | 'not-editor'

export function useAdminSession() {
  const [status, setStatus] = useState<AdminStatus>(isSupabaseConfigured ? 'loading' : 'unconfigured')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase) return
    let cancelled = false

    const apply = async (session: Session | null) => {
      if (cancelled) return
      if (!session) {
        setEmail('')
        setStatus('signed-out')
        return
      }
      setEmail(session.user.email ?? '')
      setStatus('checking')
      const allowed = await fetchIsEditor(session.user.id)
      if (cancelled) return
      setStatus(allowed ? 'editor' : 'not-editor')
    }

    void supabase.auth.getSession().then(({ data }) => apply(data.session))

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      // Deferred: Supabase warns about calling back into the client from here.
      setTimeout(() => {
        void apply(session)
      }, 0)
    })

    return () => {
      cancelled = true
      listener.subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (emailInput: string, password: string) => {
    if (!supabase) return
    setError(null)
    setStatus('checking')
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: emailInput.trim(),
      password,
    })
    if (signInError) {
      setError(
        /invalid login credentials/i.test(signInError.message)
          ? 'That email and password do not match an account.'
          : signInError.message,
      )
      setStatus('signed-out')
    }
  }, [])

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut()
    setStatus('signed-out')
    setError(null)
  }, [])

  return { status, email, error, setError, signIn, signOut }
}
