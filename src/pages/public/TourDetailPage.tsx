import { useParams } from 'react-router'
import { CatalogNotice } from '@/components/public/CatalogNotice'
import { TourDetails } from '@/components/public/TourDetails'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { offerNodes, tourNode } from '@/features/seo/structuredData'
import { siteOrigin, usePublicPage } from '@/features/seo/usePublicPage'
import { tourSections } from '@/features/tours/content'
import { useLanguage } from '@/i18n/useLanguage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export function TourDetailPage() {
  const { slug } = useParams()
  const { language, t } = useLanguage()
  const { status, tours, categories } = usePublicCatalog()
  const tour = slug ? tours.find((item) => item.slug === slug && item.status === 'published') : undefined
  const sections = tour ? tourSections(tour, language, categories) : undefined
  const path = `/tours/${tour?.slug ?? slug ?? ''}`
  const origin = siteOrigin()
  const url = new URL(path, origin).toString()

  usePublicPage({
    title: status !== 'ready' ? t('catalog.loading') : sections?.tour.name ?? t('notFound.title'),
    description: sections?.tour.summary || t('meta.tours'),
    path,
    image: sections?.cover?.src,
    imageAlt: sections?.cover?.alt,
    index: status !== 'ready' || Boolean(tour),
    crumbs: [
      { name: t('nav.home'), path: '/' },
      { name: t('nav.tours'), path: '/tours' },
      ...(sections ? [{ name: sections.tour.name, path }] : []),
    ],
    extra: sections
      ? [
          tourNode(
            origin,
            path,
            sections.tour,
            sections.tour.summary,
            sections.cover ? new URL(sections.cover.src, origin).toString() : undefined,
            offerNodes(url, tour?.currency ?? 'USD', sections.prices),
          ),
        ]
      : [],
  })

  if (status !== 'ready') {
    return (
      <div className="px-5 py-16">
        <CatalogNotice>{null}</CatalogNotice>
      </div>
    )
  }

  if (!tour) return <NotFoundPage />

  return <TourDetails tour={tour} />
}
