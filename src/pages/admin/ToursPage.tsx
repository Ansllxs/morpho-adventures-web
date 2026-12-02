import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Dialog } from '@/components/admin/Dialog'
import { adminRoutes } from '@/constants/routes'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { adminErrorText } from '@/features/admin/errors'
import { deleteAdminTour, loadAdminTourIndex, type AdminTourSummary } from '@/features/admin/tours'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

type CategoryOption = { id: string; name: string }

export function AdminToursPage() {
  useDocumentTitle('Tours')
  const { reload } = usePublicCatalog()
  const [tours, setTours] = useState<AdminTourSummary[]>([])
  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [query, setQuery] = useState('')
  const [pendingDelete, setPendingDelete] = useState<AdminTourSummary | null>(null)
  const [pageError, setPageError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  async function refresh() {
    const index = await loadAdminTourIndex()
    setTours(index.tours)
    setCategories(index.categories)
  }

  useEffect(() => {
    let active = true
    loadAdminTourIndex()
      .then((index) => {
        if (!active) return
        setTours(index.tours)
        setCategories(index.categories)
        setLoading(false)
      })
      .catch((error: unknown) => {
        if (!active) return
        setPageError(adminErrorText(error)[0] ?? 'No se pudieron cargar los tours.')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return tours.filter((tour) => {
      if (!normalized) return true
      return [tour.name, tour.englishName].join(' ').toLowerCase().includes(normalized)
    })
  }, [query, tours])

  function categoryName(id: string | null) {
    if (!id) return ''
    return categories.find((category) => category.id === id)?.name ?? ''
  }

  async function confirmDelete() {
    if (!pendingDelete || busy) return
    setBusy(true)
    setPageError('')
    try {
      await deleteAdminTour(pendingDelete.id)
      setPendingDelete(null)
      await refresh()
      reload({ silent: true })
    } catch (error) {
      setPageError(adminErrorText(error).join(' '))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-5xl md:text-6xl">Tours</h1>
        <Link to={adminRoutes.tourNew} className="bg-forest px-4 py-3 text-sm text-ivory no-underline">
          Agregar tour
        </Link>
      </div>
      <label className="mt-6 block max-w-xl text-sm" htmlFor="tour-search">
        Buscar
        <input
          id="tour-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar un tour"
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      {pageError ? (
        <p className="mt-4 border border-forest/15 px-4 py-3 text-sm" role="alert">
          {pageError}
        </p>
      ) : null}
      {loading ? <p className="mt-6 text-sm">Cargando tours…</p> : null}
      {!loading && visible.length === 0 ? (
        <p className="mt-6 text-sm">{query.trim() ? 'Ningún tour coincide con la búsqueda.' : 'Todavía no hay tours.'}</p>
      ) : null}
      <ul className="mt-6 flex flex-col gap-3">
        {visible.map((tour) => (
          <li key={tour.id} className="grid gap-4 border border-forest/10 p-3 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-center">
            {tour.coverUrl ? (
              <img src={tour.coverUrl} alt="" className="h-24 w-full object-cover sm:w-28" />
            ) : (
              <div className="grid h-24 w-full place-items-center bg-[#e4eadb] px-2 text-center text-xs text-forest sm:w-28">
                Sin fotografía
              </div>
            )}
            <div className="min-w-0">
              <p className="text-lg text-forest">{tour.name}</p>
              {categoryName(tour.categoryId) ? (
                <p className="mt-1 text-sm text-charcoal/70">{categoryName(tour.categoryId)}</p>
              ) : null}
              {tour.priceLabel ? <p className="mt-1 text-sm">{tour.priceLabel}</p> : null}
            </div>
            <p className="flex gap-4 text-sm">
              <Link to={adminRoutes.tourEdit(tour.slug)} className="text-forest">
                Editar
              </Link>
              <button type="button" className="text-forest" onClick={() => setPendingDelete(tour)}>
                Eliminar
              </button>
            </p>
          </li>
        ))}
      </ul>
      {pendingDelete ? (
        <Dialog title="¿Eliminar este tour?" onClose={() => setPendingDelete(null)}>
          <p>Se eliminará {pendingDelete.name} del sitio. Esta acción no se puede deshacer.</p>
          <div className="mt-6 flex gap-3">
            <button type="button" className="border border-forest/20 px-4 py-3" onClick={() => setPendingDelete(null)}>
              Cancelar
            </button>
            <button
              type="button"
              className="bg-forest px-4 py-3 text-ivory disabled:opacity-60"
              disabled={busy}
              onClick={() => void confirmDelete()}
            >
              {busy ? 'Eliminando…' : 'Eliminar'}
            </button>
          </div>
        </Dialog>
      ) : null}
    </div>
  )
}
