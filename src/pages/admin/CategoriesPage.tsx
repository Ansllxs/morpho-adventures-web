import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Dialog } from '@/components/admin/Dialog'
import { adminRoutes } from '@/constants/routes'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import {
  deleteAdminCategory,
  loadAdminCategories,
  type AdminCategory,
} from '@/features/admin/categories'
import { adminErrorText } from '@/features/admin/errors'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AdminCategoriesPage() {
  useDocumentTitle('Categorías')
  const { reload } = usePublicCatalog()
  const [categories, setCategories] = useState<AdminCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [pending, setPending] = useState<AdminCategory | null>(null)
  const [blocked, setBlocked] = useState('')

  async function refresh() {
    setCategories(await loadAdminCategories())
  }

  useEffect(() => {
    let active = true
    loadAdminCategories()
      .then((items) => {
        if (!active) return
        setCategories(items)
        setLoading(false)
      })
      .catch((loadError: unknown) => {
        if (!active) return
        setError(adminErrorText(loadError)[0] ?? 'No se pudieron cargar las categorías.')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div>
      <h1 className="text-5xl md:text-6xl">Categorías</h1>
      <Link to={adminRoutes.categoryNew} className="mt-6 inline-flex bg-forest px-4 py-3 text-sm text-ivory no-underline">
        Agregar categoría
      </Link>
      {error ? <p className="mt-4 border border-forest/15 px-4 py-3 text-sm">{error}</p> : null}
      {loading ? <p className="mt-6 text-sm">Cargando categorías…</p> : null}
      {!loading && categories.length === 0 ? <p className="mt-6 text-sm">Todavía no hay categorías.</p> : null}
      <ul className="mt-6 border border-forest/10">
        {categories.map((category) => (
          <li
            key={category.id}
            className="grid gap-3 border-b border-forest/10 px-4 py-4 last:border-b-0 md:grid-cols-[1fr_auto_auto] md:items-center"
          >
            <p>
              {category.nameEs || category.name || category.slug}
              {category.name && category.nameEs ? (
                <span className="mt-1 block text-sm text-charcoal/70">{category.name}</span>
              ) : null}
            </p>
            <p className="text-sm">
              {category.tourCount} {category.tourCount === 1 ? 'tour' : 'tours'}
            </p>
            <p className="flex flex-wrap gap-x-2 text-sm">
              <Link to={adminRoutes.categoryEdit(category.slug)} className="text-forest">
                Editar
              </Link>
              {' · '}
              <button
                type="button"
                className="text-forest"
                onClick={() => {
                  if (category.tourCount > 0) {
                    setBlocked(
                      category.tourCount === 1
                        ? `${category.nameEs || category.name} todavía tiene un tour. Cámbialo de categoría antes de eliminarla.`
                        : `${category.nameEs || category.name} todavía tiene ${category.tourCount} tours. Cámbialos de categoría antes de eliminarla.`,
                    )
                    return
                  }
                  setPending(category)
                }}
              >
                Eliminar
              </button>
            </p>
          </li>
        ))}
      </ul>
      {blocked ? (
        <Dialog title="Categoría en uso" onClose={() => setBlocked('')}>
          <p>{blocked}</p>
          <button type="button" className="mt-6 border border-forest/20 px-4 py-3" onClick={() => setBlocked('')}>
            Volver
          </button>
        </Dialog>
      ) : null}
      {pending ? (
        <Dialog title="¿Eliminar esta categoría?" onClose={() => setPending(null)}>
          <p>Se eliminará {pending.nameEs || pending.name}. Esta acción no se puede deshacer.</p>
          <div className="mt-6 flex gap-3">
            <button type="button" className="border border-forest/20 px-4 py-3" onClick={() => setPending(null)}>
              Cancelar
            </button>
            <button
              type="button"
              disabled={busy}
              className="bg-[#8c3a32] px-4 py-3 text-ivory disabled:opacity-60"
              onClick={() => {
                const category = pending
                setBusy(true)
                deleteAdminCategory(category.id)
                  .then(async (result) => {
                    if (result.storageWarning) setError(result.storageWarning)
                    setPending(null)
                    await refresh()
                    reload({ silent: true })
                  })
                  .catch((deleteError: unknown) => {
                    setPending(null)
                    const lines = adminErrorText(deleteError)
                    if (lines.some((line) => line.includes('Reasígnalos'))) setBlocked(lines.join(' '))
                    else setError(lines.join(' '))
                  })
                  .finally(() => setBusy(false))
              }}
            >
              {busy ? 'Eliminando…' : 'Eliminar categoría'}
            </button>
          </div>
        </Dialog>
      ) : null}
    </div>
  )
}
