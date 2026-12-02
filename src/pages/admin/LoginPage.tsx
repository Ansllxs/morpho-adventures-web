import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { PasswordField } from '@/components/admin/PasswordField'
import { Logo } from '@/components/public/Logo'
import { adminRoutes } from '@/constants/routes'
import { signInAdmin } from '@/features/auth/adminSession'
import {
  msUntilNextCostaRicaMonday,
  selectWeeklyTourPhoto,
  signWeeklyTourPhoto,
} from '@/features/auth/weeklyTourPhoto'
import { useDocumentLanguage } from '@/hooks/useDocumentLanguage'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import fallbackPhoto from '@/assets/optimized/public/bridges-walk-960.webp'

function LoginPhotograph() {
  const [photo, setPhoto] = useState<{ src: string; position: string } | null>(null)
  const pathRef = useRef<string | null>(null)
  const renewedRef = useRef(false)

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)')
    let cancelled = false
    let generation = 0
    let refreshTimer = 0
    let weekTimer = 0

    function showFallback() {
      pathRef.current = null
      setPhoto({ src: fallbackPhoto, position: 'center' })
    }

    function scheduleRefresh(path: string, delay: number) {
      window.clearTimeout(refreshTimer)
      refreshTimer = window.setTimeout(() => {
        void renew(path)
      }, delay)
    }

    async function renew(path: string) {
      const signed = await signWeeklyTourPhoto(path)
      if (cancelled || pathRef.current !== path) return
      if (!signed) {
        showFallback()
        return
      }
      renewedRef.current = false
      setPhoto((current) => ({ src: signed.url, position: current?.position || 'center' }))
      scheduleRefresh(path, signed.refreshAfterMs)
    }

    async function showWeek() {
      const request = ++generation
      const selected = await selectWeeklyTourPhoto()
      if (cancelled || request !== generation) return
      if (!selected) {
        showFallback()
        return
      }
      pathRef.current = selected.path
      renewedRef.current = false
      setPhoto({ src: selected.url, position: selected.position })
      scheduleRefresh(selected.path, selected.refreshAfterMs)
      window.clearTimeout(weekTimer)
      weekTimer = window.setTimeout(() => {
        void showWeek()
      }, msUntilNextCostaRicaMonday())
    }

    function start() {
      window.clearTimeout(refreshTimer)
      window.clearTimeout(weekTimer)
      if (!desktop.matches) return
      void showWeek()
    }

    start()
    desktop.addEventListener('change', start)
    return () => {
      cancelled = true
      desktop.removeEventListener('change', start)
      window.clearTimeout(refreshTimer)
      window.clearTimeout(weekTimer)
    }
  }, [])

  function onError() {
    const path = pathRef.current
    if (path && !renewedRef.current) {
      renewedRef.current = true
      void signWeeklyTourPhoto(path).then((signed) => {
        if (pathRef.current !== path) return
        if (signed) {
          setPhoto((current) => ({ src: signed.url, position: current?.position || 'center' }))
          return
        }
        pathRef.current = null
        setPhoto({ src: fallbackPhoto, position: 'center' })
      })
      return
    }
    if (photo?.src === fallbackPhoto) return
    pathRef.current = null
    setPhoto({ src: fallbackPhoto, position: 'center' })
  }

  return (
    <div className="relative min-h-0 flex-1 bg-[#e4eadb]">
      {photo ? (
        <img
          src={photo.src}
          alt="Fotografía de un tour de Morpho Adventures"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: photo.position }}
          onError={onError}
        />
      ) : null}
    </div>
  )
}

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
        <LoginPhotograph />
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
