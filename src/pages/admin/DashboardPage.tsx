import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { adminRoutes } from '@/constants/routes'
import { loadAdminDashboard, type AdminDashboard } from '@/features/admin/dashboard'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AdminDashboardPage() {
  useDocumentTitle('Resumen')
  const [summary, setSummary] = useState<AdminDashboard | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    loadAdminDashboard()
      .then((value) => {
        if (active) setSummary(value)
      })
      .catch(() => {
        if (active) setError('No se pudo cargar el resumen. Revisa la conexión e inténtalo de nuevo.')
      })
    return () => {
      active = false
    }
  }, [])

  const value = (count: number | undefined) => (summary ? count : '…')

  return (
    <div>
      <h1 className="text-5xl md:text-6xl">Resumen</h1>
      <p className="mt-3 text-sm">Gestiona el catálogo y los datos que ve el viajero.</p>
      {error ? <p className="mt-4 text-sm">{error}</p> : null}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Tours registrados" value={value(summary?.total)} />
        <Metric label="Tours publicados" value={value(summary?.published)} />
        <Metric label="Tours en borrador" value={value(summary?.drafts)} />
        <Metric label="Categorías del catálogo" value={value(summary?.categories)} />
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to={adminRoutes.tourNew} className="bg-forest px-4 py-3 text-sm text-ivory no-underline">
          + Nuevo tour
        </Link>
        <Link to={adminRoutes.tours} className="border border-forest/20 px-4 py-3 text-sm text-forest no-underline">
          Gestionar tours
        </Link>
        <Link to={adminRoutes.categories} className="border border-forest/20 px-4 py-3 text-sm text-forest no-underline">
          Gestionar categorías
        </Link>
        <Link to={adminRoutes.settings} className="border border-forest/20 px-4 py-3 text-sm text-forest no-underline">
          Editar contacto
        </Link>
      </div>
      <section className="mt-10">
        <h2 className="text-3xl">Modificados recientemente</h2>
        {summary && summary.recent.length === 0 ? <p className="mt-3 text-sm">Todavía no hay tours.</p> : null}
        <ul className="mt-4 border border-forest/10">
          {(summary?.recent ?? []).map((tour) => (
            <li key={tour.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-forest/10 px-4 py-4 last:border-b-0">
              <p>
                {tour.name}
                <span className="mt-1 block text-sm text-charcoal/70">
                  {tour.status === 'published' ? 'Publicado' : 'Borrador'} · {formatWhen(tour.updatedAt)}
                </span>
              </p>
              <Link to={adminRoutes.tourEdit(tour.slug)} className="text-sm text-forest">
                Editar
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Attention
        title="Sin fotografía de portada"
        empty="Todos los tours con fotografías tienen una portada."
        tours={summary?.missingCovers}
      />
      <Attention
        title="Información pendiente para publicar"
        empty="No hay tours con información obligatoria pendiente."
        tours={summary?.incomplete}
        showMissing
      />
    </div>
  )
}

function Metric({ label, value }: { label: string; value: number | string | undefined }) {
  return (
    <li className="border border-forest/10 p-5">
      <p className="font-heading text-4xl text-forest">{value ?? '…'}</p>
      <p className="mt-2 text-sm">{label}</p>
    </li>
  )
}

function Attention({
  title,
  empty,
  tours,
  showMissing = false,
}: {
  title: string
  empty: string
  tours: AdminDashboard['recent'] | undefined
  showMissing?: boolean
}) {
  return (
    <section className="mt-10">
      <h2 className="text-3xl">{title}</h2>
      {tours && tours.length === 0 ? <p className="mt-3 text-sm">{empty}</p> : null}
      <ul className="mt-4 border border-forest/10">
        {(tours ?? []).map((tour) => (
          <li key={tour.id} className="border-b border-forest/10 px-4 py-4 last:border-b-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>{tour.name}</p>
              <Link to={adminRoutes.tourEdit(tour.slug)} className="text-sm text-forest">
                Completar
              </Link>
            </div>
            {showMissing ? <p className="mt-1 text-sm text-charcoal/70">Falta: {tour.missing.join(', ')}.</p> : null}
          </li>
        ))}
      </ul>
    </section>
  )
}

function formatWhen(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('es-CR', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}
