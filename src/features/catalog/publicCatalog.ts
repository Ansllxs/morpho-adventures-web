import type {
  Category,
  CategoryId,
  ItineraryEntry,
  Photo,
  PricingOption,
  Tour,
  TourFaq,
  TourPrice,
} from '@/features/tours/catalog'
import type { TourLocaleFields } from '@/features/tours/locale'
import { parseWhatsAppTemplates, type WhatsAppTemplates } from '@/features/settings/whatsapp'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'

type TranslationRow = Database['public']['Tables']['tour_translations']['Row']
type ImageRow = Database['public']['Tables']['tour_images']['Row']
type PricingRow = Database['public']['Tables']['tour_pricing']['Row']
type PricingLabelRow = Database['public']['Tables']['tour_pricing_translations']['Row']
type ItineraryRow = Database['public']['Tables']['tour_itinerary_items']['Row']
type FaqRow = Database['public']['Tables']['tour_faqs']['Row']

export type PublicSettings = {
  whatsappNumber: string
  whatsappDisplay: string
  instagramHandle: string | null
  instagramUrl: string | null
  email: string | null
  location: string
  hours: string | null
  facebookUrl: string | null
  whatsappTemplates: WhatsAppTemplates | null
}

export type PublicCatalog = {
  categories: Category[]
  tours: Tour[]
  settings: PublicSettings
}

const signedUrlLifetime = 60 * 60

function client() {
  if (!supabase) throw new Error('Supabase is not configured.')
  return supabase
}

