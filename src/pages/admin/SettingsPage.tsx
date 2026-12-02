import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PasswordField } from '@/components/admin/PasswordField'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { PasswordChangedSessionsError, changeAdminPassword } from '@/features/auth/adminSession'
import {
  emptyContactDraft,
  loadContactDraft,
  saveContactDraft,
  validateContactDraft,
  type ContactDraft,
} from '@/features/admin/settings'
import { adminErrorText } from '@/features/admin/errors'
import { useUnsavedChanges } from '@/features/admin/useUnsavedChanges'
import { whatsappTemplateKeys, type WhatsAppTemplateKey } from '@/features/settings/whatsapp'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const templateLabels: Record<WhatsAppTemplateKey, string> = {
  general: 'Mensaje general',
  tour: 'Mensaje para un tour',
  option: 'Complemento cuando hay una opción de precio',
  accommodation: 'Mensaje de hospedaje',
  dining: 'Mensaje de restaurantes',
  itinerary: 'Mensaje de planificación',
  contact: 'Mensaje de contacto',
}

const minimumPasswordLength = 8

export function AdminSettingsPage() {
  useDocumentTitle('Configuración')
  const { reload } = usePublicCatalog()
  const [contact, setContact] = useState<ContactDraft>(emptyContactDraft)
  const [baseline, setBaseline] = useState('')
  const [contactReady, setContactReady] = useState(false)
  const [contactErrors, setContactErrors] = useState<string[]>([])
  const [currentPassword, setCurrentPassword] = useState('')
  const [nextPassword, setNextPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [contactMessage, setContactMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordUpdated, setPasswordUpdated] = useState(false)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)
  const contactPending = useRef(false)
  const [savingContact, setSavingContact] = useState(false)

  useEffect(() => {
    let active = true
    loadContactDraft()
      .then((draft) => {
        if (!active) return
        setContact(draft)
        setBaseline(JSON.stringify(draft))
        setContactReady(true)
      })
      .catch((error: unknown) => {
        if (!active) return
        setContactErrors(adminErrorText(error))
      })
    return () => {
      active = false
    }
  }, [])

  useUnsavedChanges(contactReady && !savingContact && JSON.stringify(contact) !== baseline)

  function patchContact(partial: Partial<ContactDraft>) {
    setContact((current) => ({ ...current, ...partial }))
  }

  function patchTemplate(key: WhatsAppTemplateKey, language: 'en' | 'es', value: string) {
    setContact((current) => ({
      ...current,
      templates: {
        ...current.templates,
        [key]: { ...current.templates[key], [language]: value },
      },
    }))
  }

  async function onContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (contactPending.current) return
    const validation = validateContactDraft(contact)
    setContactErrors(validation)
    setContactMessage('')
    if (validation.length > 0) return
    contactPending.current = true
    setSavingContact(true)
    try {
      await saveContactDraft(contact)
      setBaseline(JSON.stringify(contact))
      reload({ silent: true })
      setContactMessage('La configuración se guardó.')
    } catch (error) {
      setContactErrors(adminErrorText(error))
      setContactMessage('')
    } finally {
      contactPending.current = false
      setSavingContact(false)
    }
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
            value={contact.whatsappNumber}
            onChange={(event) => patchContact({ whatsappNumber: event.target.value })}
            inputMode="tel"
            autoComplete="tel"
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        <p className="mt-4 text-sm leading-relaxed">
          El número se usa en todos los botones de WhatsApp. En el mensaje de un tour, {'{name}'} se
          reemplaza por el nombre de la experiencia y {'{option}'} por la tarifa elegida.
        </p>
        <h3 className="mt-8 text-2xl text-forest">Español (ES)</h3>
        {whatsappTemplateKeys.map((key) => (
          <label key={`es-${key}`} className="mt-5 block text-sm" htmlFor={`message-es-${key}`}>
            {templateLabels[key]}
            <textarea
              id={`message-es-${key}`}
              value={contact.templates[key].es}
              rows={3}
              onChange={(event) => patchTemplate(key, 'es', event.target.value)}
              className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
            />
          </label>
        ))}
        <h3 className="mt-8 text-2xl text-forest">Inglés (EN)</h3>
        {whatsappTemplateKeys.map((key) => (
          <label key={`en-${key}`} className="mt-5 block text-sm" htmlFor={`message-en-${key}`}>
            {templateLabels[key]}
            <textarea
              id={`message-en-${key}`}
              value={contact.templates[key].en}
              rows={3}
              onChange={(event) => patchTemplate(key, 'en', event.target.value)}
              className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
            />
          </label>
        ))}
        <h3 className="mt-8 text-3xl">Datos públicos</h3>
        <label className="mt-5 block text-sm" htmlFor="public-email">
          Correo
          <input
            id="public-email"
            type="email"
            value={contact.email}
            onChange={(event) => patchContact({ email: event.target.value })}
            autoComplete="email"
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        <label className="mt-5 block text-sm" htmlFor="public-location">
          Ubicación
          <input
            id="public-location"
            value={contact.location}
            onChange={(event) => patchContact({ location: event.target.value })}
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        <label className="mt-5 block text-sm" htmlFor="public-hours">
          Horario
          <input
            id="public-hours"
            value={contact.hours}
            onChange={(event) => patchContact({ hours: event.target.value })}
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        <label className="mt-5 block text-sm" htmlFor="instagram">
          Instagram
          <input
            id="instagram"
            value={contact.instagram}
            onChange={(event) => patchContact({ instagram: event.target.value })}
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        <label className="mt-5 block text-sm" htmlFor="facebook">
          Facebook
          <input
            id="facebook"
            value={contact.facebook}
            onChange={(event) => patchContact({ facebook: event.target.value })}
            inputMode="url"
            className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
          />
        </label>
        {contactErrors.length > 0 ? (
          <ul className="mt-4 border border-forest/15 px-4 py-3 text-sm" role="alert">
            {contactErrors.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
        {contactMessage ? (
          <p className="mt-4 text-sm" role="status">
            {contactMessage}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={savingContact || !contactReady}
          className="mt-6 bg-forest px-4 py-3 text-sm text-ivory disabled:opacity-60"
        >
          {savingContact ? 'Guardando…' : 'Guardar configuración'}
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
