import type { Json } from '@/lib/database.types'
import { supabase } from '@/lib/supabase'
import { AdminActionError } from '@/features/admin/errors'
import { removeUnreferencedFiles } from '@/features/admin/images'

type RpcName =
  | 'admin_save_tour'
  | 'admin_delete_tour'
  | 'admin_set_tour_status'
  | 'admin_set_tour_featured'
  | 'admin_reorder_tours'
  | 'admin_save_category'
  | 'admin_delete_category'
  | 'admin_reorder_categories'

type RpcBody = {
  ok?: boolean
  errors?: unknown
  id?: string
  removed_storage_paths?: unknown
}

function client() {
  if (!supabase) throw new Error('Supabase no está configurado.')
  return supabase
}

function messages(value: unknown) {
  if (!Array.isArray(value)) return ['No se pudo completar la operación.']
  const lines = value.map((item) => String(item).trim()).filter(Boolean)
  return lines.length > 0 ? lines : ['No se pudo completar la operación.']
}

function paths(value: unknown) {
  if (!Array.isArray(value)) return []
  return value.map((item) => String(item)).filter(Boolean)
}

export async function callAdminRpc(name: RpcName, args: Record<string, Json | string | boolean | string[]>) {
  const { data, error } = await client().rpc(name, args as never)
  if (error) {
    const status = 'status' in error ? Number(error.status) : 0
    if (status === 401 || error.code === 'PGRST301' || error.code === 'PGRST303') {
      throw new Error('La sesión expiró. Vuelve a ingresar.')
    }
    throw new Error('No se pudo completar la operación. Revisa la conexión e inténtalo de nuevo.')
  }
  const body = (data ?? {}) as RpcBody
  if (!body.ok) throw new AdminActionError(messages(body.errors))
  let storageWarning = ''
  try {
    await removeUnreferencedFiles(paths(body.removed_storage_paths))
  } catch (cleanupError) {
    storageWarning = cleanupError instanceof Error ? cleanupError.message : 'No se pudieron borrar algunas fotografías.'
  }
  return { id: body.id ?? '', storageWarning }
}
