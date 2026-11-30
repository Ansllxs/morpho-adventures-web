import { brand } from '@/constants/brand'
import { Container } from '@/components/ui/Container'

export function PublicFooter() {
  return (
    <footer className="border-t border-forest/15">
      <Container className="flex flex-col gap-3 py-8 text-sm md:flex-row md:items-baseline md:justify-between">
        <p className="font-heading text-2xl text-forest">{brand.name}</p>
        <p>{brand.location}</p>
        <p>Tour reservations are arranged through WhatsApp.</p>
      </Container>
    </footer>
  )
}
