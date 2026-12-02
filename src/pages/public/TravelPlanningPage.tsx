import { MediaFrame } from '@/components/public/MediaFrame'
import { WhatsAppLink } from '@/components/public/WhatsAppLink'
import { Container } from '@/components/ui/Container'
import { lodge } from '@/features/media/publicImages'
import { whatsappMessage } from '@/features/settings/whatsapp'
import { usePublicPage } from '@/features/seo/usePublicPage'
import { useLanguage } from '@/i18n/useLanguage'
import { localizedAlt } from '@/features/tours/localize'
import type { MessageKey } from '@/i18n/messages'

const services: {
  title: MessageKey
  text: MessageKey
  action: MessageKey
}[] = [
  {
    title: 'planning.stayTitle',
    text: 'planning.stayText',
    action: 'planning.stayAction',
  },
  {
    title: 'planning.diningTitle',
    text: 'planning.diningText',
    action: 'planning.diningAction',
  },
  {
    title: 'planning.tripTitle',
    text: 'planning.tripText',
    action: 'planning.tripAction',
  },
]

export function TravelPlanningPage() {
  const { language, t } = useLanguage()
  usePublicPage({
    title: t('titles.planning'),
    description: t('meta.planning'),
    path: '/travel-planning',
    crumbs: [
      { name: t('nav.home'), path: '/' },
      { name: t('nav.planning'), path: '/travel-planning' },
    ],
  })

  return (
    <Container className="py-12 md:py-16">
      <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
        <span className="h-px w-8 bg-gold" aria-hidden="true" />
        {t('planning.eyebrow')}
      </p>
      <h1 className="mt-4 text-5xl md:text-6xl lg:text-7xl">{t('planning.title')}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed">{t('planning.intro')}</p>
      <MediaFrame
        priority
        photo={{
          src: lodge.src,
          srcSet: lodge.srcSet,
          width: lodge.width,
          height: lodge.height,
          alt: localizedAlt(
            'A tropical lodge at dusk, shown as an example of the kind of stay we can help you find',
            language,
          ),
          position: 'center 45%',
        }}
        pendingLabel={t('photo.pending')}
        className="mt-8 min-h-72 md:min-h-96 lg:min-h-[28rem]"
        sizes="100vw"
      />
      <p className="mt-3 max-w-2xl text-sm text-charcoal/80">
        {t('planning.note')}
      </p>
      <ul className="mt-8 grid gap-4 lg:grid-cols-3">
        {services.map((service) => (
          <li key={service.title} className="flex flex-col border border-forest/10 bg-ivory p-5">
            <h2 className="text-2xl">{t(service.title)}</h2>
            <p className="mt-3 flex-1 text-sm leading-relaxed">{t(service.text)}</p>
            <WhatsAppLink
              message={whatsappMessage(language)}
              className="mt-6 inline-flex w-fit bg-forest px-5 py-3 text-sm text-ivory no-underline"
            >
              {t(service.action)}
            </WhatsAppLink>
          </li>
        ))}
      </ul>
    </Container>
  )
}
