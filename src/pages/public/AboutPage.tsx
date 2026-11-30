import { Link } from 'react-router'
import { MediaFrame } from '@/components/public/MediaFrame'
import { Container } from '@/components/ui/Container'
import { publicRoutes } from '@/constants/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AboutPage() {
  useDocumentTitle('About')

  return (
    <Container className="py-12 md:py-16">
      <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
        <span className="h-px w-8 bg-gold" aria-hidden="true" />
        About us
      </p>
      <h1 className="mt-4 text-5xl md:text-6xl lg:text-7xl">Meet Morpho Adventures</h1>
      <p className="mt-4 max-w-2xl text-lg">
        Tours and travel planning in La Fortuna, Costa Rica. Explore the area at a pace that suits
        your trip.
      </p>
      <MediaFrame
        pendingLabel="Official team photo pending"
        className="mt-8 min-h-72 md:min-h-96 lg:min-h-[32rem]"
      />
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        <li className="border border-forest/10 p-5">
          <h2 className="text-2xl">Explore La Fortuna</h2>
          <p className="mt-2 text-sm">
            Find rainforest walks, river adventures, cultural visits and full-day experiences.
          </p>
        </li>
        <li className="border border-forest/10 p-5">
          <h2 className="text-2xl">Plan your trip</h2>
          <p className="mt-2 text-sm">Ask us to help organize tours, accommodation and dining.</p>
        </li>
      </ul>
      <Link
        to={publicRoutes.tours}
        className="mt-8 inline-flex bg-forest px-6 py-3.5 text-base text-ivory no-underline"
      >
        Explore the tours
      </Link>
    </Container>
  )
}
