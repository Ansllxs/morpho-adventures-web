import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { TourCard } from '@/components/public/TourCard'
import { Container } from '@/components/ui/Container'
import { categories, categoryById, publicTours, type CategoryId } from '@/features/tours/catalog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { cn } from '@/utils/cn'

const filters = ['all', ...categories.map((category) => category.id)] as const

function isCategory(value: string | null): value is CategoryId {
  return categories.some((category) => category.id === value)
}

export function ToursPage() {
  useDocumentTitle('Tours')
  const [params, setParams] = useSearchParams()
  const requested = params.get('category')
  const active = isCategory(requested) ? requested : 'all'
  const [query, setQuery] = useState('')

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return publicTours().filter((tour) => {
      const matchesCategory = active === 'all' || tour.categoryId === active
      const matchesQuery = normalized.length === 0 || tour.name.toLowerCase().includes(normalized)
      return matchesCategory && matchesQuery
    })
  }, [active, query])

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
        La Fortuna, Costa Rica
      </p>
      <h1 className="mt-4 max-w-4xl text-5xl md:text-6xl lg:text-7xl">Explore our tours</h1>
      <p className="mt-3 max-w-2xl text-lg">Find an experience by category.</p>

      <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Categories">
          {filters.map((filter) => {
            const selected = filter === active
            const label = filter === 'all' ? 'All tours' : categoryById(filter).name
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
          <span className="sr-only">Search tours by name</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name"
            type="search"
            className="w-full border border-forest/15 bg-ivory px-3 py-2 lg:w-64"
          />
        </label>
      </div>

      <p className="mt-5 text-sm">
        {visible.length} {visible.length === 1 ? 'experience' : 'experiences'}
      </p>

      {visible.length === 0 ? (
        <div className="mt-4 border border-forest/10 px-6 py-12">
          <p className="text-lg">No tours match this search.</p>
          <button
            type="button"
            className="mt-4 border border-forest/20 px-4 py-2.5 text-sm text-forest"
            onClick={() => {
              setQuery('')
              selectCategory('all')
            }}
          >
            Clear filters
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
    </Container>
  )
}
