import { useState } from 'react'
import { Link } from 'react-router'
import { Dialog } from '@/components/admin/Dialog'
import { adminRoutes } from '@/constants/routes'
import { categories, toursInCategory, type Category } from '@/features/tours/catalog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AdminCategoriesPage() {
  useDocumentTitle('Categorías')
  const [blocked, setBlocked] = useState<Category | null>(null)

  return (
    <div>
      <h1 className="text-5xl md:text-6xl">Categorías</h1>
      <Link
        to={adminRoutes.categoryNew}
        className="mt-6 inline-flex bg-forest px-4 py-3 text-sm text-ivory no-underline"
      >
        + Nueva categoría
      </Link>
      <ul className="mt-6 border border-forest/10">
        {categories.map((category) => {
          const count = toursInCategory(category.id).length
          return (
            <li
              key={category.id}
              className="grid gap-3 border-b border-forest/10 px-4 py-4 last:border-b-0 md:grid-cols-[1fr_auto_auto] md:items-center"
            >
              <p>
                {category.translations?.es?.name ?? category.name}
                {category.translations?.es?.name ? (
                  <span className="mt-1 block text-sm text-charcoal/70">{category.name}</span>
                ) : null}
              </p>
              <p className="text-sm">
                {count} {count === 1 ? 'tour' : 'tours'}
              </p>
              <p className="text-sm">
                <Link to={adminRoutes.categoryEdit(category.slug)} className="text-forest">
                  Editar
                </Link>
                {' · '}
                <button type="button" className="text-forest" onClick={() => setBlocked(category)}>
                  Eliminar
                </button>
              </p>
            </li>
          )
        })}
      </ul>
      {blocked ? (
        <Dialog title="Categoría en uso" onClose={() => setBlocked(null)}>
          <p>
            {blocked.name} tiene {toursInCategory(blocked.id).length} tours. Reasígnalos a otra
            categoría para poder eliminarla.
          </p>
          <button
            type="button"
            className="mt-6 border border-forest/20 px-4 py-3"
            onClick={() => setBlocked(null)}
          >
            Volver
          </button>
        </Dialog>
      ) : null}
    </div>
  )
}
