import { useRef, useState, type FormEvent } from 'react'
import { PasswordField } from '@/components/admin/PasswordField'
import { PasswordChangedSessionsError, changeAdminPassword } from '@/features/auth/adminSession'
import { contactSettings } from '@/features/settings/contact'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const minimumPasswordLength = 8

export function AdminSettingsPage() {
  useDocumentTitle('Configuración')
  const [generalMessage, setGeneralMessage] = useState<string>(contactSettings.generalMessage)
  const [tourMessage, setTourMessage] = useState<string>(contactSettings.tourMessage)
  const [location, setLocation] = useState<string>(contactSettings.location)
  const [currentPassword, setCurrentPassword] = useState('')
  const [nextPassword, setNextPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [contactMessage, setContactMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordUpdated, setPasswordUpdated] = useState(false)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)

  function onContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setContactMessage(
      'Estos cambios se quedan en esta pantalla. Guardar la configuración requiere conectar Supabase. No se ha guardado nada.',
    )
  }

  async function onPasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pendingRef.current) return

    setPasswordUpdated(false)
    const validation = validatePasswordChange(currentPassword, nextPassword, confirmPassword)
    if (validation) {
      setPasswordMessage(validation)
      return
    }

    pendingRef.current = true
    setPending(true)
    setPasswordMessage('')
    try {
      await changeAdminPassword(currentPassword, nextPassword)
      setCurrentPassword('')
      setNextPassword('')
      setConfirmPassword('')
      setPasswordUpdated(true)
      setPasswordMessage('La contraseña se actualizó correctamente.')
    } catch (error) {
      if (error instanceof PasswordChangedSessionsError) {
        setCurrentPassword('')
        setNextPassword('')
        setConfirmPassword('')
      }
      setPasswordUpdated(false)
      setPasswordMessage(
        error instanceof Error ? error.message : 'No se pudo actualizar la contraseña.',
      )
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-5xl md:text-6xl">Configuración</h1>

      <form onSubmit={onContactSubmit} noValidate>
        <h2 className="mt-8 text-3xl">Información de contacto</h2>
        <h3 className="mt-8 text-3xl">WhatsApp global</h3>
        <label className="mt-5 block text-sm" htmlFor="whatsapp-number">
          Número con código de país
          <input
            id="whatsapp-number"
            value=""
            readOnly
            placeholder={contactSettings.whatsappNumberLabel}
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        <label className="mt-5 block text-sm" htmlFor="general-message">
          Mensaje general
          <input
            id="general-message"
            value={generalMessage}
            onChange={(event) => setGeneralMessage(event.target.value)}
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        <label className="mt-5 block text-sm" htmlFor="tour-message">
          Mensaje para tours
          <input
            id="tour-message"
            value={tourMessage}
            onChange={(event) => setTourMessage(event.target.value)}
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        <p className="mt-4 text-sm leading-relaxed">
          El número se usa en todos los botones de WhatsApp. {'{tour}'} se reemplaza por el nombre
          de la experiencia.
        </p>
        <h3 className="mt-8 text-3xl">Datos públicos</h3>
        <label className="mt-5 block text-sm" htmlFor="public-email">
          Correo
          <input
            id="public-email"
            value=""
            readOnly
            placeholder={contactSettings.emailLabel}
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        <label className="mt-5 block text-sm" htmlFor="public-location">
          Ubicación
          <input
            id="public-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        <label className="mt-5 block text-sm" htmlFor="public-hours">
          Horario
          <input
            id="public-hours"
            value=""
            readOnly
            placeholder={contactSettings.hoursLabel}
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        <label className="mt-5 block text-sm" htmlFor="instagram">
          Instagram
          <input
            id="instagram"
            value=""
            readOnly
            placeholder={contactSettings.instagramLabel}
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        <label className="mt-5 block text-sm" htmlFor="facebook">
          Facebook
          <input
            id="facebook"
            value=""
            readOnly
            placeholder={contactSettings.facebookLabel}
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        {contactMessage ? (
          <p className="mt-4 text-sm" role="status">
            {contactMessage}
          </p>
        ) : null}
        <button type="submit" className="mt-6 bg-forest px-4 py-3 text-sm text-ivory">
          Guardar configuración
        </button>
      </form>

      <form onSubmit={onPasswordSubmit} className="mt-16" noValidate>
        <h2 className="text-3xl">Seguridad</h2>
        <h3 className="mt-8 text-3xl">Cambiar contraseña</h3>
        <p className="mt-4 text-sm leading-relaxed">
          Podés actualizar la contraseña de acceso al panel administrativo en cualquier momento.
        </p>
        <PasswordField
          id="current-password"
          label="Contraseña actual"
          autoComplete="current-password"
          value={currentPassword}
          onChange={setCurrentPassword}
          disabled={pending}
          className="mt-5"
        />
        <PasswordField
          id="next-password"
          label="Nueva contraseña"
          autoComplete="new-password"
          value={nextPassword}
          onChange={setNextPassword}
          disabled={pending}
          className="mt-5"
        />
        <PasswordField
          id="confirm-password"
          label="Confirmar nueva contraseña"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          disabled={pending}
          className="mt-5"
        />
        {passwordMessage ? (
          <p className="mt-4 text-sm" role={passwordUpdated ? 'status' : 'alert'}>
            {passwordMessage}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="mt-6 bg-forest px-4 py-3 text-sm text-ivory disabled:opacity-60"
        >
          {pending ? 'Guardando…' : 'Guardar nueva contraseña'}
        </button>
      </form>
    </div>
  )
}

function validatePasswordChange(currentPassword: string, nextPassword: string, confirmPassword: string) {
  if (!currentPassword || !nextPassword || !confirmPassword) return 'Completa todos los campos.'
  if (nextPassword.length < minimumPasswordLength) {
    return 'La nueva contraseña debe tener al menos 8 caracteres.'
  }
  if (nextPassword !== confirmPassword) {
    return 'La confirmación no coincide con la nueva contraseña.'
  }
  if (nextPassword === currentPassword) {
    return 'La nueva contraseña debe ser distinta de la actual.'
  }
  return ''
}
