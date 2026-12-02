import { useEffect, useRef, useState } from 'react'
import { Navigate, Outlet } from 'react-router'
import { adminRoutes } from '@/constants/routes'
import { currentUserIsAdmin } from '@/features/auth/adminSession'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

type Gate = 'checking' | 'allowed' | 'denied'

export function RequireAdmin() {
  const [gate, setGate] = useState<Gate>(isSupabaseConfigured ? 'checking' : 'denied')
  const [expired, setExpired] = useState(false)
  const wasAllowed = useRef(false)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    let active = true
    function apply(allowed: boolean) {
      if (!active) return
      if (!allowed && wasAllowed.current) setExpired(true)
      wasAllowed.current = allowed
      setGate(allowed ? 'allowed' : 'denied')
    }

    currentUserIsAdmin().then(apply).catch(() => apply(false))

    const { data } = supabase.auth.onAuthStateChange(() => {
      currentUserIsAdmin().then(apply).catch(() => apply(false))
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
    return <Navigate to={adminRoutes.login} replace state={expired ? { reason: 'expired' } : undefined} />
  }

  return <Outlet />
}
