import { Link } from 'react-router'
import { HeroCollage } from '@/components/public/HeroCollage'
import { StackedSection } from '@/components/public/StackedSection'
import { MediaFrame } from '@/components/public/MediaFrame'
import { Container } from '@/components/ui/Container'
import { categories, closingPhoto } from '@/features/tours/catalog'
import { publicRoutes } from '@/constants/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function HomePage() {
  useDocumentTitle('Home')


  return (
    <>
      <div className="xl:h-[calc((100svh-var(--header-height))*2)]">
      <section className="flex min-h-[calc(100svh-var(--header-height))] items-start xl:sticky xl:top-[var(--header-height)] xl:z-0 xl:h-[calc(100svh-var(--header-height))] xl:min-h-0">
      <Container className="grid w-full items-center gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,0.44fr)_minmax(0,0.56fr)] lg:gap-8 lg:px-[clamp(2.5rem,3.2vw,4rem)] xl:pt-8 xl:pb-6">
        <div>
          <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            La Fortuna, Costa Rica
          </p>
          <h1 className="mt-4 text-[clamp(2.5rem,6.2vw,3.25rem)] leading-[0.98] lg:mt-4 lg:text-[clamp(4.05rem,4.6vw,5.25rem)]">
            Nature, Adventure
            <br />
            <span className="text-gold italic">& Authentic</span>
            <br />
            Experiences
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed lg:mt-5 lg:text-lg">
            Discover the best tours and nature experiences in the heart of Costa Rica.
          </p>
          <Link
            to={publicRoutes.tours}
            className="mt-6 inline-flex bg-forest px-6 py-3.5 text-base text-ivory no-underline lg:mt-7"
          >
            Explore Our Tours
          </Link>
        </div>
        <HeroCollage />
      </Container>
      </section>
      </div>

      <StackedSection zIndex={10} overHero hold className="bg-ivory">
      <Container className="pt-8 pb-16 lg:pb-24 xl:pt-[calc(var(--header-height)+1.25rem)]">
        <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
          <span className="h-px w-8 bg-gold" aria-hidden="true" />
          Our tours
        </p>
        <h2 className="mt-4 text-4xl md:text-5xl lg:text-6xl">Explore La Fortuna</h2>
        <p className="mt-3 text-base">
          A curated collection of experiences for every kind of traveler.
        </p>
        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                to={`${publicRoutes.tours}?category=${category.id}`}
                className="group block no-underline"
              >
                <MediaFrame
                  photo={category.photo}
                  pendingLabel="Official photo pending"
                  className="aspect-[4/5]"
                />
                <span className="flex items-end justify-between gap-3 bg-forest px-3 py-3 text-sm leading-snug text-ivory">
                  {category.homeLabel}
                  <span aria-hidden="true">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
      </StackedSection>

      <StackedSection zIndex={20} cover hold className="bg-ivory">
      <Container className="grid items-center gap-10 pb-16 lg:grid-cols-2 lg:gap-16 lg:pb-24">
        <MediaFrame pendingLabel="Official photo pending" className="min-h-72 lg:min-h-[28rem]" />
        <div>
          <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            Travel planning
          </p>
          <h2 className="mt-4 text-4xl md:text-5xl lg:text-6xl">More Than Tours</h2>
          <p className="mt-4 max-w-md text-lg">
            From accommodation and dining to an itinerary built around your trip.
          </p>
          <Link
            to={publicRoutes.travelPlanning}
            className="mt-8 inline-flex border border-forest/20 bg-ivory px-6 py-3.5 text-base text-forest no-underline"
          >
            Plan Your Trip
          </Link>
        </div>
      </Container>
      </StackedSection>

      <StackedSection zIndex={30} cover className="bg-forest text-ivory">
      <section className="bg-forest text-ivory">
        <div className="grid lg:grid-cols-2">
          <div className="py-14 pr-[clamp(1.25rem,2.5vw,3.5rem)] pl-[max(1.25rem,calc((100vw-1600px)/2+clamp(1.25rem,2.5vw,3.5rem)))] lg:py-24">
            <h2 className="max-w-xl text-4xl text-ivory md:text-5xl lg:text-6xl">
              Ready for your next adventure?
            </h2>
            <Link
              to={publicRoutes.contact}
              className="mt-8 inline-flex bg-ivory px-6 py-3.5 text-base text-forest no-underline"
            >
              Book on WhatsApp
            </Link>
          </div>
          <MediaFrame
            photo={closingPhoto}
            pendingLabel="Official photo pending"
            className="min-h-72 lg:min-h-full"
          />
        </div>
      </section>
      </StackedSection>
    </>
  )
}
