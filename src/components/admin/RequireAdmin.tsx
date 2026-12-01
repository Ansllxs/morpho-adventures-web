import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router'
import { adminRoutes } from '@/constants/routes'
import { currentUserIsAdmin } from '@/features/auth/adminSession'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

type Gate = 'checking' | 'allowed' | 'denied'

export function RequireAdmin() {
  const [gate, setGate] = useState<Gate>(isSupabaseConfigured ? 'checking' : 'allowed')

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    let active = true
    currentUserIsAdmin()
      .then((allowed) => {
        if (active) setGate(allowed ? 'allowed' : 'denied')
      })
      .catch(() => {
        if (active) setGate('denied')
      })

    const { data } = supabase.auth.onAuthStateChange(() => {
      currentUserIsAdmin()
        .then((allowed) => {
          if (active) setGate(allowed ? 'allowed' : 'denied')
        })
        .catch(() => {
          if (active) setGate('denied')
        })
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  if (gate === 'checking') {
    return <p className="text-sm">Comprobando la sesión…</p>
  }

  if (gate === 'denied') {
    return <Navigate to={adminRoutes.login} replace />
  }

  return <Outlet />
}
