import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { CatalogNotice } from '@/components/public/CatalogNotice'
import { TourCard } from '@/components/public/TourCard'
import { Container } from '@/components/ui/Container'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import type { CategoryId } from '@/features/tours/catalog'
import { categoryLabel, tourSearchText } from '@/features/tours/localize'
import { usePublicPage } from '@/features/seo/usePublicPage'
import { useLanguage } from '@/i18n/useLanguage'
import { cn } from '@/utils/cn'

export function ToursPage() {
  const { language, t } = useLanguage()
  const { categories, tours } = usePublicCatalog()
  usePublicPage({
    title: t('titles.tours'),
    description: t('meta.tours'),
    path: '/tours',
    crumbs: [
      { name: t('nav.home'), path: '/' },
      { name: t('nav.tours'), path: '/tours' },
    ],
  })
  const [params, setParams] = useSearchParams()
  const requested = params.get('category')
  const active = categories.some((category) => category.id === requested) ? (requested as CategoryId) : 'all'
  const [query, setQuery] = useState('')
  const filters = ['all', ...categories.map((category) => category.id)] as const

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return tours.filter((tour) => {
      const matchesCategory = active === 'all' || tour.categoryId === active
      const matchesQuery = normalized.length === 0 || tourSearchText(tour).includes(normalized)
      return matchesCategory && matchesQuery
    })
  }, [active, query, tours])

  function selectCategory(id: 'all' | CategoryId) {
    if (id === 'all') {
      setParams({})
      return
    }
    setParams({ category: id })
  }

  return (
    <Container className="py-12 md:py-16">
      <p className="flex items-center gap-3 text-xs tracking-[0.16em] text-forest uppercase">
        <span className="h-px w-8 bg-gold" aria-hidden="true" />
        {t('tours.eyebrow')}
      </p>
      <h1 className="mt-4 max-w-4xl text-5xl md:text-6xl lg:text-7xl">{t('tours.title')}</h1>
      <p className="mt-3 max-w-2xl text-lg">{t('tours.text')}</p>

      <CatalogNotice>
      <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('tours.filters')}>
          {filters.map((filter) => {
            const selected = filter === active
            const label = filter === 'all' ? t('tours.all') : categoryLabel(categories.find((item) => item.id === filter)!, language)
            return (
              <button
                key={filter}
                type="button"
                aria-pressed={selected}
                onClick={() => selectCategory(filter)}
                className={cn(
                  'border px-3 py-2 text-sm',
                  selected
                    ? 'border-forest bg-forest text-ivory'
                    : 'border-forest/15 bg-ivory text-forest',
                )}
              >
                {label}
              </button>
            )
          })}
        </div>
        <label className="text-sm text-forest">
          <span className="sr-only">{t('tours.searchLabel')}</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('tours.searchPlaceholder')}
            type="search"
            className="w-full border border-forest/15 bg-ivory px-3 py-2 lg:w-64"
          />
        </label>
      </div>

      <p className="mt-5 text-sm">
        {t(visible.length === 1 ? 'tours.countOne' : 'tours.countMany', {
          count: String(visible.length),
        })}
      </p>

      {visible.length === 0 ? (
        <div className="mt-4 border border-forest/10 px-6 py-12">
          <p className="text-lg">
            {tours.length === 0 ? t('catalog.emptyTours') : t('tours.empty')}
          </p>
          <button
            type="button"
            className="mt-4 border border-forest/20 px-4 py-2.5 text-sm text-forest"
            onClick={() => {
              setQuery('')
              selectCategory('all')
            }}
          >
            {t('tours.clear')}
          </button>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-5">
          {visible.map((tour) => (
            <li key={tour.slug} className="min-w-0">
              <TourCard tour={tour} />
            </li>
          ))}
        </ul>
      )}
      </CatalogNotice>
    </Container>
  )
}
