import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadPublicCatalog, type PublicSettings } from '@/features/catalog/publicCatalog'
import { PublicCatalogContext, type PublicCatalogState } from '@/features/catalog/usePublicCatalog'
import type { Category, Tour } from '@/features/tours/catalog'

type Snapshot = {
  status: PublicCatalogState['status']
  categories: Category[]
  tours: Tour[]
  settings: PublicSettings | null
}

const empty: Snapshot = { status: 'loading', categories: [], tours: [], settings: null }

export function PublicCatalogProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<Snapshot>(empty)

  const apply = useCallback((catalog: Awaited<ReturnType<typeof loadPublicCatalog>>) => {
    setSnapshot({ status: 'ready', ...catalog })
  }, [])

  const fail = useCallback(() => {
    setSnapshot({ status: 'error', categories: [], tours: [], settings: null })
  }, [])

  const reload = useCallback((options?: { silent?: boolean }) => {
    setSnapshot((current) =>
      options?.silent && current.status === 'ready' ? current : { ...current, status: 'loading' },
    )
    loadPublicCatalog().then(apply).catch(() => {
      setSnapshot((current) =>
        options?.silent && current.status === 'ready'
          ? current
          : { status: 'error', categories: [], tours: [], settings: null },
      )
    })
  }, [apply])

  useEffect(() => {
    let active = true
    loadPublicCatalog()
      .then((catalog) => {
        if (active) apply(catalog)
      })
      .catch(() => {
        if (active) fail()
      })
    return () => {
      active = false
    }
  }, [apply, fail])

  const value = useMemo<PublicCatalogState>(
    () => ({
      ...snapshot,
      featuredTours: snapshot.tours.filter((tour) => tour.featured),
      reload,
    }),
    [snapshot, reload],
  )

  return <PublicCatalogContext.Provider value={value}>{children}</PublicCatalogContext.Provider>
}
