import type { TourLocaleFields } from '@/features/tours/locale'
import { spanishCategories, spanishTours } from '@/features/tours/spanish'
import arenalSunset from '@/assets/tours/arenal.png'
import atvJungleMaleku from '@/assets/tours/atv-jungle-maleku.jpg'
import bridgeHero from '@/assets/tours/bridge-hero.png'
import discoveryAdventure from '@/assets/tours/discovery-adventure.jpg'
import malekuGallery from '@/assets/tours/maleku-gallery.jpg'
import malekuExperience from '@/assets/tours-seleccion/side-by-side/08.webp'
import arenalForest from '@/assets/tours/portada-4-arenal-y-el-bosque.jpg'
import rioAerial from '@/assets/tours/portada-4-vista-aerea-de-rio-celeste.jpg'
import bridgesWalk from '@/assets/tours/portada-4-puentes-colgantes.jpg'
import frogLeaf from '@/assets/tours/portada-1-ranita-de-ojos-rojos.png'
import frogStem from '@/assets/tours/portada-2-ranita-en-un-tallo.png'
import arenalPanorama from '@/assets/tours/portada-2-panorama-de-arenal.jpg'
import forestVolcano from '@/assets/tours/portada-3-bosque-al-pie-del-volcan.jpg'
import rioWater from '@/assets/tours/portada-3-rio-celeste.png'
import jacamar from '@/assets/tours/portada-3-ave-de-rio-celeste.jpg'
import safariPortada from '@/assets/tours/portada-3-safari-float.jpg'
import rioCeleste from '@/assets/tours/rio-celeste.png'
import safariFloat from '@/assets/tours/safari-float.jpg'
import raftingHero from '@/assets/tours/rafting-hero.jpg'
import raftingClass from '@/assets/tours/rafting-class-iiiii.jpg'

export type CategoryId = string

export type Photo = {
  src: string
  alt: string
  altEs?: string
  position: string
}

export type TourPrice =
  { mode: 'single'; amount: number } | { mode: 'double'; single: number; double: number }

export type PricingOption = {
  id: string
  label: string
  labelEs?: string
  amount: number
}

export type ItineraryEntry = {
  id: string
  title: string
  detail?: string
}

export type TourFaq = {
  id: string
  question: string
  answer: string
}

export type Tour = {
  id: string
  slug: string
  name: string
  categoryId: CategoryId
  summary: string
  bring: string
  price: TourPrice
  currency?: 'USD'
  status: 'draft' | 'published'
  photo?: Photo
  gallery?: Photo[]
  published?: boolean
  featured?: boolean
  description?: string
  location?: string
  duration?: string
  departureTimes?: readonly string[]
  difficulty?: string
  minimumAge?: string
  minimumGroupSize?: string
  highlights?: readonly string[]
  itinerary?: readonly ItineraryEntry[]
  pricingOptions?: readonly PricingOption[]
  included?: readonly string[]
  excluded?: readonly string[]
  whatToBring?: readonly string[]
  requirements?: readonly string[]
  recommendations?: string
  important?: string
  transportation?: string
  meals?: string
  faqs?: readonly TourFaq[]
  schedule?: string
  translations?: {
    es?: TourLocaleFields
  }
}

export type Category = {
  id: CategoryId
  name: string
  slug: string
  homeLabel: string
  photo?: Photo
  description?: string
  translations?: {
    es?: {
      name?: string
      homeLabel?: string
      description?: string
    }
  }
}

const categoryRecords: Category[] = [
  {
    id: 'nature',
    name: 'Nature & Wildlife',
    slug: 'nature-wildlife',
    homeLabel: 'Nature & Wildlife',
    photo: { src: rioCeleste, alt: 'Waterfall at Río Celeste', position: '72% center' },
  },
  {
    id: 'water',
    name: 'Water Adventures',
    slug: 'water-adventures',
    homeLabel: 'Water Adventures',
    photo: {
      src: raftingClass,
      alt: 'Rafters in green helmets on a rapid',
      position: 'center 42%',
    },
  },
  {
    id: 'adventure',
    name: 'Adventure & Extreme Activities',
    slug: 'adventure-extreme-activities',
    homeLabel: 'Adventure & Extreme Activities',
    photo: {
      src: atvJungleMaleku,
      alt: 'Two people riding an ATV through mud',
      position: 'center 55%',
    },
  },
  {
    id: 'cultural',
    name: 'Cultural Experiences',
    slug: 'cultural-experiences',
    homeLabel: 'Cultural Experiences',
    photo: {
      src: malekuExperience,
      alt: 'Maleku hosts sharing traditional instruments inside a thatched community house',
      position: 'center 42%',
    },
  },
  {
    id: 'full-day',
    name: 'Full-Day Experience',
    slug: 'full-day-experience',
    homeLabel: 'Full-Day Experience',
    photo: { src: arenalForest, alt: 'Arenal volcano above the forest', position: 'center 35%' },
  },
]

