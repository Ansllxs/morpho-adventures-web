import { Link } from 'react-router'
import { MediaFrame } from '@/components/public/MediaFrame'
import { Container } from '@/components/ui/Container'
import { publicRoutes } from '@/constants/routes'
import { usePublicPage } from '@/features/seo/usePublicPage'
import { useLanguage } from '@/i18n/useLanguage'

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
      <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
        <span className="h-px w-8 bg-gold" aria-hidden="true" />
        {t('about.eyebrow')}
      </p>
      <h1 className="mt-4 text-5xl md:text-6xl lg:text-7xl">{t('about.title')}</h1>
      <p className="mt-4 max-w-2xl text-lg">{t('about.intro')}</p>
      <MediaFrame
        pendingLabel={t('photo.teamPending')}
        className="mt-8 min-h-72 md:min-h-96 lg:min-h-[32rem]"
      />
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        <li className="border border-forest/10 p-5">
          <h2 className="text-2xl">{t('about.exploreTitle')}</h2>
          <p className="mt-2 text-sm">{t('about.exploreText')}</p>
        </li>
        <li className="border border-forest/10 p-5">
          <h2 className="text-2xl">{t('about.planTitle')}</h2>
          <p className="mt-2 text-sm">{t('about.planText')}</p>
        </li>
      </ul>
      <Link
        to={publicRoutes.tours}
        className="mt-8 inline-flex bg-forest px-6 py-3.5 text-base text-ivory no-underline"
      >
        {t('cta.exploreTheTours')}
      </Link>
    </Container>
  )
}
