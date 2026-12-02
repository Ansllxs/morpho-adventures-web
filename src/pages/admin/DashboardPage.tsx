import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { adminRoutes } from '@/constants/routes'
import { loadAdminDashboard, type AdminDashboard } from '@/features/admin/dashboard'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AdminDashboardPage() {
  useDocumentTitle('Inicio')
  const [summary, setSummary] = useState<AdminDashboard | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    loadAdminDashboard()
      .then((value) => {
        if (active) setSummary(value)
      })
      .catch(() => {
        if (active) setError('No se pudo cargar el inicio. Revisa la conexión e inténtalo de nuevo.')
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div>
      <h1 className="text-5xl md:text-6xl">Inicio</h1>
      <p className="mt-3 text-sm">Administra los tours y las categorías del sitio.</p>
      {error ? (
        <p className="mt-4 text-sm" role="alert">
          {error}
        </p>
      ) : null}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        <li className="border border-forest/10 p-5">
          <p className="font-heading text-4xl text-forest">{summary ? summary.total : '…'}</p>
          <p className="mt-2 text-sm">Total de tours</p>
        </li>
        <li className="border border-forest/10 p-5">
          <p className="font-heading text-4xl text-forest">{summary ? summary.categories : '…'}</p>
          <p className="mt-2 text-sm">Total de categorías</p>
        </li>
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to={adminRoutes.tourNew} className="bg-forest px-4 py-3 text-sm text-ivory no-underline">
          Agregar tour
        </Link>
        <Link to={adminRoutes.tours} className="border border-forest/20 px-4 py-3 text-sm text-forest no-underline">
          Ver tours
        </Link>
        <Link
          to={adminRoutes.categories}
          className="border border-forest/20 px-4 py-3 text-sm text-forest no-underline"
        >
          Administrar categorías
        </Link>
      </div>
    </div>
  )
}
