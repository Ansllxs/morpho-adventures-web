import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Dialog } from '@/components/admin/Dialog'
import { adminRoutes } from '@/constants/routes'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { adminErrorText } from '@/features/admin/errors'
import {
  deleteAdminTour,
  loadAdminTourIndex,
  reorderAdminTours,
  setAdminTourFeatured,
  setAdminTourStatus,
  type AdminTourSummary,
} from '@/features/admin/tours'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

type CategoryOption = { id: string; name: string }

export function AdminToursPage() {
  useDocumentTitle('Tours')
  const { reload } = usePublicCatalog()
  const [tours, setTours] = useState<AdminTourSummary[]>([])
  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('all')
  const [status, setStatus] = useState<'all' | 'draft' | 'published'>('all')
  const [pendingDelete, setPendingDelete] = useState<AdminTourSummary | null>(null)
  const [publishErrors, setPublishErrors] = useState<string[]>([])
  const [pageError, setPageError] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const filtersActive = query.trim().length > 0 || categoryId !== 'all' || status !== 'all'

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
        setPageError(adminErrorText(error)[0] ?? 'No se pudo cargar el catálogo.')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return tours.filter((tour) => {
      const names = [tour.name, tour.englishName, tour.slug].join(' ').toLowerCase()
      const matchesQuery = normalized.length === 0 || names.includes(normalized)
      const matchesCategory = categoryId === 'all' || tour.categoryId === categoryId
      const matchesStatus = status === 'all' || tour.status === status
      return matchesQuery && matchesCategory && matchesStatus
    })
  }, [categoryId, query, status, tours])

  async function run(action: () => Promise<unknown>) {
    if (busy) return
    setBusy(true)
    setPageError('')
    try {
      await action()
      await refresh()
      reload({ silent: true })
    } catch (error) {
      setPageError(adminErrorText(error).join(' '))
    } finally {
      setBusy(false)
    }
  }

  async function move(tour: AdminTourSummary, direction: -1 | 1) {
    const ordered = [...tours].sort((left, right) => left.sortOrder - right.sortOrder)
    const index = ordered.findIndex((item) => item.id === tour.id)
    const next = index + direction
    if (index < 0 || next < 0 || next >= ordered.length) return
    const copy = [...ordered]
    const [item] = copy.splice(index, 1)
    copy.splice(next, 0, item)
    await run(() => reorderAdminTours(copy.map((item) => item.id)))
  }

  function categoryName(id: string | null) {
    if (!id) return 'Sin categoría'
    return categories.find((category) => category.id === id)?.name ?? id
  }

  return (
    <div>
      <h1 className="text-5xl md:text-6xl">Tours</h1>
      <Link to={adminRoutes.tourNew} className="mt-6 inline-flex bg-forest px-4 py-3 text-sm text-ivory no-underline">
        + Nuevo tour
      </Link>
      <label className="mt-6 block max-w-xl text-sm" htmlFor="tour-search">
        Buscar por nombre
        <input
          id="tour-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar tours"
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      <div className="mt-4 flex flex-wrap gap-3">
        <label className="text-sm" htmlFor="tour-category">
          <span className="sr-only">Categorías</span>
          <select
            id="tour-category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="border border-forest/15 bg-ivory px-3 py-3"
          >
            <option value="all">Categorías</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm" htmlFor="tour-status">
          <span className="sr-only">Estado</span>
          <select
            id="tour-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as 'all' | 'draft' | 'published')}
            className="border border-forest/15 bg-ivory px-3 py-3"
          >
            <option value="all">Estado</option>
            <option value="draft">Borrador</option>
            <option value="published">Publicado</option>
          </select>
        </label>
      </div>
      {pageError ? <p className="mt-4 border border-forest/15 px-4 py-3 text-sm">{pageError}</p> : null}
      {loading ? <p className="mt-6 text-sm">Cargando tours…</p> : null}
      {!loading && tours.length === 0 ? <p className="mt-6 text-sm">Todavía no hay tours.</p> : null}
      {!loading && tours.length > 0 && visible.length === 0 ? (
        <p className="mt-6 text-sm">Ningún tour coincide con la búsqueda.</p>
      ) : null}

      <div className="mt-6 hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-forest text-ivory">
            <tr>
              <th className="px-4 py-3 font-medium">Tour</th>
              <th className="px-4 py-3 font-medium">Categoría</th>
              <th className="px-4 py-3 font-medium">Precio</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((tour) => (
              <tr key={tour.id} className="border-b border-forest/10">
                <td className="px-4 py-3">
                  {tour.name}
                  {tour.englishName && tour.englishName !== tour.name ? (
                    <span className="mt-1 block text-xs text-charcoal/70">{tour.englishName}</span>
                  ) : null}
                </td>
                <td className="px-4 py-3">{categoryName(tour.categoryId)}</td>
                <td className="px-4 py-3">{tour.priceLabel}</td>
                <td className="px-4 py-3">
                  {tour.status === 'published' ? 'Publicado' : 'Borrador'}
                  {tour.featured ? <span className="mt-1 block text-xs">Destacado</span> : null}
                </td>
                <td className="px-4 py-3">
                  <TourActions
                    tour={tour}
                    busy={busy}
                    orderDisabled={filtersActive}
                    onDelete={() => setPendingDelete(tour)}
                    onMove={(direction) => void move(tour, direction)}
                    onFeatured={() => void run(() => setAdminTourFeatured(tour.id, !tour.featured))}
                    onStatus={() =>
                      void run(async () => {
                        try {
                          await setAdminTourStatus(tour.id, tour.status === 'published' ? 'draft' : 'published')
                        } catch (error) {
                          setPublishErrors(adminErrorText(error))
                          throw error
                        }
                      })
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="mt-6 flex flex-col gap-3 md:hidden">
        {visible.map((tour) => (
          <li key={tour.id} className="border border-forest/10 p-4 text-sm">
            <p className="font-heading text-2xl text-forest">{tour.name}</p>
            <p className="mt-2">{categoryName(tour.categoryId)}</p>
            <p className="mt-1">{tour.priceLabel}</p>
            <p className="mt-1">{tour.status === 'published' ? 'Publicado' : 'Borrador'}</p>
            <div className="mt-3">
              <TourActions
                tour={tour}
                busy={busy}
                orderDisabled={filtersActive}
                onDelete={() => setPendingDelete(tour)}
                onMove={(direction) => void move(tour, direction)}
                onFeatured={() => void run(() => setAdminTourFeatured(tour.id, !tour.featured))}
                onStatus={() =>
                  void run(async () => {
                    try {
                      await setAdminTourStatus(tour.id, tour.status === 'published' ? 'draft' : 'published')
                    } catch (error) {
                      setPublishErrors(adminErrorText(error))
                      throw error
                    }
                  })
                }
              />
            </div>
          </li>
        ))}
      </ul>

      {pendingDelete ? (
        <Dialog title="¿Eliminar este tour?" onClose={() => setPendingDelete(null)}>
          <p>
            {pendingDelete.name} se quitará del panel y dejará de estar disponible en el catálogo. La
            eliminación es permanente.
          </p>
          <div className="mt-6 flex gap-3">
            <button type="button" className="border border-forest/20 px-4 py-3" onClick={() => setPendingDelete(null)}>
              Cancelar
            </button>
            <button
              type="button"
              disabled={busy}
              className="bg-[#8c3a32] px-4 py-3 text-ivory disabled:opacity-60"
              onClick={() => {
                const tour = pendingDelete
                void run(async () => {
                  await deleteAdminTour(tour.id)
                  setPendingDelete(null)
                })
              }}
            >
              {busy ? 'Eliminando…' : 'Eliminar tour'}
            </button>
          </div>
        </Dialog>
      ) : null}
      {publishErrors.length > 0 ? (
        <Dialog title="No se puede publicar todavía" onClose={() => setPublishErrors([])}>
          <ul className="list-disc pl-5">
            {publishErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
          <button type="button" className="mt-6 border border-forest/20 px-4 py-3" onClick={() => setPublishErrors([])}>
            Volver
          </button>
        </Dialog>
      ) : null}
    </div>
  )
}

function TourActions({
  tour,
  busy,
  orderDisabled,
  onDelete,
  onMove,
  onFeatured,
  onStatus,
}: {
  tour: AdminTourSummary
  busy: boolean
  orderDisabled: boolean
  onDelete: () => void
  onMove: (direction: -1 | 1) => void
  onFeatured: () => void
  onStatus: () => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <p>
        <Link to={adminRoutes.tourEdit(tour.slug)} className="text-forest">
          Editar
        </Link>
        {' · '}
        <button type="button" className="text-forest" onClick={onDelete}>
          Eliminar
        </button>
      </p>
      <p>
        <button type="button" className="text-forest disabled:opacity-60" disabled={busy} onClick={onStatus}>
          {tour.status === 'published' ? 'Pasar a borrador' : 'Publicar'}
        </button>
        {' · '}
        <button type="button" className="text-forest disabled:opacity-60" disabled={busy} onClick={onFeatured}>
          {tour.featured ? 'Quitar destacado' : 'Destacar'}
        </button>
      </p>
      <p>
        <button
          type="button"
          className="text-forest disabled:opacity-60"
          disabled={busy || orderDisabled}
          title={orderDisabled ? 'Quita la búsqueda y los filtros para cambiar el orden.' : undefined}
          onClick={() => onMove(-1)}
        >
          Subir
        </button>
        {' · '}
        <button
          type="button"
          className="text-forest disabled:opacity-60"
          disabled={busy || orderDisabled}
          title={orderDisabled ? 'Quita la búsqueda y los filtros para cambiar el orden.' : undefined}
          onClick={() => onMove(1)}
        >
          Bajar
        </button>
      </p>
    </div>
  )
}
