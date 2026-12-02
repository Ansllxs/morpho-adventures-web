import { supabase } from '@/lib/supabase'

export type DashboardTour = {
  id: string
  slug: string
  name: string
  status: 'draft' | 'published'
  updatedAt: string
  missing: string[]
  missingCover: boolean
}

export type AdminDashboard = {
  total: number
  published: number
  drafts: number
  categories: number
  recent: DashboardTour[]
  missingCovers: DashboardTour[]
  incomplete: DashboardTour[]
}

function client() {
  if (!supabase) throw new Error('Supabase no está configurado.')
  return supabase
}

export async function loadAdminDashboard(): Promise<AdminDashboard> {
  const db = client()
  const [toursResult, translationsResult, pricingResult, labelsResult, imagesResult, categoriesResult] =
    await Promise.all([
      db.from('tours').select('id, slug, category_id, status, updated_at').order('updated_at', { ascending: false }),
      db.from('tour_translations').select('tour_id, language, name, summary, description'),
      db.from('tour_pricing').select('id, tour_id, amount'),
      db.from('tour_pricing_translations').select('pricing_id, language, label'),
      db.from('tour_images').select('tour_id, role, storage_path'),
      db.from('categories').select('id', { count: 'exact', head: true }),
    ])
  if (
    toursResult.error ||
    translationsResult.error ||
    pricingResult.error ||
    labelsResult.error ||
    imagesResult.error ||
    categoriesResult.error
  ) {
    throw new Error('No se pudo cargar el resumen. Revisa la conexión e inténtalo de nuevo.')
  }

  const tours = (toursResult.data ?? []).map((tour) => {
    const copy = (translationsResult.data ?? []).filter((item) => item.tour_id === tour.id)
    const spanish = copy.find((item) => item.language === 'es')
    const english = copy.find((item) => item.language === 'en')
    const prices = (pricingResult.data ?? []).filter((item) => item.tour_id === tour.id)
    const validPrice = prices.some((price) => {
      const labels = (labelsResult.data ?? []).filter((label) => label.pricing_id === price.id)
      return (
        Number(price.amount) > 0 &&
        labels.some((label) => label.language === 'en' && label.label.trim()) &&
        labels.some((label) => label.language === 'es' && label.label.trim())
      )
    })
    const missingCover = !(imagesResult.data ?? []).some(
      (image) => image.tour_id === tour.id && image.role === 'cover' && image.storage_path,
    )
    const missing: string[] = []
    if (!spanish?.name.trim()) missing.push('nombre en español')
    if (!english?.name.trim()) missing.push('nombre en inglés')
    if (!spanish?.summary.trim()) missing.push('descripción corta en español')
    if (!english?.summary.trim()) missing.push('descripción corta en inglés')
    if (!spanish?.description?.trim()) missing.push('descripción completa en español')
    if (!english?.description?.trim()) missing.push('descripción completa en inglés')
    if (!tour.category_id) missing.push('categoría')
    if (!validPrice) missing.push('precio')
    if (missingCover) missing.push('portada')
    return {
      id: tour.id,
      slug: tour.slug,
      name: spanish?.name || english?.name || tour.slug,
      status: tour.status,
      updatedAt: tour.updated_at,
      missing,
      missingCover,
    }
  })

  return {
    total: tours.length,
    published: tours.filter((tour) => tour.status === 'published').length,
    drafts: tours.filter((tour) => tour.status === 'draft').length,
    categories: categoriesResult.count ?? 0,
    recent: tours.slice(0, 5),
    missingCovers: tours.filter((tour) => tour.missingCover),
    incomplete: tours.filter((tour) => tour.missing.length > 0),
  }
}
