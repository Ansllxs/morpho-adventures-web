import type { Json } from '@/lib/database.types'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'
import { callAdminRpc } from '@/features/admin/rpc'

type TranslationRow = Database['public']['Tables']['tour_translations']['Row']
type ImageRow = Database['public']['Tables']['tour_images']['Row']
type PricingRow = Database['public']['Tables']['tour_pricing']['Row']
type PricingLabelRow = Database['public']['Tables']['tour_pricing_translations']['Row']

export type AdminCopy = {
  name: string
  summary: string
  description: string
  location: string
  duration: string
  difficulty: string
  minimumAge: string
  minimumGroupSize: string
  transportation: string
  meals: string
  recommendations: string
  important: string
  departureTimes: string[]
  highlights: string[]
  included: string[]
  excluded: string[]
  whatToBring: string[]
  requirements: string[]
  itinerary: { id: string; title: string; detail: string }[]
  faqs: { id: string; question: string; answer: string }[]
}

export type AdminPrice = {
  id: string
  code: string
  amount: string
  labelEn: string
  labelEs: string
}

export type AdminPhoto = {
  id: string
  previewUrl: string
  altEn: string
  altEs: string
  storagePath: string | null
  localSource: string | null
  objectPosition: string
}

export type AdminTour = {
  id: string
  slug: string
  categoryId: string
  status: 'draft' | 'published'
  featured: boolean
  sortOrder: number
  english: AdminCopy
  spanish: AdminCopy
  prices: AdminPrice[]
  photos: AdminPhoto[]
}

export type AdminTourSummary = {
  id: string
  slug: string
  name: string
  englishName: string
  categoryId: string | null
  status: 'draft' | 'published'
  featured: boolean
  sortOrder: number
  priceLabel: string | null
  coverUrl: string | null
}

export type TourSaveInput = {
  id: string | null
  slug: string
  categoryId: string
  status: 'draft' | 'published'
  featured: boolean
  sortOrder: number | null
  english: AdminCopy
  spanish: AdminCopy
  prices: AdminPrice[]
  photos: AdminPhoto[]
}

function emptyCopy(): AdminCopy {
  return {
    name: '',
    summary: '',
    description: '',
    location: '',
    duration: '',
    difficulty: '',
    minimumAge: '',
    minimumGroupSize: '',
    transportation: '',
    meals: '',
    recommendations: '',
    important: '',
    departureTimes: [],
    highlights: [],
    included: [],
    excluded: [],
    whatToBring: [],
    requirements: [],
    itinerary: [],
    faqs: [],
  }
}

function client() {
  if (!supabase) throw new Error('Supabase no está configurado.')
  return supabase
}

function copyFrom(
  row: TranslationRow | undefined,
  itinerary: { id: string; title: string; detail: string }[],
  faqs: { id: string; question: string; answer: string }[],
): AdminCopy {
  return {
    name: row?.name ?? '',
    summary: row?.summary ?? '',
    description: row?.description ?? '',
    location: row?.location ?? '',
    duration: row?.duration ?? '',
    difficulty: row?.difficulty ?? '',
    minimumAge: row?.minimum_age ?? '',
    minimumGroupSize: row?.minimum_group_size ?? '',
    transportation: row?.transportation ?? '',
    meals: row?.meals ?? '',
    recommendations: row?.recommendations ?? '',
    important: row?.important ?? '',
    departureTimes: row?.departure_times ?? [],
    highlights: row?.highlights ?? [],
    included: row?.included ?? [],
    excluded: row?.excluded ?? [],
    whatToBring: row?.what_to_bring?.length ? row.what_to_bring : row?.bring ? [row.bring] : [],
    requirements: row?.requirements ?? [],
    itinerary,
    faqs,
  }
}

function translationPayload(language: 'en' | 'es', copy: AdminCopy) {
  return {
    language,
    name: copy.name,
    summary: copy.summary,
    description: copy.description,
    location: copy.location,
    duration: copy.duration,
    difficulty: copy.difficulty,
    minimum_age: copy.minimumAge,
    minimum_group_size: copy.minimumGroupSize,
    transportation: copy.transportation,
    meals: copy.meals,
    recommendations: copy.recommendations,
    important: copy.important,
    departure_times: copy.departureTimes,
    highlights: copy.highlights,
    included: copy.included,
    excluded: copy.excluded,
    what_to_bring: copy.whatToBring,
    requirements: copy.requirements,
    itinerary: copy.itinerary.map((entry) => ({ title: entry.title, detail: entry.detail })),
    faqs: copy.faqs.map((entry) => ({ question: entry.question, answer: entry.answer })),
  }
}