export const categories: Category[] = categoryRecords.map((category) => ({
  ...category,
  translations: { es: spanishCategories[category.id] },
}))

const tourRecords: Omit<Tour, 'id' | 'currency'>[] = [
  {
    slug: 'rio-celeste',
    name: 'Río Celeste',
    categoryId: 'nature',
    summary: 'Explore turquoise river and waterfall in the rainforest.',
    bring: 'Hiking shoes, water, sunscreen and insect repellent.',
    price: { mode: 'single', amount: 142.12 },
    status: 'draft',
    photo: { src: rioCeleste, alt: 'Turquoise waterfall at Río Celeste', position: '70% center' },
  },
  {
    slug: 'hanging-bridges',
    name: 'Hanging Bridges',
    categoryId: 'nature',
    summary: 'Walk through the rainforest on suspended bridges.',
    bring: 'Comfortable walking shoes, water and insect repellent.',
    price: { mode: 'single', amount: 86 },
    status: 'draft',
  },
  {
    slug: 'safari-float',
    name: 'Safari Float',
    categoryId: 'water',
    summary: 'Enjoy a relaxing river float with wildlife and tropical scenery.',
    bring: 'Comfortable clothes, sunscreen and a change of clothes.',
    price: { mode: 'single', amount: 83.06 },
    status: 'draft',
    photo: {
      src: safariFloat,
      alt: 'Group on a blue raft on a calm river',
      position: 'center 42%',
    },
  },
  {
    slug: 'lake-arenal-kayak',
    name: 'Lake Arenal Kayak',
    categoryId: 'water',
    summary: 'Paddle Lake Arenal with views of the volcano and surrounding nature.',
    bring: 'Swimwear, sunscreen and a change of clothes.',
    price: { mode: 'single', amount: 81.36 },
    status: 'draft',
  },
  {
    slug: 'tubing',
    name: 'Tubing',
    categoryId: 'water',
    summary: 'Float down the river through small rapids.',
    bring: 'Swimwear, water shoes and a towel.',
    price: { mode: 'single', amount: 65 },
    status: 'draft',
  },
  {
    slug: 'rafting-class-ii-iii',
    name: 'Rafting Class II–III',
    categoryId: 'water',
    summary: 'Experience whitewater rafting with fun rapids.',
    bring: 'Swimwear, secure water shoes, towel and a change of clothes.',
    price: { mode: 'single', amount: 105.87 },
    status: 'draft',
    photo: { src: raftingClass, alt: 'Rafting team in a rapid', position: 'center 40%' },
  },
  {
    slug: 'rafting-class-iii-iv',
    name: 'Rafting Class III–IV',
    categoryId: 'water',
    summary: 'Take on stronger rapids on this whitewater adventure.',
    bring: 'Swimwear, secure water shoes, towel and a change of clothes.',
    price: { mode: 'single', amount: 111.87 },
    status: 'draft',
  },
  {
    slug: 'horseback-riding',
    name: 'Horseback Riding',
    categoryId: 'adventure',
    summary: 'Explore natural landscapes on horseback.',
    bring: 'Long pants and closed shoes.',
    price: { mode: 'single', amount: 80 },
    status: 'draft',
  },
  {
    slug: 'canopy-rappel',
    name: 'Canopy + Rappel',
    categoryId: 'adventure',
    summary: 'Experience the rainforest from above with ziplining and rappelling.',
    bring: 'Comfortable clothes and closed shoes.',
    price: { mode: 'single', amount: 65 },
    status: 'draft',
  },
  {
    slug: 'atv-jungle-maleku',
    name: 'ATV Jungle & Maleku',
    categoryId: 'adventure',
    summary:
      'Ride an ATV on nature trails and discover Maleku culture. Includes equipment, guide, water, fruit and transport from selected hotels.',
    bring: "Clothes you don't mind getting dirty and closed shoes.",
    price: { mode: 'double', single: 98.31, double: 114.13 },
    status: 'draft',
    photo: {
      src: atvJungleMaleku,
      alt: 'Two riders on an ATV splashing through mud',
      position: 'center 58%',
    },
    gallery: [
      { src: malekuGallery, alt: 'Riders on ATVs along a forest trail', position: 'center' },
    ],
  },
  {
    slug: 'discovery-adventure',
    name: 'Discovery Adventure',
    categoryId: 'adventure',
    summary: 'Explore the volcanic surroundings of La Fortuna on an ATV.',
    bring: 'Comfortable clothes and closed shoes.',
    price: { mode: 'double', single: 114.13, double: 144.64 },
    status: 'draft',
    photo: {
      src: discoveryAdventure,
      alt: 'Arenal volcano beyond a garden',
      position: 'center 40%',
    },
  },
  {
    slug: 'coffee-chocolate-tour',
    name: 'Coffee & Chocolate Tour',
    categoryId: 'cultural',
    summary: 'Discover Costa Rican coffee and chocolate traditions, and how both are made.',
    bring: 'Comfortable clothes and closed shoes.',
    price: { mode: 'single', amount: 50 },
    status: 'draft',
  },
  {
    slug: 'combo-full-day',
    name: 'Combo Full Day',
    categoryId: 'full-day',
    summary: 'Combine activities in La Fortuna. Ask us for the available itinerary.',
    bring: 'Comfortable clothes and what you use about the itinerary.',
    price: { mode: 'single', amount: 198.88 },
    status: 'draft',
  },
]

