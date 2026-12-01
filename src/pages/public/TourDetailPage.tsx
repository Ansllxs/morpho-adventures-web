import { useParams } from 'react-router'
import { CatalogNotice } from '@/components/public/CatalogNotice'
import { TourDetails } from '@/components/public/TourDetails'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { localizedTour } from '@/features/tours/localize'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useLanguage } from '@/i18n/useLanguage'

export function TourDetailPage() {
  const { slug } = useParams()
  const { language, t } = useLanguage()
  const { status, tours } = usePublicCatalog()
  const tour = slug ? tours.find((item) => item.slug === slug && item.status === 'published') : undefined
  useDocumentTitle(
    status === 'loading'
      ? t('catalog.loading')
      : tour
        ? localizedTour(tour, language).name
        : t('notFound.title'),
  )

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
