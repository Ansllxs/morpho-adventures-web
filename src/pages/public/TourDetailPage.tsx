import { useParams } from 'react-router'
import { TourDetails } from '@/components/public/TourDetails'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { publicTourBySlug } from '@/features/tours/catalog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function TourDetailPage() {
  const { slug } = useParams()
  const tour = slug ? publicTourBySlug(slug) : undefined
  useDocumentTitle(tour?.name ?? 'Page not found')

  if (!tour) {
    return <NotFoundPage />
  }

  return <TourDetails tour={tour} />
}
