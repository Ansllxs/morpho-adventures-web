import type { AuthError, Session } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'

export class PasswordChangedSessionsError extends Error {
  constructor() {
    super('La contraseña cambió en Supabase, pero no se pudieron cerrar las otras sesiones.')
    this.name = 'PasswordChangedSessionsError'
  }
}

export class SupabaseNotConfiguredError extends Error {
  constructor() {
    super('Supabase no está configurado. No se inició ninguna sesión.')
    this.name = 'SupabaseNotConfiguredError'
  }
}

function client() {
  if (!isSupabaseConfigured || !supabase) {
    throw new SupabaseNotConfiguredError()
  }
  return supabase
}

function adminEmail() {
  return import.meta.env.VITE_ADMIN_EMAIL?.trim() ?? ''
}

function signInFailure(error: AuthError) {
  const code = error.code ?? ''
  if (code === 'invalid_credentials') return new Error('La contraseña no es correcta.')
  if (code === 'email_not_confirmed') {
    return new Error('La cuenta de administrador todavía no está confirmada.')
  }
  if (code === 'over_request_rate_limit') {
    return new Error('Demasiados intentos. Espera un momento e inténtalo de nuevo.')
  }
  return new Error('No se pudo iniciar sesión.')
}

function passwordUpdateFailure(error: AuthError) {
  const code = error.code ?? ''
  const message = error.message.toLowerCase()
  if (
    code === 'weak_password' ||
    message.includes('weak') ||
    message.includes('at least') ||
    message.includes('pwned') ||
    message.includes('should contain')
  ) {
    return new Error('La nueva contraseña no cumple los requisitos de seguridad de Supabase.')
  }
  if (code === 'same_password') {
    return new Error('La nueva contraseña debe ser distinta de la actual.')
  }
  if (code === 'reauthentication_needed' || message.includes('reauthentication')) {
    return new Error('Supabase pidió verificar la sesión de nuevo. Vuelve a intentarlo.')
  }
  if (code === 'over_request_rate_limit') {
    return new Error('Demasiados intentos. Espera un momento e inténtalo de nuevo.')
  }
  return new Error('No se pudo actualizar la contraseña.')
}

async function restoreSession(session: Session) {
  const auth = client()
  const { error } = await auth.auth.setSession({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
  })
  if (error) throw new Error('No se pudo restaurar la sesión actual.')
}

export async function signInAdmin(password: string) {
  if (!password) throw new Error('Escribe la contraseña.')

  const email = adminEmail()
  if (!email) throw new Error('Falta VITE_ADMIN_EMAIL. No se inició ninguna sesión.')
  const auth = client()
  const { data, error } = await auth.auth.signInWithPassword({ email, password })
  if (error) throw signInFailure(error)

  const allowed = await currentUserIsAdmin()
  if (!allowed) {
    await auth.auth.signOut()
    throw new Error('Esta cuenta no tiene permiso de administración.')
  }

  return data.session
}

export async function changeAdminPassword(currentPassword: string, nextPassword: string) {
  if (!currentPassword || !nextPassword) throw new Error('Completa todos los campos.')

  const email = adminEmail()
  if (!email) throw new Error('Falta VITE_ADMIN_EMAIL. No se cambió la contraseña.')
  const auth = client()
  const { data: before, error: beforeError } = await auth.auth.getSession()
  if (beforeError) throw new Error('No se pudo leer la sesión actual.')
  const original = before.session
  if (!original) throw new Error('No hay una sesión activa.')

  const { data, error } = await auth.auth.signInWithPassword({
    email,
    password: currentPassword,
  })
  if (error) throw new Error('La contraseña actual no es correcta.')

  if (data.user.id !== original.user.id) {
    await auth.auth.signOut({ scope: 'global' })
    await restoreSession(original)
    throw new Error('La sesión no corresponde a la cuenta de administración configurada.')
  }

  const { error: updateError } = await auth.auth.updateUser({ password: nextPassword })
  if (updateError) throw passwordUpdateFailure(updateError)

  const { error: othersError } = await auth.auth.signOut({ scope: 'others' })
  if (othersError) throw new PasswordChangedSessionsError()
}

export async function signOutAdmin() {
  if (!supabase) return
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error('No se pudo cerrar la sesión. Inténtalo de nuevo.')
}

export async function currentUserIsAdmin() {
  if (!supabase) return false
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
  if (sessionError) throw sessionError
  const userId = sessionData.session?.user.id
  if (!userId) return false

  const { data, error } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  return data?.is_admin === true
}
