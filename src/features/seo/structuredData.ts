import type { PublicSettings } from '@/features/catalog/publicCatalog'
import type { PricingOption, Tour } from '@/features/tours/catalog'
import { brand } from '@/constants/brand'

export type Breadcrumb = {
  name: string
  path: string
}

type OfferInput = {
  '@type': 'Offer'
  name: string
  price: number
  priceCurrency: string
  url: string
}

function digits(value: string) {
  return value.replace(/\D/g, '')
}

export function organizationNode(origin: string, settings: PublicSettings | null) {
  const sameAs = [settings?.instagramUrl, settings?.facebookUrl].filter((value): value is string => Boolean(value))
  const telephone = settings?.whatsappNumber ? `+${digits(settings.whatsappNumber)}` : undefined
  return {
    '@type': ['Organization', 'TravelAgency'],
    '@id': `${origin}/#organization`,
    name: brand.name,
    url: `${origin}/`,
    ...(settings?.location ? { areaServed: settings.location } : {}),
    ...(settings?.email ? { email: settings.email } : {}),
    ...(telephone ? { telephone } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  }
}

export function websiteNode(origin: string) {
  return {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    name: brand.name,
    url: `${origin}/`,
    publisher: { '@id': `${origin}/#organization` },
  }
}

export function breadcrumbNode(origin: string, crumbs: Breadcrumb[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: new URL(crumb.path, origin).toString(),
    })),
  }
}

export function tourNode(origin: string, path: string, tour: Tour, description: string, image: string | undefined, offers: OfferInput[]) {
  const url = new URL(path, origin).toString()
  return {
    '@type': 'TouristTrip',
    name: tour.name,
    description,
    url,
    ...(image ? { image } : {}),
    provider: { '@id': `${origin}/#organization` },
    ...(offers.length > 0 ? { offers } : {}),
  }
}

export function offerNodes(url: string, currency: string, options: PricingOption[]): OfferInput[] {
  return options
    .filter((option) => option.amount > 0 && option.label.trim())
    .map((option) => ({
      '@type': 'Offer' as const,
      name: option.label,
      price: option.amount,
      priceCurrency: currency,
      url,
    }))
}

export function structuredGraph(nodes: object[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  }
}
