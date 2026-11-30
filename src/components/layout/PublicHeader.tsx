import { useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Logo } from '@/components/public/Logo'
import { WhatsAppLink } from '@/components/public/WhatsAppLink'
import { generalBookingMessage } from '@/features/settings/whatsapp'
import { Container } from '@/components/ui/Container'
import { publicNavigation } from '@/constants/navigation'
import { cn } from '@/utils/cn'

export function PublicHeader() {
  const location = useLocation()
  return <PublicHeaderBar key={location.pathname} />
}

function PublicHeaderBar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 bg-ivory">
      <Container className="flex h-[var(--header-height)] items-center justify-between gap-4 lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center lg:gap-8 lg:px-[clamp(2.5rem,3.2vw,4rem)]">
        <Logo
          className="items-center"
          imageClassName="block h-[3.6rem] max-h-[3.6rem] w-auto object-contain object-left lg:h-[5.1rem] lg:max-h-[5.1rem]"
        />
        <nav aria-label="Primary" className="hidden lg:block lg:justify-self-center">
          <ul className="flex items-center justify-center gap-6 xl:gap-10">
            {publicNavigation.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={'end' in item ? item.end : false}
                  className={({ isActive }) =>
                    cn(
                      'text-[0.9375rem] text-charcoal no-underline xl:text-base',
                      isActive &&
                        'text-forest underline decoration-gold decoration-1 underline-offset-8',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <WhatsAppLink
          message={generalBookingMessage()}
          className="hidden items-center bg-forest px-6 py-3.5 text-base text-ivory no-underline lg:inline-flex"
        >
          Book on WhatsApp
        </WhatsAppLink>
        <button
          type="button"
          className="border border-forest/20 px-3 py-2 text-sm text-forest lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </Container>
      {open ? (
        <nav
          id="mobile-navigation"
          aria-label="Primary"
          className="border-t border-forest/10 lg:hidden"
        >
          <Container className="flex flex-col gap-1 py-4">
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
                {item.label}
              </NavLink>
            ))}
            <WhatsAppLink
              message={generalBookingMessage()}
              onClick={() => setOpen(false)}
              className="mt-3 bg-forest px-6 py-3.5 text-center text-base text-ivory no-underline"
            >
              Book on WhatsApp
            </WhatsAppLink>
          </Container>
        </nav>
      ) : null}
    </header>
  )
}
