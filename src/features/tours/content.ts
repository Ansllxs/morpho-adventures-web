import { categoryById, type Category, type Tour } from '@/features/tours/catalog'
import { categoryLabel, localizedPhoto, localizedPrices, localizedTour } from '@/features/tours/localize'
import { photosFor } from '@/features/tours/photos'
import { translate } from '@/i18n/messages'
import type { AppLanguage } from '@/types/language'

export type QuickFact = {
  label: string
  value: string
}

function filled(value?: string) {
  const text = value?.trim()
  return text ? text : undefined
}

function filledList(values?: readonly string[]) {
  return (values ?? []).map((item) => item.trim()).filter(Boolean)
}

export function paragraphs(text?: string) {
  return (text ?? '')
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
}

export function bringItems(tour: Tour) {
  const structured = filledList(tour.whatToBring)
  if (structured.length > 0) return structured
  const sentence = filled(tour.bring)
  return sentence ? [sentence] : []
}

export function quickFacts(tour: Tour, language: AppLanguage = 'en'): QuickFact[] {
  const departures = filledList(tour.departureTimes)
  const facts: QuickFact[] = []
  const label = (key: Parameters<typeof translate>[1]) => translate(language, key)
  if (filled(tour.duration)) facts.push({ label: label('facts.duration'), value: tour.duration!.trim() })
  if (filled(tour.location)) facts.push({ label: label('facts.location'), value: tour.location!.trim() })
  if (departures.length > 0) facts.push({ label: label('facts.departure'), value: departures.join(' · ') })
  if (filled(tour.schedule) && departures.length === 0) {
    facts.push({ label: label('facts.departure'), value: tour.schedule!.trim() })
  }
  if (filled(tour.difficulty)) facts.push({ label: label('facts.difficulty'), value: tour.difficulty!.trim() })
  if (filled(tour.minimumAge)) facts.push({ label: label('facts.age'), value: tour.minimumAge!.trim() })
  if (filled(tour.minimumGroupSize)) {
    facts.push({ label: label('facts.group'), value: tour.minimumGroupSize!.trim() })
  }
  if (filled(tour.transportation)) {
    facts.push({ label: label('facts.transportation'), value: tour.transportation!.trim() })
  }
  if (filled(tour.meals)) facts.push({ label: label('facts.meals'), value: tour.meals!.trim() })
  return facts
}

export function tourSections(
  tour: Tour,
  language: AppLanguage = 'en',
  categories?: readonly Category[],
) {
  const view = localizedTour(tour, language)
  const stored = view.gallery ?? (view.photo ? [view.photo] : undefined)
  const photos = (stored ?? photosFor(view)).map((photo) => localizedPhoto(photo, language))
  const category = categories?.find((item) => item.id === view.categoryId)
  const experience = paragraphs(view.description)
  const summary = paragraphs(view.summary)
  const highlights = filledList(view.highlights)
  const itinerary = (view.itinerary ?? []).filter((entry) => entry.title.trim())
  const included = filledList(view.included)
  const excluded = filledList(view.excluded)
  const bring = bringItems(view)
  const requirements = [
    ...filledList(view.requirements),
    ...(filled(view.minimumAge)
      ? [translate(language, 'facts.minimumAge', { value: view.minimumAge!.trim() })]
      : []),
    ...(filled(view.minimumGroupSize)
      ? [translate(language, 'facts.minimumGroup', { value: view.minimumGroupSize!.trim() })]
      : []),
  ]
  const recommendations = filled(view.recommendations)
  const important = filled(view.important)
  const faqs = (view.faqs ?? []).filter((item) => item.question.trim() && item.answer.trim())
  const narrative = experience.length > 0 ? experience : summary

  const links = [
    narrative.length > 0 || highlights.length > 0
      ? { id: 'overview', label: translate(language, 'detail.overview') }
      : null,
    itinerary.length > 0 ? { id: 'itinerary', label: translate(language, 'detail.itinerary') } : null,
    included.length > 0 || excluded.length > 0
      ? { id: 'included', label: translate(language, 'detail.included') }
      : null,
    bring.length > 0 ? { id: 'bring', label: translate(language, 'detail.bring') } : null,
    photos.length > 0 ? { id: 'gallery', label: translate(language, 'detail.gallery') } : null,
    faqs.length > 0 ? { id: 'faqs', label: translate(language, 'detail.faqs') } : null,
  ].filter((item): item is { id: string; label: string } => item !== null)

  return {
    tour: view,
    category: category
      ? categoryLabel(category, language)
      : categories
        ? view.categoryId
        : categoryLabel(categoryById(view.categoryId), language),
    location: filled(view.location),
    photos,
    cover: photos[0],
    prices: localizedPrices(view, language),
    facts: quickFacts(view, language),
    links,
    narrative,
    highlights,
    itinerary,
    included,
    excluded,
    bring,
    requirements,
    recommendations,
    important,
    faqs,
  }
}
