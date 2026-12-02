import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { PasswordField } from '@/components/admin/PasswordField'
import { Logo } from '@/components/public/Logo'
import { adminRoutes } from '@/constants/routes'
import { signInAdmin } from '@/features/auth/adminSession'
import { useDocumentLanguage } from '@/hooks/useDocumentLanguage'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AdminLoginPage() {
  useDocumentLanguage('es')
  useDocumentTitle('Iniciar sesión')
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
  const location = useLocation()
  const expired = (location.state as { reason?: string } | null)?.reason === 'expired'
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pendingRef.current) return
    pendingRef.current = true
    setPending(true)
    setMessage('')
    try {
      await signInAdmin(password)
      navigate(adminRoutes.dashboard)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo iniciar sesión.')
    } finally {
      pendingRef.current = false
      setPending(false)
    }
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
          {expired ? (
            <p className="mt-4 text-sm" role="status">
              La sesión expiró. Vuelve a ingresar.
            </p>
          ) : null}
          <PasswordField
            id="admin-password"
            label="Contraseña"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
            disabled={pending}
            className="mt-8"
          />
          {message ? (
            <p className="mt-4 text-sm" role="alert">
              {message}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className="mt-6 w-full bg-forest px-5 py-3 text-sm text-ivory disabled:opacity-60"
          >
            {pending ? 'Ingresando…' : 'Ingresar al panel'}
          </button>
        </form>
      </main>
    </div>
  )
}
