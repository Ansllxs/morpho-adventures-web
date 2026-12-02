import { translate } from '@/i18n/messages'
import type { Category, Photo, PricingOption, Tour } from '@/features/tours/catalog'
import { pricingOptionsFor } from '@/features/tours/money'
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

function fillGaps(tour: Tour, copy: TourLocaleFields): Tour {
  return {
    ...tour,
    name: text(tour.name, copy.name) ?? tour.name,
    summary: text(tour.summary, copy.summary) ?? tour.summary,
    bring: text(tour.bring, copy.bring) ?? tour.bring,
    description: text(tour.description, copy.description),
    location: text(tour.location, copy.location),
    duration: text(tour.duration, copy.duration),
    difficulty: text(tour.difficulty, copy.difficulty),
    minimumAge: text(tour.minimumAge, copy.minimumAge),
    minimumGroupSize: text(tour.minimumGroupSize, copy.minimumGroupSize),
    transportation: text(tour.transportation, copy.transportation),
    meals: text(tour.meals, copy.meals),
    recommendations: text(tour.recommendations, copy.recommendations),
    important: text(tour.important, copy.important),
    schedule: text(tour.schedule, copy.schedule),
    departureTimes: list(tour.departureTimes, copy.departureTimes),
    highlights: list(tour.highlights, copy.highlights),
    included: list(tour.included, copy.included),
    excluded: list(tour.excluded, copy.excluded),
    whatToBring: list(tour.whatToBring, copy.whatToBring),
    requirements: list(tour.requirements, copy.requirements),
    itinerary: tour.itinerary?.some((entry) => entry.title.trim()) ? tour.itinerary : copy.itinerary,
    faqs: tour.faqs?.some((item) => item.question.trim() && item.answer.trim())
      ? tour.faqs
      : copy.faqs,
  }
}

export function localizedTour(tour: Tour, language: AppLanguage) {
  const spanish = tour.translations?.es
  if (!spanish) return tour
  return language === 'es' ? overlay(tour, spanish) : fillGaps(tour, spanish)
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
  if (language === 'es' && photo.altEs?.trim()) return { ...photo, alt: photo.altEs.trim() }
  return { ...photo, alt: localizedAlt(photo.alt, language) }
}

export function localizedPrices(tour: Tour, language: AppLanguage): PricingOption[] {
  return pricingOptionsFor(tour)
    .filter((option) => option.amount > 0)
    .map((option) => ({
      ...option,
      label: priceLabel(option, language),
    }))
}

function priceLabel(option: PricingOption, language: AppLanguage) {
  if (language === 'es' && option.labelEs?.trim()) return option.labelEs.trim()
  if (language !== 'es') return option.label
  if (option.id === 'single') return translate(language, 'tours.single')
  if (option.id === 'double') return translate(language, 'tours.double')
  if (option.id === 'standard') return translate(language, 'tours.perPerson')
  return option.label
}

export function tourSearchText(tour: Tour) {
  return [tour.name, tour.translations?.es?.name, tour.summary, tour.translations?.es?.summary]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}
