import { translate } from '@/i18n/messages'
import {
  pricingOptionsFor,
  type Category,
  type Photo,
  type PricingOption,
  type Tour,
} from '@/features/tours/catalog'
import type { TourLocaleFields } from '@/features/tours/locale'
import { spanishAlts } from '@/features/tours/spanish'
import type { AppLanguage } from '@/types/language'

function text(translated: string | undefined, fallback: string | undefined) {
  const value = translated?.trim()
  return value ? value : fallback
}

function list(translated: readonly string[] | undefined, fallback: readonly string[] | undefined) {
  const values = (translated ?? []).map((item) => item.trim()).filter(Boolean)
  return values.length > 0 ? values : fallback
}

function overlay(tour: Tour, copy: TourLocaleFields): Tour {
  return {
    ...tour,
    name: text(copy.name, tour.name) ?? tour.name,
    summary: text(copy.summary, tour.summary) ?? tour.summary,
    bring: text(copy.bring, tour.bring) ?? tour.bring,
    description: text(copy.description, tour.description),
    location: text(copy.location, tour.location),
    duration: text(copy.duration, tour.duration),
    difficulty: text(copy.difficulty, tour.difficulty),
    minimumAge: text(copy.minimumAge, tour.minimumAge),
    minimumGroupSize: text(copy.minimumGroupSize, tour.minimumGroupSize),
    transportation: text(copy.transportation, tour.transportation),
    meals: text(copy.meals, tour.meals),
    recommendations: text(copy.recommendations, tour.recommendations),
    important: text(copy.important, tour.important),
    schedule: text(copy.schedule, tour.schedule),
    departureTimes: list(copy.departureTimes, tour.departureTimes),
    highlights: list(copy.highlights, tour.highlights),
    included: list(copy.included, tour.included),
    excluded: list(copy.excluded, tour.excluded),
    whatToBring: list(copy.whatToBring, tour.whatToBring),
    requirements: list(copy.requirements, tour.requirements),
    itinerary: copy.itinerary?.some((entry) => entry.title.trim()) ? copy.itinerary : tour.itinerary,
    faqs: copy.faqs?.some((item) => item.question.trim() && item.answer.trim())
      ? copy.faqs
      : tour.faqs,
  }
}

export function localizedTour(tour: Tour, language: AppLanguage) {
  if (language === 'en' || !tour.translations?.es) return tour
  return overlay(tour, tour.translations.es)
}

export function categoryLabel(category: Category, language: AppLanguage, home = false) {
  if (language === 'es') {
    const copy = category.translations?.es
    const label = home ? copy?.homeLabel || copy?.name : copy?.name
    if (label?.trim()) return label
  }
  return home ? category.homeLabel : category.name
}

export function localizedAlt(alt: string, language: AppLanguage) {
  if (language === 'en') return alt
  return spanishAlts[alt] ?? alt
}

export function localizedPhoto(photo: Photo, language: AppLanguage): Photo {
  return { ...photo, alt: localizedAlt(photo.alt, language) }
}

export function localizedPrices(tour: Tour, language: AppLanguage): PricingOption[] {
  return pricingOptionsFor(tour).map((option) => ({
    ...option,
    label: priceLabel(option.id, option.label, language),
  }))
}

function priceLabel(id: string, label: string, language: AppLanguage) {
  if (language !== 'es') return label
  if (id === 'single') return translate(language, 'tours.single')
  if (id === 'double') return translate(language, 'tours.double')
  if (id === 'standard') return translate(language, 'tours.perPerson')
  return label
}

export function tourSearchText(tour: Tour) {
  return [tour.name, tour.translations?.es?.name, tour.summary, tour.translations?.es?.summary]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}
