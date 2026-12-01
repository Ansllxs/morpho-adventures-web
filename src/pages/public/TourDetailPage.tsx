import { useParams } from 'react-router'
import { TourDetails } from '@/components/public/TourDetails'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { publicTourBySlug } from '@/features/tours/catalog'
import { localizedTour } from '@/features/tours/localize'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useLanguage } from '@/i18n/useLanguage'

export function TourDetailPage() {
  const { slug } = useParams()
  const { language, t } = useLanguage()
  const tour = slug ? publicTourBySlug(slug) : undefined
  useDocumentTitle(tour ? localizedTour(tour, language).name : t('notFound.title'))

  if (!tour) {
    return <NotFoundPage />
  }

  return <TourDetails tour={tour} />
}
