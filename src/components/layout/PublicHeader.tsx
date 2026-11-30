import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { Logo } from '@/components/public/Logo'
import { Container } from '@/components/ui/Container'
import { publicNavigation } from '@/constants/navigation'
import { publicRoutes } from '@/constants/routes'
import { cn } from '@/utils/cn'

export function PublicHeader() {
  const location = useLocation()
  return <PublicHeaderBar key={location.pathname} />
}

function PublicHeaderBar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="border-b border-forest/10 bg-ivory">
      <Container className="flex items-center justify-between gap-6 py-5 lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center lg:gap-10">
        <Logo imageClassName="h-[4.375rem] lg:h-[4.5rem] xl:h-20" />
        <nav aria-label="Primary" className="hidden lg:block lg:justify-self-center">
          <ul className="flex items-center gap-8 xl:gap-12">
            {publicNavigation.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={'end' in item ? item.end : false}
                  className={({ isActive }) =>
                    cn(
                      'text-base text-charcoal no-underline',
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
        <Link
          to={publicRoutes.contact}
          className="hidden bg-forest px-6 py-3.5 text-base text-ivory no-underline lg:inline-flex"
        >
          Book on WhatsApp
        </Link>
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
            <Link
              to={publicRoutes.contact}
              onClick={() => setOpen(false)}
              className="mt-3 bg-forest px-6 py-3.5 text-center text-base text-ivory no-underline"
            >
              Book on WhatsApp
            </Link>
          </Container>
        </nav>
      ) : null}
    </header>
  )
}
