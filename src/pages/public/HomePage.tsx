import { Link } from 'react-router'
import { HeroCollage } from '@/components/public/HeroCollage'
import { StackedSection } from '@/components/public/StackedSection'
import { MediaFrame } from '@/components/public/MediaFrame'
import { WhatsAppLink } from '@/components/public/WhatsAppLink'
import { CatalogNotice } from '@/components/public/CatalogNotice'
import { Container } from '@/components/ui/Container'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { categoryLabel, localizedAlt } from '@/features/tours/localize'
import { booking, lodge } from '@/features/media/publicImages'
import { publicRoutes } from '@/constants/routes'
import { whatsappMessage } from '@/features/settings/whatsapp'
import { usePublicPage } from '@/features/seo/usePublicPage'
import { useLanguage } from '@/i18n/useLanguage'

export function HomePage() {
  const { language, t } = useLanguage()
  const { categories } = usePublicCatalog()
  usePublicPage({
    title: t('titles.home'),
    description: t('meta.description'),
    path: '/',
    crumbs: [{ name: t('nav.home'), path: '/' }],
  })


  return (
    <>
      <div className="md:h-[calc((100svh-var(--header-height))*2)] motion-reduce:md:h-auto">
      <section className="flex min-h-[calc(100svh-var(--header-height))] items-start md:sticky md:top-[var(--header-height)] md:z-0 md:h-[calc(100svh-var(--header-height))] md:min-h-0 motion-reduce:md:static motion-reduce:md:h-auto">
      <Container className="grid w-full items-center gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,0.44fr)_minmax(0,0.56fr)] lg:gap-8 lg:px-[clamp(2.5rem,3.2vw,4rem)] xl:pt-8 xl:pb-6">
        <div>
          <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            {t('home.place')}
          </p>
          <h1 className="mt-4 text-[clamp(2.5rem,6.2vw,3.25rem)] leading-[0.98] lg:mt-4 lg:text-[clamp(4.05rem,4.6vw,5.25rem)]">
            {t('home.line1')}
            <br />
            <span className="text-gold-ink italic">{t('home.line2')}</span>
            <br />
            {t('home.line3')}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed lg:mt-5 lg:text-lg">
            {t('home.intro')}
          </p>
          <Link
            to={publicRoutes.tours}
            className="mt-6 inline-flex bg-forest px-6 py-3.5 text-base text-ivory no-underline lg:mt-7"
          >
            {t('cta.exploreTours')}
          </Link>
        </div>
        <HeroCollage />
      </Container>
      </section>
      </div>

      <StackedSection zIndex={10} overHero hold className="bg-ivory">
      <Container className="pt-8 pb-16 lg:pb-24 md:pt-[calc(var(--header-height)+1.25rem)]">
        <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
          <span className="h-px w-8 bg-gold" aria-hidden="true" />
          {t('home.toursEyebrow')}
        </p>
        <h2 className="mt-4 text-4xl md:text-5xl lg:text-6xl">{t('home.toursTitle')}</h2>
        <p className="mt-3 text-base">
          {t('home.toursText')}
        </p>
        <div className="mt-10">
          <CatalogNotice>
            {categories.length === 0 ? (
              <p className="text-lg">{t('catalog.emptyCategories')}</p>
            ) : (
              <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      to={`${publicRoutes.tours}?category=${category.id}`}
                      className="group block no-underline"
                    >
                      <MediaFrame
                        photo={category.photo}
                        pendingLabel={t('photo.pending')}
                        className="aspect-[4/5]"
                      />
                      <span className="flex items-end justify-between gap-3 bg-forest px-3 py-3 text-sm leading-snug text-ivory">
                        {categoryLabel(category, language, true)}
                        <span aria-hidden="true">→</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CatalogNotice>
        </div>
      </Container>
      </StackedSection>

      <StackedSection zIndex={20} cover hold className="bg-ivory">
      <Container className="grid items-center gap-10 pb-16 lg:grid-cols-2 lg:gap-16 lg:pb-24">
        <MediaFrame
          photo={{
            src: lodge.src,
            srcSet: lodge.srcSet,
            width: lodge.width,
            height: lodge.height,
            alt: localizedAlt(
              'A tropical lodge at dusk, shown as an example of the kind of stay Morpho Adventures can help you find',
              language,
            ),
            position: 'center 45%',
          }}
          pendingLabel={t('photo.pending')}
          className="min-h-72 lg:min-h-[28rem]"
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
        <div>
          <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            {t('home.planningEyebrow')}
          </p>
          <h2 className="mt-4 text-4xl md:text-5xl lg:text-6xl">{t('home.planningTitle')}</h2>
          <p className="mt-4 max-w-md text-lg">
            {t('home.planningText')}
          </p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-charcoal/75">
            {t('home.planningNote')}
          </p>
          <Link
            to={publicRoutes.travelPlanning}
            className="mt-8 inline-flex border border-forest/20 bg-ivory px-6 py-3.5 text-base text-forest no-underline"
          >
            {t('cta.planTrip')}
          </Link>
        </div>
      </Container>
      </StackedSection>

      <StackedSection zIndex={30} cover hold className="bg-forest text-ivory">
      <section className="relative h-[26rem] overflow-hidden text-ivory md:h-[28rem] lg:h-[30rem] xl:h-[32rem]">
        <img
          src={booking.src}
          srcSet={booking.srcSet}
          sizes="100vw"
          width={booking.width}
          height={booking.height}
          alt={localizedAlt('Arenal rising over the rainforest under a soft evening sky', language)}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: '62% 36%' }}
          decoding="async"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#143B2B_0%,#143B2B_18%,rgba(20,59,43,0.82)_36%,rgba(20,59,43,0.28)_50%,rgba(20,59,43,0)_62%)] max-md:bg-[linear-gradient(90deg,#143B2B_0%,rgba(20,59,43,0.88)_46%,rgba(20,59,43,0.35)_70%,rgba(20,59,43,0)_88%)]" />
        <div className="relative flex h-full max-w-xl flex-col justify-center pr-8 pl-[max(1.25rem,calc((100vw-1600px)/2+clamp(1.25rem,2.5vw,3.5rem)))] sm:pr-12">
          <p className="flex items-center gap-3 text-xs tracking-[0.18em] text-ivory uppercase">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            {t('home.ctaEyebrow')}
          </p>
          <h2 className="mt-5 max-w-md text-4xl text-ivory md:text-5xl lg:text-6xl">
            {t('home.ctaTitle')}
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-ivory">
            {t('home.ctaText')}
          </p>
          <WhatsAppLink
            message={whatsappMessage(language)}
            className="mt-7 inline-flex w-fit items-center gap-3 bg-ivory px-5 py-3.5 text-base text-forest no-underline"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current">
              <path
                strokeWidth="1.6"
                strokeLinejoin="round"
                d="M12 21a8.7 8.7 0 0 1-4.4-1.2L4 21l1.3-3.4A8.8 8.8 0 1 1 12 21Z"
              />
              <path
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
                d="M9.2 10.2c.2-.5.4-.5.7-.5h.5c.2 0 .4 0 .5.4.2.5.6 1.4.6 1.5.1.1 0 .3-.1.4l-.3.4c-.1.1-.2.3 0 .5.2.3.7 1.1 1.5 1.5.3.2.5.1.6 0l.5-.5c.1-.1.3-.1.5 0 .2.1 1.1.5 1.3.6.2.1.3.2.3.4.1.4-.2 1.2-.7 1.5-.4.3-1 .4-1.7.2-1.5-.4-3.4-1.6-4.5-3.4-.8-1.3-.9-2.3-.7-2.8Z"
              />
            </svg>
            {t('cta.whatsapp')}
          </WhatsAppLink>
        </div>
      </section>
      </StackedSection>
    </>
  )
}
