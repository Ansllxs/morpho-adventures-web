import { Link, useParams } from 'react-router'
import { MediaFrame } from '@/components/public/MediaFrame'
import { Container } from '@/components/ui/Container'
import { categoryById, formatTourPrice, tourBySlug } from '@/features/tours/catalog'
import { publicRoutes } from '@/constants/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function TourDetailPage() {
  const { slug } = useParams()
  const tour = slug ? tourBySlug(slug) : undefined
  useDocumentTitle(tour?.name ?? 'Tour')

  if (!tour) {
    return (
      <Container className="py-16">
        <h1 className="text-5xl">Page not found</h1>
        <p className="mt-4">This address is not part of the site.</p>
        <Link to={publicRoutes.tours} className="mt-6 inline-flex text-forest">
          Back to tours
        </Link>
      </Container>
    )
  }

  return (
    <Container className="py-12 md:py-16">
      <p className="text-xs tracking-[0.16em] text-forest uppercase">
        {categoryById(tour.categoryId).name}
      </p>
      <h1 className="mt-3 text-5xl lg:text-7xl">{tour.name}</h1>
      <p className="mt-3">{formatTourPrice(tour.price)}</p>
      <MediaFrame
        photo={tour.photo}
        pendingLabel="Official tour photo pending"
        className="mt-6 aspect-[16/8] min-h-52"
      />
      <p className="mt-6 max-w-2xl leading-relaxed">{tour.summary}</p>
      <h2 className="mt-6 text-2xl">What to bring</h2>
      <p className="mt-2">{tour.bring}</p>
      <button type="button" className="mt-8 bg-forest px-6 py-3.5 text-base text-ivory">
        Book on WhatsApp
      </button>
    </Container>
  )
}
