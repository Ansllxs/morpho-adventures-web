import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { useLanguage } from '@/i18n/useLanguage'
import {
  breadcrumbNode,
  organizationNode,
  structuredGraph,
  websiteNode,
  type Breadcrumb,
} from '@/features/seo/structuredData'
import { usePageMeta } from '@/features/seo/usePageMeta'

export function siteOrigin() {
  const configured = import.meta.env.VITE_SITE_URL?.trim().replace(/\/$/, '')
  if (configured) return configured
  return window.location.origin
}

type PublicPageInput = {
  title: string
  description: string
  path: string
  crumbs?: Breadcrumb[]
  image?: string
  imageAlt?: string
  index?: boolean
  extra?: object[]
}

export function usePublicPage({ title, description, path, crumbs, image, imageAlt, index = true, extra = [] }: PublicPageInput) {
  const { language } = useLanguage()
  const { settings } = usePublicCatalog()
  const origin = siteOrigin()
  const nodes = [
    organizationNode(origin, settings),
    websiteNode(origin),
    ...(crumbs && crumbs.length > 0 ? [breadcrumbNode(origin, crumbs)] : []),
    ...extra,
  ]

  usePageMeta({
    title,
    description,
    path,
    image,
    imageAlt,
    index,
    locale: language === 'es' ? 'es_CR' : 'en_US',
    structuredData: structuredGraph(nodes),
  })
}
