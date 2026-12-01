import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
)

function isUsableUrl(value: string | undefined): value is string {
  if (!value) return false

  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

/**
 * Browser client. Uses the publishable or anon key only.
 * Never put a service role key in a VITE_ variable.
 * Stays null until both public values are present, so the site can run
 * before a Supabase project is connected.
 */
export const isSupabaseConfigured = isUsableUrl(supabaseUrl) && Boolean(supabaseKey)

export const supabase: SupabaseClient<Database> | null =
  isSupabaseConfigured && supabaseUrl && supabaseKey
    ? createClient<Database>(supabaseUrl, supabaseKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null