function amount(value: number | string) {
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function localeFields(
  row: TranslationRow | undefined,
  itinerary: ItineraryEntry[],
  faqs: TourFaq[],
): TourLocaleFields | undefined {
  if (!row) return undefined
  return {
    name: row.name,
    summary: row.summary,
    description: row.description ?? undefined,
    bring: row.bring ?? undefined,
    location: row.location ?? undefined,
    duration: row.duration ?? undefined,
    difficulty: row.difficulty ?? undefined,
    minimumAge: row.minimum_age ?? undefined,
    minimumGroupSize: row.minimum_group_size ?? undefined,
    transportation: row.transportation ?? undefined,
    meals: row.meals ?? undefined,
    recommendations: row.recommendations ?? undefined,
    important: row.important ?? undefined,
    schedule: row.schedule ?? undefined,
    departureTimes: row.departure_times,
    highlights: row.highlights,
    included: row.included,
    excluded: row.excluded,
    whatToBring: row.what_to_bring,
    requirements: row.requirements,
    itinerary,
    faqs,
  }
}

function priceFrom(options: PricingOption[]): TourPrice {
  const single = options.find((option) => option.id === 'single')
  const double = options.find((option) => option.id === 'double')
  if (single && double) return { mode: 'double', single: single.amount, double: double.amount }
  const standard = options.find((option) => option.id === 'standard') ?? options[0]
  return { mode: 'single', amount: standard?.amount ?? 0 }
}

async function signedUrls(paths: string[]) {
  const unique = [...new Set(paths.filter(Boolean))]
  const urls = new Map<string, string>()
  if (unique.length === 0) return urls
  const { data, error } = await client().storage.from('tour-images').createSignedUrls(unique, signedUrlLifetime)
  if (error || !data) return urls
  for (const item of data) {
    if (item.path && item.signedUrl && !item.error) urls.set(item.path, item.signedUrl)
  }
  return urls
}

function photoFrom(image: ImageRow, urls: Map<string, string>): Photo | undefined {
  const src = image.storage_path ? urls.get(image.storage_path) : undefined
  if (!src) return undefined
  return {
    src,
    alt: image.alt_en?.trim() || 'Tour photograph',
    altEs: image.alt_es?.trim() || undefined,
    position: image.object_position?.trim() || 'center',
  }
}

export async function loadPublicCatalog(): Promise<PublicCatalog> {
  const db = client()
  const [categoriesResult, categoryCopyResult, toursResult, settingsResult] = await Promise.all([
    db.from('categories').select('id, slug, sort_order, image_storage_path, image_position').order('sort_order'),
    db.from('category_translations').select('category_id, language, name, home_label, description, alt_text'),
    db.from('tours').select('id, slug, category_id, currency, status, featured, sort_order').eq('status', 'published').order('sort_order'),
    db.from('site_settings').select('whatsapp_number, whatsapp_display, instagram_handle, instagram_url, email, location, hours, facebook_url, whatsapp_templates').eq('id', 1).maybeSingle(),
  ])

  if (categoriesResult.error) throw categoriesResult.error
  if (categoryCopyResult.error) throw categoryCopyResult.error
  if (toursResult.error) throw toursResult.error
  if (settingsResult.error) throw settingsResult.error
  if (!settingsResult.data) throw new Error('Site settings are missing.')

  const tourRows = toursResult.data ?? []
  const ids = tourRows.map((tour) => tour.id)
  const [translations, images, pricing, labels, itinerary, faqs] = ids.length
    ? await Promise.all([
        db.from('tour_translations').select('*').in('tour_id', ids),
        db.from('tour_images').select('id, tour_id, role, sort_order, local_source, storage_path, object_position, alt_en, alt_es').in('tour_id', ids).order('sort_order'),
        db.from('tour_pricing').select('id, tour_id, code, amount, sort_order').in('tour_id', ids).order('sort_order'),
        db.from('tour_pricing_translations').select('pricing_id, language, label'),
        db.from('tour_itinerary_items').select('id, tour_id, language, sort_order, title, detail').in('tour_id', ids).order('sort_order'),
        db.from('tour_faqs').select('id, tour_id, language, sort_order, question, answer').in('tour_id', ids).order('sort_order'),
      ])
    : []

  if (translations?.error) throw translations.error
  if (images?.error) throw images.error
  if (pricing?.error) throw pricing.error
  if (labels?.error) throw labels.error
  if (itinerary?.error) throw itinerary.error
  if (faqs?.error) throw faqs.error

  const imageRows = images?.data ?? []
  const categoryPaths = (categoriesResult.data ?? []).flatMap((category) =>
    category.image_storage_path ? [category.image_storage_path] : [],
  )
  const urls = await signedUrls([
    ...imageRows.flatMap((image) => (image.storage_path ? [image.storage_path] : [])),
    ...categoryPaths,
  ])

  const categories = (categoriesResult.data ?? []).map((category) => {
    const copy = (categoryCopyResult.data ?? []).filter((item) => item.category_id === category.id)
    const english = copy.find((item) => item.language === 'en')
    const spanish = copy.find((item) => item.language === 'es')
    const src = category.image_storage_path ? urls.get(category.image_storage_path) : undefined
    return {
      id: category.id as CategoryId,
      slug: category.slug,
      name: english?.name || spanish?.name || category.slug,
      homeLabel: english?.home_label || spanish?.home_label || english?.name || category.slug,
      description: english?.description?.trim() || undefined,
      photo: src
        ? {
            src,
            alt: english?.alt_text?.trim() || english?.name || category.slug,
            altEs: spanish?.alt_text?.trim() || undefined,
            position: category.image_position?.trim() || 'center',
          }
        : undefined,
      translations: spanish
        ? {
            es: {
              name: spanish.name,
              homeLabel: spanish.home_label,
              description: spanish.description?.trim() || undefined,
            },
          }
        : undefined,
    } satisfies Category
  })

  const tours = tourRows.flatMap((tour) => {
    const copy = ((translations?.data ?? []) as TranslationRow[]).filter((item) => item.tour_id === tour.id)
    const english = copy.find((item) => item.language === 'en')
    const spanish = copy.find((item) => item.language === 'es')
    const base = english ?? spanish
    if (!base || !tour.category_id) return []

    const tourItinerary = ((itinerary?.data ?? []) as ItineraryRow[]).filter((item) => item.tour_id === tour.id)
    const tourFaqs = ((faqs?.data ?? []) as FaqRow[]).filter((item) => item.tour_id === tour.id)
    const entries = (language: 'en' | 'es') =>
      tourItinerary
        .filter((item) => item.language === language)
        .map((item) => ({ id: item.id, title: item.title, detail: item.detail ?? undefined }))
    const questions = (language: 'en' | 'es') =>
      tourFaqs
        .filter((item) => item.language === language)
        .map((item) => ({ id: item.id, question: item.question, answer: item.answer }))

    const prices = ((pricing?.data ?? []) as PricingRow[])
      .filter((item) => item.tour_id === tour.id)
      .map((item) => {
        const englishLabel = ((labels?.data ?? []) as PricingLabelRow[]).find(
          (label) => label.pricing_id === item.id && label.language === 'en',
        )
        const spanishLabel = ((labels?.data ?? []) as PricingLabelRow[]).find(
          (label) => label.pricing_id === item.id && label.language === 'es',
        )
        return {
          id: item.code,
          label: englishLabel?.label || spanishLabel?.label || item.code,
          labelEs: spanishLabel?.label || undefined,
          amount: amount(item.amount),
        }
      })
    const photos = imageRows
      .filter((image) => image.tour_id === tour.id)
      .sort((left, right) => {
        if (left.role !== right.role) return left.role === 'cover' ? -1 : 1
        return left.sort_order - right.sort_order
      })
      .flatMap((image) => {
        const photo = photoFrom(image, urls)
        return photo ? [photo] : []
      })
    const fields = localeFields(base, entries(base.language), questions(base.language))
    const spanishFields = spanish && spanish !== base
      ? localeFields(spanish, entries('es'), questions('es'))
      : undefined

    const mapped: Tour = {
      id: tour.id,
      slug: tour.slug,
      name: fields?.name || base.name,
      categoryId: tour.category_id as CategoryId,
      summary: fields?.summary || base.summary,
      bring: fields?.bring || '',
      price: priceFrom(prices),
      currency: 'USD',
      status: tour.status,
      published: tour.status === 'published',
      featured: tour.featured,
      photo: photos[0],
      gallery: photos,
      pricingOptions: prices,
      description: fields?.description,
      location: fields?.location,
      duration: fields?.duration,
      departureTimes: fields?.departureTimes,
      difficulty: fields?.difficulty,
      minimumAge: fields?.minimumAge,
      minimumGroupSize: fields?.minimumGroupSize,
      highlights: fields?.highlights,
      itinerary: fields?.itinerary,
      included: fields?.included,
      excluded: fields?.excluded,
      whatToBring: fields?.whatToBring,
      requirements: fields?.requirements,
      recommendations: fields?.recommendations,
      important: fields?.important,
      transportation: fields?.transportation,
      meals: fields?.meals,
      faqs: fields?.faqs,
      schedule: fields?.schedule,
      translations: spanishFields ? { es: spanishFields } : undefined,
    }
    return [mapped]
  })
  tours.sort((left, right) => Number(right.featured) - Number(left.featured))

  const settings = settingsResult.data
  return {
    categories,
    tours,
    settings: {
      whatsappNumber: settings.whatsapp_number,
      whatsappDisplay: settings.whatsapp_display,
      instagramHandle: settings.instagram_handle,
      instagramUrl: settings.instagram_url,
      email: settings.email,
      location: settings.location,
      hours: settings.hours,
      facebookUrl: settings.facebook_url,
      whatsappTemplates: parseWhatsAppTemplates(settings.whatsapp_templates),
    },
  }
}