async function signedPreviews(paths: string[]) {
  const unique = [...new Set(paths.filter(Boolean))]
  const urls = new Map<string, string>()
  if (unique.length === 0) return urls
  const { data } = await client().storage.from('tour-images').createSignedUrls(unique, 60 * 60)
  for (const item of data ?? []) {
    if (item.path && item.signedUrl && !item.error) urls.set(item.path, item.signedUrl)
  }
  return urls
}

function moneyLabel(amount: number | string) {
  const value = typeof amount === 'number' ? amount : Number(amount)
  if (!Number.isFinite(value) || value <= 0) return null
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`
}

export async function loadAdminTourIndex(): Promise<{
  tours: AdminTourSummary[]
  categories: { id: string; name: string; sortOrder: number }[]
}> {
  const db = client()
  const [toursResult, translationsResult, pricingResult, categoriesResult, categoryCopyResult, imagesResult] =
    await Promise.all([
      db.from('tours').select('id, slug, category_id, status, featured, sort_order').order('sort_order'),
      db.from('tour_translations').select('tour_id, language, name'),
      db.from('tour_pricing').select('tour_id, amount, sort_order').order('sort_order'),
      db.from('categories').select('id, sort_order').order('sort_order'),
      db.from('category_translations').select('category_id, language, name'),
      db.from('tour_images').select('tour_id, role, storage_path, sort_order').order('sort_order'),
    ])
  if (
    toursResult.error ||
    translationsResult.error ||
    pricingResult.error ||
    categoriesResult.error ||
    categoryCopyResult.error ||
    imagesResult.error
  ) {
    throw new Error('No se pudo cargar el catálogo. Revisa la conexión e inténtalo de nuevo.')
  }

  const categories = (categoriesResult.data ?? []).map((category) => {
    const copy = (categoryCopyResult.data ?? []).filter((item) => item.category_id === category.id)
    const spanish = copy.find((item) => item.language === 'es')
    const english = copy.find((item) => item.language === 'en')
    return {
      id: category.id,
      name: spanish?.name || english?.name || category.id,
      sortOrder: category.sort_order,
    }
  })

  const images = imagesResult.data ?? []
  const coverPaths = (toursResult.data ?? []).flatMap((tour) => {
    const photos = images.filter((image) => image.tour_id === tour.id && image.storage_path)
    const cover = photos.find((image) => image.role === 'cover') ?? photos[0]
    return cover?.storage_path ? [cover.storage_path] : []
  })
  const covers = await signedPreviews(coverPaths)
  const tours = (toursResult.data ?? []).map((tour) => {
    const copy = (translationsResult.data ?? []).filter((item) => item.tour_id === tour.id)
    const spanish = copy.find((item) => item.language === 'es')
    const english = copy.find((item) => item.language === 'en')
    const price = (pricingResult.data ?? []).find((item) => item.tour_id === tour.id && Number(item.amount) > 0)
    const photos = images.filter((image) => image.tour_id === tour.id && image.storage_path)
    const cover = photos.find((image) => image.role === 'cover') ?? photos[0]
    return {
      id: tour.id,
      slug: tour.slug,
      name: spanish?.name || english?.name || tour.slug,
      englishName: english?.name || '',
      categoryId: tour.category_id,
      status: tour.status,
      featured: tour.featured,
      sortOrder: tour.sort_order,
      priceLabel: price ? moneyLabel(price.amount) : null,
      coverUrl: cover?.storage_path ? covers.get(cover.storage_path) ?? null : null,
    }
  })

  return { tours, categories }
}

export async function loadAdminTour(slug: string): Promise<AdminTour | null> {
  const db = client()
  const tourResult = await db
    .from('tours')
    .select('id, slug, category_id, status, featured, sort_order')
    .eq('slug', slug)
    .maybeSingle()
  if (tourResult.error) throw new Error('No se pudo cargar el tour. Revisa la conexión e inténtalo de nuevo.')
  if (!tourResult.data) return null
  const tour = tourResult.data
  const [translations, images, pricing, labels, itinerary, faqs] = await Promise.all([
    db.from('tour_translations').select('*').eq('tour_id', tour.id),
    db.from('tour_images').select('*').eq('tour_id', tour.id).order('sort_order'),
    db.from('tour_pricing').select('*').eq('tour_id', tour.id).order('sort_order'),
    db.from('tour_pricing_translations').select('pricing_id, language, label'),
    db.from('tour_itinerary_items').select('*').eq('tour_id', tour.id).order('sort_order'),
    db.from('tour_faqs').select('*').eq('tour_id', tour.id).order('sort_order'),
  ])
  if (translations.error || images.error || pricing.error || labels.error || itinerary.error || faqs.error) {
    throw new Error('No se pudo cargar el tour. Revisa la conexión e inténtalo de nuevo.')
  }

  const entries = (language: 'en' | 'es') =>
    (itinerary.data ?? [])
      .filter((item) => item.language === language)
      .map((item) => ({ id: item.id, title: item.title, detail: item.detail ?? '' }))
  const questions = (language: 'en' | 'es') =>
    (faqs.data ?? [])
      .filter((item) => item.language === language)
      .map((item) => ({ id: item.id, question: item.question, answer: item.answer }))
  const english = (translations.data ?? []).find((item) => item.language === 'en')
  const spanish = (translations.data ?? []).find((item) => item.language === 'es')
  const urls = await signedPreviews(
    (images.data ?? []).flatMap((image) => (image.storage_path ? [image.storage_path] : [])),
  )
  const photos = ((images.data ?? []) as ImageRow[])
    .slice()
    .sort((left, right) => {
      if (left.role !== right.role) return left.role === 'cover' ? -1 : 1
      return left.sort_order - right.sort_order
    })
    .map((image) => ({
      id: image.id,
      previewUrl: image.storage_path ? urls.get(image.storage_path) ?? '' : '',
      altEn: image.alt_en ?? '',
      altEs: image.alt_es ?? '',
      storagePath: image.storage_path,
      localSource: image.local_source,
      objectPosition: image.object_position ?? 'center',
    }))
  const prices = ((pricing.data ?? []) as PricingRow[]).map((item) => {
    const labelRows = (labels.data ?? []) as PricingLabelRow[]
    return {
      id: item.id,
      code: item.code,
      amount: Number(item.amount).toFixed(2).replace(/\.00$/, ''),
      labelEn: labelRows.find((label) => label.pricing_id === item.id && label.language === 'en')?.label ?? '',
      labelEs: labelRows.find((label) => label.pricing_id === item.id && label.language === 'es')?.label ?? '',
    }
  })

  return {
    id: tour.id,
    slug: tour.slug,
    categoryId: tour.category_id ?? '',
    status: tour.status,
    featured: tour.featured,
    sortOrder: tour.sort_order,
    english: copyFrom(english, entries('en'), questions('en')),
    spanish: copyFrom(spanish, entries('es'), questions('es')),
    prices,
    photos,
  }
}

export function blankTour(): TourSaveInput {
  return {
    id: null,
    slug: '',
    categoryId: '',
    status: 'draft',
    featured: false,
    sortOrder: null,
    english: emptyCopy(),
    spanish: emptyCopy(),
    prices: [],
    photos: [],
  }
}

export async function saveAdminTour(input: TourSaveInput) {
  const payload = {
    id: input.id,
    slug: input.slug,
    category_id: input.categoryId,
    status: input.status,
    featured: input.featured,
    sort_order: input.sortOrder,
    translations: [translationPayload('en', input.english), translationPayload('es', input.spanish)],
    pricing: input.prices.map((price) => ({
      code: price.code,
      amount: price.amount.trim(),
      label_en: price.labelEn,
      label_es: price.labelEs,
    })),
    images: input.photos.map((photo, index) => ({
      id: photo.id,
      role: index === 0 ? 'cover' : 'gallery',
      storage_path: photo.storagePath,
      local_source: photo.localSource,
      object_position: photo.objectPosition,
      alt_en: photo.altEn,
      alt_es: photo.altEs,
    })),
  }
  return callAdminRpc('admin_save_tour', { payload: payload as unknown as Json })
}

export async function deleteAdminTour(id: string) {
  return callAdminRpc('admin_delete_tour', { target: id })
}

export async function setAdminTourStatus(id: string, status: 'draft' | 'published') {
  return callAdminRpc('admin_set_tour_status', { target: id, next_status: status })
}

export async function setAdminTourFeatured(id: string, featured: boolean) {
  return callAdminRpc('admin_set_tour_featured', { target: id, next_featured: featured })
}

export async function reorderAdminTours(ids: string[]) {
  return callAdminRpc('admin_reorder_tours', { ordered_ids: ids })
}
