import { MediaFrame } from '@/components/public/MediaFrame'
import { WhatsAppLink } from '@/components/public/WhatsAppLink'
import { Container } from '@/components/ui/Container'
import tropicalLodge from '@/assets/accommodation/tropical-lodge-evening.jpg'
import {
  accommodationMessage,
  diningMessage,
  itineraryMessage,
} from '@/features/settings/whatsapp'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const services = [
  {
    title: 'Accommodation assistance',
    text: 'We help you look for vacation rentals, houses, cabins and Airbnb-style stays around La Fortuna. Morpho Adventures does not own these properties. We help you contact the right place for your trip.',
    message: accommodationMessage(),
    action: 'Ask about accommodation',
  },
  {
    title: 'Restaurant recommendations',
    text: 'Tell us how you like to eat and we can suggest restaurants in La Fortuna and help with a reservation. We do not publish a partner list here.',
    message: diningMessage(),
    action: 'Ask about restaurants',
  },
  {
    title: 'A personalized itinerary',
    text: 'Share your dates, group and pace. We can help organize tours and the rest of a trip to Costa Rica around what you actually want to do.',
    message: itineraryMessage(),
    action: 'Plan your itinerary',
  },
]

export function TravelPlanningPage() {
  useDocumentTitle('Travel planning')

  return (
    <Container className="py-12 md:py-16">
      <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
        <span className="h-px w-8 bg-gold" aria-hidden="true" />
        Travel planning
      </p>
      <h1 className="mt-4 text-5xl md:text-6xl lg:text-7xl">More Than Tours</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed">
        Morpho Adventures also helps with the rest of a trip: where to stay, where to eat and how
        to shape the days in between. Tell us what you need and we will reply on WhatsApp.
      </p>
      <MediaFrame
        photo={{
          src: tropicalLodge,
          alt: 'A tropical lodge at dusk, shown as an example of the kind of stay we can help you find',
          position: 'center 45%',
        }}
        pendingLabel="Official photo pending"
        className="mt-8 min-h-72 md:min-h-96 lg:min-h-[28rem]"
      />
      <p className="mt-3 max-w-2xl text-sm text-charcoal/80">
        The photograph is an illustration of a tropical stay. It is not a Morpho Adventures
        property and it is not a confirmed accommodation partner.
      </p>
      <ul className="mt-8 grid gap-4 lg:grid-cols-3">
        {services.map((service) => (
          <li key={service.title} className="flex flex-col border border-forest/10 bg-ivory p-5">
            <h2 className="text-2xl">{service.title}</h2>
            <p className="mt-3 flex-1 text-sm leading-relaxed">{service.text}</p>
            <WhatsAppLink
              message={service.message}
              className="mt-6 inline-flex w-fit bg-forest px-5 py-3 text-sm text-ivory no-underline"
            >
              {service.action}
            </WhatsAppLink>
          </li>
        ))}
      </ul>
    </Container>
  )
}
