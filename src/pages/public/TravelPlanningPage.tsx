import { Link } from 'react-router'
import { MediaFrame } from '@/components/public/MediaFrame'
import { Container } from '@/components/ui/Container'
import { publicRoutes } from '@/constants/routes'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const notes = [
  { title: 'Where to stay', text: "Tell us the area, dates and kind of stay you're looking for." },
  { title: 'Where to eat', text: 'Share your preferences and any dietary needs.' },
  { title: 'What to do', text: 'Tell us your group size, interests and preferred pace.' },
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
      <p className="mt-4 max-w-2xl text-lg">
        Tell us what you have in mind for Costa Rica. We can help shape an itinerary for your group.
      </p>
      <MediaFrame pendingLabel="Official photo pending" className="mt-8 min-h-72 md:min-h-96 lg:min-h-[32rem]" />
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {notes.map((note) => (
          <li key={note.title} className="border border-forest/10 bg-ivory p-5">
            <h2 className="text-2xl">{note.title}</h2>
            <p className="mt-2 text-sm leading-relaxed">{note.text}</p>
          </li>
        ))}
      </ul>
      <Link
        to={publicRoutes.contact}
        className="mt-8 inline-flex bg-forest px-6 py-3.5 text-base text-ivory no-underline"
      >
        Discuss your itinerary
      </Link>
    </Container>
  )
}
