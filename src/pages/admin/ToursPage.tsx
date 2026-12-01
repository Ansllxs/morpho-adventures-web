import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Dialog } from '@/components/admin/Dialog'
import { adminRoutes } from '@/constants/routes'
import {
  categories,
  categoryById,
  formatTourPrice,
  tours,
  type CategoryId,
} from '@/features/tours/catalog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AdminToursPage() {
  useDocumentTitle('Tours')
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState<CategoryId | 'all'>('all')
  const [status, setStatus] = useState<'all' | 'draft' | 'published'>('all')
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return tours.filter((tour) => {
      const names = [tour.name, tour.translations?.es?.name].filter(Boolean).join(' ').toLowerCase()
      const matchesQuery = normalized.length === 0 || names.includes(normalized)
      const matchesCategory = categoryId === 'all' || tour.categoryId === categoryId
      const matchesStatus = status !== 'published' && (status === 'all' || tour.status === 'draft')
      return matchesQuery && matchesCategory && matchesStatus
    })
  }, [categoryId, query, status])

  const tourToDelete = tours.find((tour) => tour.slug === pendingDelete)

  return (
    <div>
      <h1 className="text-5xl md:text-6xl">Tours</h1>
      <Link
        to={adminRoutes.tourNew}
        className="mt-6 inline-flex bg-forest px-4 py-3 text-sm text-ivory no-underline"
      >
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
            onChange={(event) => setCategoryId(event.target.value as CategoryId | 'all')}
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

      <div className="mt-6 hidden md:block">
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
              <tr key={tour.slug} className="border-b border-forest/10">
                <td className="px-4 py-3">
                  {tour.translations?.es?.name ?? tour.name}
                  {tour.translations?.es?.name ? (
                    <span className="mt-1 block text-xs text-charcoal/70">{tour.name}</span>
                  ) : null}
                </td>
                <td className="px-4 py-3">{categoryById(tour.categoryId).name}</td>
                <td className="px-4 py-3">{formatTourPrice(tour.price)}</td>
                <td className="px-4 py-3">Borrador</td>
                <td className="px-4 py-3">
                  <Link to={adminRoutes.tourEdit(tour.slug)} className="text-forest">
                    Editar
                  </Link>
                  {' · '}
                  <button
                    type="button"
                    className="text-forest"
                    onClick={() => setPendingDelete(tour.slug)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="mt-6 flex flex-col gap-3 md:hidden">
        {visible.map((tour) => (
          <li key={tour.slug} className="border border-forest/10 p-4 text-sm">
            <p className="font-heading text-2xl text-forest">{tour.translations?.es?.name ?? tour.name}</p>
            <p className="mt-2">{categoryById(tour.categoryId).name}</p>
            <p className="mt-1">{formatTourPrice(tour.price)}</p>
            <p className="mt-1">Borrador</p>
            <p className="mt-3">
              <Link to={adminRoutes.tourEdit(tour.slug)} className="text-forest">
                Editar
              </Link>
              {' · '}
              <button
                type="button"
                className="text-forest"
                onClick={() => setPendingDelete(tour.slug)}
              >
                Eliminar
              </button>
            </p>
          </li>
        ))}
      </ul>

      {tourToDelete ? (
        <Dialog title="¿Eliminar este tour?" onClose={() => setPendingDelete(null)}>
          <p>
            {tourToDelete.name} se quitará del panel y dejará de estar disponible en el catálogo. La
            eliminación es permanente.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              className="border border-forest/20 px-4 py-3"
              onClick={() => setPendingDelete(null)}
            >
              Cancelar
            </button>
            <button type="button" className="bg-[#8c3a32] px-4 py-3 text-ivory">
              Eliminar tour
            </button>
          </div>
        </Dialog>
      ) : null}
    </div>
  )
}
