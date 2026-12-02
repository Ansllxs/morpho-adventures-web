import { Link } from 'react-router'
import { MediaFrame } from '@/components/public/MediaFrame'
import { Container } from '@/components/ui/Container'
import { publicRoutes } from '@/constants/routes'
import { owner } from '@/features/media/publicImages'
import { usePublicPage } from '@/features/seo/usePublicPage'
import { useLanguage } from '@/i18n/useLanguage'

const story = ['about.p2', 'about.p3', 'about.p4'] as const

export function AboutPage() {
  const { t } = useLanguage()
  usePublicPage({
    title: t('titles.about'),
    description: t('meta.about'),
    path: '/about',
    crumbs: [
      { name: t('nav.home'), path: '/' },
      { name: t('nav.about'), path: '/about' },
    ],
  })

  return (
    <Container className="py-12 md:py-16">
      <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
        <MediaFrame
          photo={{
            src: owner.src,
            srcSet: owner.srcSet,
            width: owner.width,
            height: owner.height,
            alt: 'Keilyn Vargas, founder of Morpho Adventures',
            position: 'center',
          }}
          pendingLabel={t('photo.teamPending')}
          className="order-2 aspect-video h-auto! w-full object-center lg:order-1 lg:col-span-7"
          sizes="(min-width: 1024px) 58vw, 100vw"
          priority
        />
        <div className="order-1 lg:order-2 lg:col-span-5">
          <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            {t('about.eyebrow')}
          </p>
          <h1 className="mt-4 text-5xl md:text-6xl lg:text-7xl">{t('about.title')}</h1>
          <p className="mt-3 text-sm tracking-[0.14em] text-gold-ink uppercase">{t('about.role')}</p>
          <p className="mt-6 text-lg leading-relaxed">{t('about.p1')}</p>
        </div>
      </div>
      <div className="mt-10 max-w-3xl space-y-5 text-lg leading-relaxed">
        {story.map((key) => (
          <p key={key}>{t(key)}</p>
        ))}
      </div>
      <p className="mt-8 max-w-3xl border-l-2 border-gold py-1 pl-5 text-2xl leading-snug text-forest">
        {t('about.close')}
      </p>
      <Link
        to={publicRoutes.tours}
        className="mt-10 inline-flex bg-forest px-6 py-3.5 text-base text-ivory no-underline"
      >
        {t('cta.exploreTheTours')}
      </Link>
    </Container>
  )
}
