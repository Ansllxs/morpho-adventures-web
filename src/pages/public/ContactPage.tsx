import { MediaFrame } from '@/components/public/MediaFrame'
import { WhatsAppLink } from '@/components/public/WhatsAppLink'
import { Container } from '@/components/ui/Container'
import { closingPhoto } from '@/features/tours/catalog'
import { contactSettings } from '@/features/settings/contact'
import { contactMessage } from '@/features/settings/whatsapp'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function ContactPage() {
  useDocumentTitle('Contact')

  return (
    <Container className="py-12 md:py-16">
      <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
        <span className="h-px w-8 bg-gold" aria-hidden="true" />
        Contact
      </p>
      <h1 className="mt-4 text-5xl md:text-6xl lg:text-7xl">Let’s plan your adventure</h1>
      <p className="mt-4 max-w-2xl text-lg">
        Ask about a tour, share your travel dates or tell us how we can help with your trip.
      </p>
      <MediaFrame
        photo={closingPhoto}
        pendingLabel="Official photo pending"
        className="mt-8 aspect-[16/7] min-h-56"
      />
      <ul id="contact-details" className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <li className="border border-forest/10 p-5">
          <h2 className="text-2xl">WhatsApp</h2>
          <WhatsAppLink
            message={contactMessage()}
            className="mt-2 inline-flex text-sm text-forest no-underline"
          >
            {contactSettings.whatsappDisplay}
          </WhatsAppLink>
        </li>
        <li className="border border-forest/10 p-5">
          <h2 className="text-2xl">Instagram</h2>
          <a
            href={contactSettings.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex text-sm text-forest no-underline"
          >
            {contactSettings.instagramHandle}
          </a>
        </li>
        <li className="border border-forest/10 p-5">
          <h2 className="text-2xl">Email</h2>
          <p className="mt-2 text-sm">{contactSettings.publicEmailLabel}</p>
        </li>
        <li className="border border-forest/10 p-5">
          <h2 className="text-2xl">Location and hours</h2>
          <p className="mt-2 text-sm">
            {contactSettings.location} · {contactSettings.publicHoursLabel}
          </p>
        </li>
      </ul>
      <WhatsAppLink
        message={contactMessage()}
        className="mt-8 inline-flex bg-forest px-6 py-3.5 text-base text-ivory no-underline"
      >
        Book on WhatsApp
      </WhatsAppLink>
    </Container>
  )
}
