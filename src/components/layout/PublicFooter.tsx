import { Link } from 'react-router'
import { Logo } from '@/components/public/Logo'
import { WhatsAppLink } from '@/components/public/WhatsAppLink'
import { Container } from '@/components/ui/Container'
import { publicRoutes } from '@/constants/routes'
import { publicNavigation } from '@/constants/navigation'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { contactMessage } from '@/features/settings/whatsapp'
import { useLanguage } from '@/i18n/useLanguage'
import type { MessageKey } from '@/i18n/messages'

const navLabels: Record<string, MessageKey> = {
  [publicRoutes.home]: 'nav.home',
  [publicRoutes.tours]: 'nav.tours',
  [publicRoutes.travelPlanning]: 'nav.planning',
  [publicRoutes.about]: 'nav.about',
  [publicRoutes.contact]: 'nav.contact',
}

export function PublicFooter() {
  const year = new Date().getFullYear()
  const { language, t } = useLanguage()
  const { settings } = usePublicCatalog()

  return (
    <footer data-stack-cover="true" className="relative z-30 border-t border-forest/10 bg-ivory text-forest">
      <Container className="grid gap-8 py-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-10">
        <Logo
          imageClassName="h-16 w-auto object-contain md:h-[4.5rem]"
          className="w-fit"
        />
        <div className="flex flex-col gap-5 md:items-end">
          <p className="text-sm text-forest">{settings?.location}</p>
          <WhatsAppLink
            message={contactMessage(language, settings?.whatsappTemplates)}
            className="w-fit text-sm text-forest no-underline"
          >
            {settings?.whatsappDisplay}
          </WhatsAppLink>
          {settings?.instagramUrl ? (
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-2 text-sm text-forest no-underline"
            >
              <InstagramMark />
              {settings.instagramHandle}
            </a>
          ) : (
            <p className="inline-flex w-fit items-center gap-2 text-sm text-forest">
              <InstagramMark />
              {settings?.instagramHandle}
            </p>
          )}
          <nav aria-label={t('nav.footer')}>
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm md:justify-end">
              {publicNavigation
                .filter((item) => item.to !== '/')
                .map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="text-forest no-underline">
                      {t(navLabels[item.to])}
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

function InstagramMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current">
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="4" strokeWidth="1.6" />
      <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  )
}
