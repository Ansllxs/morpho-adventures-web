import { MediaFrame } from '@/components/public/MediaFrame'
import { WhatsAppLink } from '@/components/public/WhatsAppLink'
import { Container } from '@/components/ui/Container'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { forestClose } from '@/features/media/publicImages'
import { whatsappMessage } from '@/features/settings/whatsapp'
import { usePublicPage } from '@/features/seo/usePublicPage'
import { useLanguage } from '@/i18n/useLanguage'

export function ContactPage() {
  const { language, t } = useLanguage()
  const { settings } = usePublicCatalog()
  usePublicPage({
    title: t('titles.contact'),
    description: t('meta.contact'),
    path: '/contact',
    crumbs: [
      { name: t('nav.home'), path: '/' },
      { name: t('nav.contact'), path: '/contact' },
    ],
  })

  return (
    <Container className="py-12 md:py-16">
      <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
        <span className="h-px w-8 bg-gold" aria-hidden="true" />
        {t('contact.eyebrow')}
      </p>
      <h1 className="mt-4 text-5xl md:text-6xl lg:text-7xl">{t('contact.title')}</h1>
      <p className="mt-4 max-w-2xl text-lg">{t('contact.intro')}</p>
      <MediaFrame
        photo={{
          src: forestClose.src,
          srcSet: forestClose.srcSet,
          width: forestClose.width,
          height: forestClose.height,
          alt: 'Arenal volcano above the rainforest',
          position: 'center 38%',
        }}
        pendingLabel={t('photo.pending')}
        priority
        sizes="100vw"
        className="mt-8 aspect-[16/7] min-h-56"
      />
      <ul id="contact-details" className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <li className="border border-forest/10 p-5">
          <h2 className="text-2xl">WhatsApp</h2>
          <WhatsAppLink
            message={whatsappMessage(language)}
            className="mt-2 inline-flex text-sm text-forest no-underline"
          >
            {settings?.whatsappDisplay}
          </WhatsAppLink>
        </li>
        <li className="border border-forest/10 p-5">
          <h2 className="text-2xl">Instagram</h2>
          {settings?.instagramUrl ? (
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex text-sm text-forest no-underline"
            >
              {settings.instagramHandle}
            </a>
          ) : (
            <p className="mt-2 text-sm">{settings?.instagramHandle}</p>
          )}
        </li>
        {settings?.facebookUrl ? (
          <li className="border border-forest/10 p-5">
            <h2 className="text-2xl">Facebook</h2>
            <a
              href={settings.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex break-all text-sm text-forest no-underline"
            >
              {settings.facebookUrl.replace(/^https?:\/\/(www\.)?/, '')}
            </a>
          </li>
        ) : null}
        <li className="border border-forest/10 p-5">
          <h2 className="text-2xl">{t('contact.email')}</h2>
          {settings?.email ? (
            <a href={`mailto:${settings.email}`} className="mt-2 inline-flex text-sm text-forest no-underline">
              {settings.email}
            </a>
          ) : (
            <p className="mt-2 text-sm">{t('contact.emailPending')}</p>
          )}
        </li>
        <li className="border border-forest/10 p-5">
          <h2 className="text-2xl">{t('contact.location')}</h2>
          <p className="mt-2 text-sm">{settings?.location}</p>
        </li>
      </ul>
      <WhatsAppLink
        message={whatsappMessage(language)}
        className="mt-8 inline-flex bg-forest px-6 py-3.5 text-base text-ivory no-underline"
      >
        {t('cta.whatsapp')}
      </WhatsAppLink>
    </Container>
  )
}