export const tours: Tour[] = tourRecords.map((tour) => ({
  ...tour,
  id: tour.slug,
  currency: 'USD',
  translations: spanishTours[tour.slug] ? { es: spanishTours[tour.slug] } : undefined,
}))

export type HeroSlide = {
  id: string
  panels: Photo[]
}

export const heroSlides: HeroSlide[] = [
  {
    id: 'portada-1',
    panels: [
      { src: frogLeaf, alt: 'Red-eyed tree frog on a leaf', position: 'center 42%' },
      { src: arenalSunset, alt: 'Arenal volcano at sunset', position: 'center 40%' },
      { src: rioCeleste, alt: 'Waterfall pouring into turquoise water', position: 'center 45%' },
      { src: raftingHero, alt: 'Rafters paddling through a rapid', position: 'center 38%' },
    ],
  },
  {
    id: 'portada-2',
    panels: [
      { src: frogStem, alt: 'Red-eyed tree frog holding a stem', position: '32% center' },
      { src: bridgeHero, alt: 'Hanging bridge through the forest', position: 'center' },
      { src: atvJungleMaleku, alt: 'ATV crossing a muddy track', position: 'center 55%' },
      {
        src: arenalPanorama,
        alt: 'Wide view of Arenal and the surrounding hills',
        position: 'center',
      },
    ],
  },
  {
    id: 'portada-3',
    panels: [
      { src: forestVolcano, alt: 'Forest below a clouded volcano', position: 'center 30%' },
      { src: rioWater, alt: 'Turquoise water of Río Celeste', position: 'center' },
      { src: jacamar, alt: 'Bird perched above the river', position: 'center' },
      { src: safariPortada, alt: 'Safari float on the river', position: 'center' },
    ],
  },
  {
    id: 'portada-4',
    panels: [
      { src: arenalForest, alt: 'Arenal rising over the forest', position: 'center 32%' },
      { src: rioAerial, alt: 'Aerial view of the Río Celeste waterfall', position: 'center' },
      { src: bridgesWalk, alt: 'Visitor walking a hanging bridge', position: 'center' },
      { src: raftingClass, alt: 'Rafting team in whitewater', position: 'center 40%' },
    ],
  },
]

export const closingPhoto: Photo = {
  src: arenalForest,
  alt: 'Arenal volcano above the rainforest',
  position: 'center 38%',
}

export function categoryById(id: CategoryId) {
  const category = categories.find((item) => item.id === id)
  if (!category) {
    throw new Error(`Unknown category ${id}`)
  }
  return category
}

export function isPublishedTour(tour: Tour) {
  return tour.published !== false
}

export function publicTours() {
  return tours.filter(isPublishedTour)
}

export function tourBySlug(slug: string) {
  return tours.find((tour) => tour.slug === slug)
}

export function publicTourBySlug(slug: string) {
  const tour = tourBySlug(slug)
  return tour && isPublishedTour(tour) ? tour : undefined
}

export function toursInCategory(id: CategoryId) {
  return tours.filter((tour) => tour.categoryId === id)
}

export function formatMoney(amount: number) {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`
}

export function pricingOptionsFor(tour: Pick<Tour, 'price' | 'pricingOptions'>): PricingOption[] {
  if (tour.pricingOptions && tour.pricingOptions.length > 0) {
    return [...tour.pricingOptions]
  }
  if (tour.price.mode === 'single') {
    return [{ id: 'standard', label: 'Per person', amount: tour.price.amount }]
  }
  return [
    { id: 'single', label: 'Single', amount: tour.price.single },
    { id: 'double', label: 'Double', amount: tour.price.double },
  ]
}

export function formatTourPrice(price: TourPrice) {
  if (price.mode === 'single') {
    return formatMoney(price.amount)
  }
  return `${formatMoney(price.single)} individual / ${formatMoney(price.double)} doble`
}

export function formatAmount(amount: number) {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2)
}
