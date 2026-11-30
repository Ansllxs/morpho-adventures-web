import { Link } from 'react-router'
import { adminRoutes } from '@/constants/routes'
import { categories, tours } from '@/features/tours/catalog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function AdminDashboardPage() {
  useDocumentTitle('Resumen')

  return (
    <div>
      <h1 className="text-5xl md:text-6xl">Resumen</h1>
      <p className="mt-3 text-sm">Gestiona el catálogo y los datos que ve el viajero.</p>
      <ul className="mt-8 grid gap-4 lg:grid-cols-3">
        <li className="border border-forest/10 p-5">
          <p className="font-heading text-4xl text-forest">{tours.length}</p>
          <p className="mt-2 text-sm">Tours en el catálogo oficial</p>
        </li>
        <li className="border border-forest/10 p-5">
          <p className="font-heading text-4xl text-forest">{categories.length}</p>
          <p className="mt-2 text-sm">Categorías del catálogo</p>
        </li>
        <li className="border border-forest/10 p-5">
          <p className="font-heading text-4xl text-forest">Pendiente</p>
          <p className="mt-2 text-sm">Número global de WhatsApp</p>
        </li>
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to={adminRoutes.tours}
          className="bg-forest px-4 py-3 text-sm text-ivory no-underline"
        >
          Gestionar tours
        </Link>
        <Link
          to={adminRoutes.settings}
          className="border border-forest/20 px-4 py-3 text-sm text-forest no-underline"
        >
          Editar contacto
        </Link>
      </div>
    </div>
  )
}
