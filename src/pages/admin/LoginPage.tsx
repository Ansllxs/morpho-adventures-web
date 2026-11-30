import type { FormEvent } from 'react'
import { Link } from 'react-router'
import { Logo } from '@/components/public/Logo'
import { adminRoutes } from '@/constants/routes'
import { useDocumentLanguage } from '@/hooks/useDocumentLanguage'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AdminLoginPage() {
  useDocumentLanguage('es')
  useDocumentTitle('Iniciar sesión')

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden bg-[#e4eadb] lg:flex lg:flex-col">
        <div className="flex flex-1 items-end px-8 pb-8 text-sm text-forest">
          Foto oficial pendiente
        </div>
        <div className="bg-forest px-10 py-12 text-ivory">
          <p className="font-heading text-5xl">Morpho Adventures</p>
          <p className="mt-3 text-sm text-ivory/80">La Fortuna, Costa Rica</p>
        </div>
      </section>
      <main id="main-content" className="flex items-center justify-center px-6 py-16">
        <form onSubmit={onSubmit} className="w-full max-w-md" noValidate>
          <Logo />
          <h1 className="mt-8 text-5xl">Iniciar sesión</h1>
          <p className="mt-3 text-sm">Accede al panel de Morpho Adventures.</p>
          <label className="mt-8 block text-sm" htmlFor="admin-email">
            Correo electrónico
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="Tu correo de administrador"
              className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
            />
          </label>
          <label className="mt-5 block text-sm" htmlFor="admin-password">
            Contraseña
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Escribe tu contraseña"
              className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
            />
          </label>
          <Link to={adminRoutes.recover} className="mt-4 inline-flex text-sm text-forest">
            ¿Olvidaste tu contraseña?
          </Link>
          <button type="submit" className="mt-6 w-full bg-forest px-5 py-3 text-sm text-ivory">
            Iniciar sesión
          </button>
        </form>
      </main>
    </div>
  )
}
