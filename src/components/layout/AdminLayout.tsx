import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { adminNavigation } from '@/constants/navigation'
import { adminRoutes, publicRoutes } from '@/constants/routes'
import { signOutAdmin } from '@/features/auth/adminSession'
import { useDocumentLanguage } from '@/hooks/useDocumentLanguage'
import { cn } from '@/utils/cn'

export function AdminLayout() {
  useDocumentLanguage('es')
  useEffect(() => {
    let robots = document.head.querySelector('meta[name="robots"]')
    if (!robots) {
      robots = document.createElement('meta')
      robots.setAttribute('name', 'robots')
      document.head.append(robots)
    }
    robots.setAttribute('content', 'noindex,nofollow')
  }, [])
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [signOutError, setSignOutError] = useState('')

  async function signOut() {
    setSignOutError('')
    try {
      await signOutAdmin()
      navigate(adminRoutes.login)
    } catch (error) {
      setSignOutError(
        error instanceof Error ? error.message : 'No se pudo cerrar la sesión. Inténtalo de nuevo.',
      )
    }
  }

  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="bg-forest text-ivory lg:min-h-screen">
        <div className="flex items-center justify-between px-5 py-6">
          <div>
            <p className="font-heading text-2xl leading-none">Morpho Adventures</p>
            <p className="mt-2 text-xs tracking-wide text-gold">Administración</p>
          </div>
          <button
            type="button"
            className="border border-ivory/30 px-3 py-2 text-sm lg:hidden"
            aria-expanded={open}
            aria-controls="admin-navigation"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Cerrar' : 'Menú'}
          </button>
        </div>
        <nav
          id="admin-navigation"
          aria-label="Administración"
          className={cn('px-3 pb-8', open ? 'block' : 'hidden lg:block')}
        >
          <ul className="flex flex-col gap-1">
            {adminNavigation.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={'end' in item ? item.end : false}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'block px-3 py-3 text-sm no-underline',
                      isActive ? 'bg-white/10 text-ivory' : 'text-ivory/85',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col gap-3 px-3 text-sm">
            <Link to={publicRoutes.home} className="text-ivory/80 no-underline">
              Ver sitio público
            </Link>
            <button type="button" onClick={signOut} className="text-left text-ivory/80">
              Cerrar sesión
            </button>
            {signOutError ? (
              <p className="text-xs text-ivory" role="alert">
                {signOutError}
              </p>
            ) : null}
          </div>
        </nav>
      </aside>
      <div className="min-w-0 overflow-x-clip px-5 py-8 md:px-8 lg:px-10">
        <main id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
