import { Link } from 'react-router'
import { Logo } from '@/components/public/Logo'
import { WhatsAppLink } from '@/components/public/WhatsAppLink'
import { Container } from '@/components/ui/Container'
import { publicNavigation } from '@/constants/navigation'
import { contactSettings } from '@/features/settings/contact'
import { contactMessage } from '@/features/settings/whatsapp'

export function PublicFooter() {
  const year = new Date().getFullYear()

  return (
    <footer data-stack-cover="true" className="relative z-30 border-t border-forest/10 bg-ivory text-forest">
      <Container className="grid gap-8 py-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-10">
        <Logo
          imageClassName="h-16 w-auto object-contain md:h-[4.5rem]"
          className="w-fit"
        />
        <div className="flex flex-col gap-5 md:items-end">
          <p className="text-sm text-forest">{contactSettings.location}</p>
          <WhatsAppLink
            message={contactMessage()}
            className="w-fit text-sm text-forest no-underline"
          >
            {contactSettings.whatsappDisplay}
          </WhatsAppLink>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm md:justify-end">
              {publicNavigation
                .filter((item) => item.to !== '/')
                .map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="text-forest no-underline">
                      {item.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>
        </div>
      </Container>
      <Container className="border-t border-forest/10 py-4">
        <p className="text-xs text-forest/70">© {year} Morpho Adventures</p>
      </Container>
    </footer>
  )
}
