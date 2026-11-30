import { Link } from 'react-router'
import { Container } from '@/components/ui/Container'
import { publicNavigation } from '@/constants/navigation'
import { contactSettings } from '@/features/settings/contact'

export function PublicFooter() {
  return (
    <footer className="bg-forest text-ivory">
      <Container className="flex flex-col gap-8 py-10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-heading text-3xl">Morpho Adventures</p>
          <p className="mt-3 text-sm text-ivory/80">{contactSettings.location}</p>
          <p className="text-sm text-ivory/80">Contact details pending</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {publicNavigation
              .filter((item) => item.to !== '/')
              .map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-ivory no-underline">
                    {item.label}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      </Container>
    </footer>
  )
}
