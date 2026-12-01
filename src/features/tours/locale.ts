import type { ItineraryEntry, TourFaq } from '@/features/tours/catalog'

export type TourLocaleFields = {
  name?: string
  summary?: string
  description?: string
  location?: string
  duration?: string
  difficulty?: string
  minimumAge?: string
  minimumGroupSize?: string
  transportation?: string
  meals?: string
  recommendations?: string
  important?: string
  bring?: string
  schedule?: string
  departureTimes?: readonly string[]
  highlights?: readonly string[]
  included?: readonly string[]
  excluded?: readonly string[]
  whatToBring?: readonly string[]
  requirements?: readonly string[]
  itinerary?: readonly ItineraryEntry[]
  faqs?: readonly TourFaq[]
}
