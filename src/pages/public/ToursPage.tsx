import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { MediaFrame } from '@/components/public/MediaFrame'
import { Container } from '@/components/ui/Container'
import {
  categories,
  categoryById,
  formatTourPrice,
  tours,
  type CategoryId,
} from '@/features/tours/catalog'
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
    return tours.filter((tour) => {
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
      <h1 className="mt-4 text-5xl md:text-6xl lg:text-7xl">Explore our tours</h1>
      <p className="mt-3">Find an experience by category.</p>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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
                  'border px-4 py-2.5 text-base',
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
          <span className="sr-only">Search tours</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name"
            className="w-full border border-forest/15 bg-ivory px-3 py-2.5 lg:w-72"
          />
        </label>
      </div>

      <p className="mt-6 text-sm">
        {visible.length} {visible.length === 1 ? 'experience' : 'experiences'}
      </p>

      <ul className="mt-4 grid gap-5 lg:grid-cols-2">
        {visible.map((tour) => (
          <li key={tour.slug} className="border border-forest/10 bg-ivory">
            <MediaFrame
              photo={tour.photo}
              pendingLabel="Official tour photo pending"
              className="aspect-[16/8] min-h-36"
            />
            <div className="p-5">
              <p className="text-xs tracking-wide text-olive">
                {categoryById(tour.categoryId).name}
              </p>
              <h2 className="mt-2 text-3xl lg:text-4xl">{tour.name}</h2>
              <p className="mt-1 text-sm">{formatTourPrice(tour.price)}</p>
              <p className="mt-3 text-sm leading-relaxed">{tour.summary}</p>
              <p className="mt-4 text-xs tracking-wide text-forest">What to bring</p>
              <p className="mt-1 text-sm">{tour.bring}</p>
              <button type="button" className="mt-5 bg-forest px-6 py-3.5 text-base text-ivory">
                Book on WhatsApp
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Container>
  )
}
