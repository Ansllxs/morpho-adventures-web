import type { Json } from '@/lib/database.types'
import { supabase } from '@/lib/supabase'
import { callAdminRpc } from '@/features/admin/rpc'

export type AdminCategory = {
  id: string
  slug: string
  sortOrder: number
  name: string
  nameEs: string
  description: string
  descriptionEs: string
  altEn: string
  altEs: string
  imagePath: string | null
  imagePosition: string
  previewUrl: string
  tourCount: number
}

export type CategorySaveInput = {
  id: string | null
  slug: string
  sortOrder: number | null
  name: string
  nameEs: string
  description: string
  descriptionEs: string
  altEn: string
  altEs: string
  imagePath: string | null
  imagePosition: string
}

function client() {
  if (!supabase) throw new Error('Supabase no está configurado.')
  return supabase
}

export async function loadAdminCategories(): Promise<AdminCategory[]> {
  const db = client()
  const [categoriesResult, copyResult, toursResult] = await Promise.all([
    db.from('categories').select('id, slug, sort_order, image_storage_path, image_position').order('sort_order'),
    db.from('category_translations').select('category_id, language, name, description, alt_text'),
    db.from('tours').select('category_id'),
  ])
  if (categoriesResult.error || copyResult.error || toursResult.error) {
    throw new Error('No se pudieron cargar las categorías. Revisa la conexión e inténtalo de nuevo.')
  }
  const paths = (categoriesResult.data ?? []).flatMap((category) =>
    category.image_storage_path ? [category.image_storage_path] : [],
  )
  const urls = new Map<string, string>()
  if (paths.length > 0) {
    const signed = await db.storage.from('tour-images').createSignedUrls(paths, 60 * 60)
    for (const item of signed.data ?? []) {
      if (item.path && item.signedUrl && !item.error) urls.set(item.path, item.signedUrl)
    }
  }
  return (categoriesResult.data ?? []).map((category) => {
    const copy = (copyResult.data ?? []).filter((item) => item.category_id === category.id)
    const english = copy.find((item) => item.language === 'en')
    const spanish = copy.find((item) => item.language === 'es')
    return {
      id: category.id,
      slug: category.slug,
      sortOrder: category.sort_order,
      name: english?.name ?? '',
      nameEs: spanish?.name ?? '',
      description: english?.description ?? '',
      descriptionEs: spanish?.description ?? '',
      altEn: english?.alt_text ?? '',
      altEs: spanish?.alt_text ?? '',
      imagePath: category.image_storage_path,
      imagePosition: category.image_position ?? 'center',
      previewUrl: category.image_storage_path ? urls.get(category.image_storage_path) ?? '' : '',
      tourCount: (toursResult.data ?? []).filter((tour) => tour.category_id === category.id).length,
    }
  })
}

export async function saveAdminCategory(input: CategorySaveInput) {
  const translations = [
    input.name.trim()
      ? { language: 'en', name: input.name, description: input.description, alt_text: input.altEn }
      : null,
    input.nameEs.trim()
      ? { language: 'es', name: input.nameEs, description: input.descriptionEs, alt_text: input.altEs }
      : null,
  ].filter((item) => item !== null)
  return callAdminRpc('admin_save_category', {
    payload: {
      id: input.id,
      slug: input.slug,
      sort_order: input.sortOrder,
      image_storage_path: input.imagePath,
      image_position: input.imagePosition,
      translations,
    } as unknown as Json,
  })
}

export async function deleteAdminCategory(id: string) {
  return callAdminRpc('admin_delete_category', { target: id })
}

export async function reorderAdminCategories(ids: string[]) {
  return callAdminRpc('admin_reorder_categories', { ordered_ids: ids })
}
