import { createContext, useContext } from 'react'
import type { Category, Tour } from '@/features/tours/catalog'
import type { PublicSettings } from '@/features/catalog/publicCatalog'

export type PublicCatalogState = {
  status: 'loading' | 'ready' | 'error'
  categories: Category[]
  tours: Tour[]
  featuredTours: Tour[]
  settings: PublicSettings | null
  reload: (options?: { silent?: boolean }) => void
}

export const PublicCatalogContext = createContext<PublicCatalogState | null>(null)

export function usePublicCatalog() {
  const value = useContext(PublicCatalogContext)
  if (!value) throw new Error('usePublicCatalog must be used within PublicCatalogProvider')
  return value
}
