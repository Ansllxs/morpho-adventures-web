import { ButtonLink } from '@/components/ui/Button'
import { PagePlaceholder } from '@/components/ui/PagePlaceholder'
import { adminRoutes } from '@/constants/routes'

export function AdminToursPage() {
  return (
    <PagePlaceholder
      eyebrow="Administración"
      title="Tours"
      description="Los tours publicados se administrarán aquí. Todavía no hay un catálogo ni operaciones de guardado."
    >
      <ButtonLink to={adminRoutes.tourNew}>Nuevo tour</ButtonLink>
    </PagePlaceholder>
  )
}
