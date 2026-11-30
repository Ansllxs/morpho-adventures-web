import { categoryById, pricingOptionsFor, type Tour } from '@/features/tours/catalog'
import { photosFor } from '@/features/tours/photos'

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

export function quickFacts(tour: Tour): QuickFact[] {
  const departures = filledList(tour.departureTimes)
  const facts: QuickFact[] = []
  if (filled(tour.duration)) facts.push({ label: 'Duration', value: tour.duration!.trim() })
  if (filled(tour.location)) facts.push({ label: 'Location', value: tour.location!.trim() })
  if (departures.length > 0) facts.push({ label: 'Departure', value: departures.join(' · ') })
  if (filled(tour.schedule) && departures.length === 0) {
    facts.push({ label: 'Departure', value: tour.schedule!.trim() })
  }
  if (filled(tour.difficulty)) facts.push({ label: 'Difficulty', value: tour.difficulty!.trim() })
  if (filled(tour.minimumAge)) facts.push({ label: 'Minimum age', value: tour.minimumAge!.trim() })
  if (filled(tour.minimumGroupSize)) {
    facts.push({ label: 'Group size', value: tour.minimumGroupSize!.trim() })
  }
  if (filled(tour.transportation)) {
    facts.push({ label: 'Transportation', value: tour.transportation!.trim() })
  }
  if (filled(tour.meals)) facts.push({ label: 'Meals', value: tour.meals!.trim() })
  return facts
}

export function tourSections(tour: Tour) {
  const photos = photosFor(tour)
  const experience = paragraphs(tour.description)
  const summary = paragraphs(tour.summary)
  const highlights = filledList(tour.highlights)
  const itinerary = (tour.itinerary ?? []).filter((entry) => entry.title.trim())
  const included = filledList(tour.included)
  const excluded = filledList(tour.excluded)
  const bring = bringItems(tour)
  const requirements = [
    ...filledList(tour.requirements),
    ...(filled(tour.minimumAge) ? [`Minimum age: ${tour.minimumAge!.trim()}`] : []),
    ...(filled(tour.minimumGroupSize)
      ? [`Minimum group: ${tour.minimumGroupSize!.trim()}`]
      : []),
  ]
  const recommendations = filled(tour.recommendations)
  const important = filled(tour.important)
  const faqs = (tour.faqs ?? []).filter((item) => item.question.trim() && item.answer.trim())
  const narrative = experience.length > 0 ? experience : summary

  const links = [
    narrative.length > 0 || highlights.length > 0 ? { id: 'overview', label: 'Overview' } : null,
    itinerary.length > 0 ? { id: 'itinerary', label: 'Itinerary' } : null,
    included.length > 0 || excluded.length > 0
      ? { id: 'included', label: "What's included" }
      : null,
    bring.length > 0 ? { id: 'bring', label: 'What to bring' } : null,
    photos.length > 0 ? { id: 'gallery', label: 'Gallery' } : null,
    faqs.length > 0 ? { id: 'faqs', label: 'FAQs' } : null,
  ].filter((item): item is { id: string; label: string } => item !== null)

  return {
    category: categoryById(tour.categoryId).name,
    location: filled(tour.location),
    photos,
    cover: photos[0],
    prices: pricingOptionsFor(tour),
    facts: quickFacts(tour),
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
