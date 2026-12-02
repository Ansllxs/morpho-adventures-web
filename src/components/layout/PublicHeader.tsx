import { useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { LanguageSwitch } from '@/components/public/LanguageSwitch'
import { Logo } from '@/components/public/Logo'
import { WhatsAppLink } from '@/components/public/WhatsAppLink'
import { publicRoutes } from '@/constants/routes'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { generalBookingMessage } from '@/features/settings/whatsapp'
import { Container } from '@/components/ui/Container'
import { publicNavigation } from '@/constants/navigation'
import { useLanguage } from '@/i18n/useLanguage'
import type { MessageKey } from '@/i18n/messages'
import { cn } from '@/utils/cn'

const navLabels: Record<string, MessageKey> = {
  [publicRoutes.home]: 'nav.home',
  [publicRoutes.tours]: 'nav.tours',
  [publicRoutes.travelPlanning]: 'nav.planning',
  [publicRoutes.about]: 'nav.about',
  [publicRoutes.contact]: 'nav.contact',
}

export function PublicHeader() {
  const location = useLocation()
  return <PublicHeaderBar key={location.pathname} />
}

function PublicHeaderBar() {
  const [open, setOpen] = useState(false)
  const { language, t } = useLanguage()
  const { settings } = usePublicCatalog()

  return (
    <header className="sticky top-0 z-40 bg-ivory">
      <Container className="flex h-[var(--header-height)] items-center justify-between gap-4 lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center lg:gap-6 lg:px-[clamp(2.5rem,3.2vw,4rem)]">
        <Logo
          className="items-center"
          imageClassName="block h-[3.6rem] max-h-[3.6rem] w-auto object-contain object-left lg:h-[5.1rem] lg:max-h-[5.1rem]"
        />
        <nav aria-label={t('nav.primary')} className="hidden lg:block lg:justify-self-center">
          <ul className="flex items-center justify-center gap-5 xl:gap-8">
            {publicNavigation.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={'end' in item ? item.end : false}
                  className={({ isActive }) =>
                    cn(
                      'text-[0.9375rem] whitespace-nowrap text-charcoal no-underline xl:text-base',
                      isActive &&
                        'text-forest underline decoration-gold decoration-1 underline-offset-8',
                    )
                  }
                >
                  {t(navLabels[item.to])}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-4">
          <LanguageSwitch className="hidden lg:inline-flex" />
          <WhatsAppLink
            message={generalBookingMessage(language, settings?.whatsappTemplates)}
            className="hidden items-center bg-forest px-6 py-3.5 text-base text-ivory no-underline lg:inline-flex"
          >
            {t('cta.whatsapp')}
          </WhatsAppLink>
          <button
            type="button"
            className="border border-forest/20 px-3 py-2 text-sm text-forest lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? t('nav.close') : t('nav.menu')}
          </button>
        </div>
      </Container>
      {open ? (
        <nav
          id="mobile-navigation"
          aria-label={t('nav.primary')}
          className="border-t border-forest/10 lg:hidden"
        >
          <Container className="flex flex-col gap-1 py-4">
            <LanguageSwitch className="inline-flex py-2" />
            {publicNavigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={'end' in item ? item.end : false}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'py-3 text-base text-charcoal no-underline',
                    isActive && 'text-forest underline decoration-gold underline-offset-4',
                  )
                }
              >
                {t(navLabels[item.to])}
              </NavLink>
            ))}
            <WhatsAppLink
              message={generalBookingMessage(language, settings?.whatsappTemplates)}
              onClick={() => setOpen(false)}
              className="mt-3 bg-forest px-6 py-3.5 text-center text-base text-ivory no-underline"
            >
              {t('cta.whatsapp')}
            </WhatsAppLink>
          </Container>
        </nav>
      ) : null}
    </header>
  )
}
