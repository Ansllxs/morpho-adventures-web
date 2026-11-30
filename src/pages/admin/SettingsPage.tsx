import { useState, type FormEvent } from 'react'
import { contactSettings } from '@/features/settings/contact'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AdminSettingsPage() {
  useDocumentTitle('Configuración')
  const [generalMessage, setGeneralMessage] = useState<string>(contactSettings.generalMessage)
  const [tourMessage, setTourMessage] = useState<string>(contactSettings.tourMessage)
  const [location, setLocation] = useState<string>(contactSettings.location)

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl" noValidate>
      <h1 className="text-5xl md:text-6xl">WhatsApp y contacto</h1>
      <h2 className="mt-8 text-3xl">WhatsApp global</h2>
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
        El número se usa en todos los botones de WhatsApp. {'{tour}'} se reemplaza por el nombre de
        la experiencia.
      </p>
      <h2 className="mt-8 text-3xl">Datos públicos</h2>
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
      <button type="submit" className="mt-6 bg-forest px-4 py-3 text-sm text-ivory">
        Guardar configuración
      </button>
    </form>
  )
}
