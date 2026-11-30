import { useParams } from 'react-router'
import { ButtonLink } from '@/components/ui/Button'
import { PagePlaceholder } from '@/components/ui/PagePlaceholder'
import { adminRoutes } from '@/constants/routes'

type AdminTourEditorPageProps = {
  mode: 'create' | 'edit'
}

export function AdminTourEditorPage({ mode }: AdminTourEditorPageProps) {
  const { id } = useParams()
  const isCreate = mode === 'create'

  return (
    <PagePlaceholder
      eyebrow="Tours"
      title={isCreate ? 'Nuevo tour' : 'Editar tour'}
      description={
        isCreate
          ? 'El formulario para crear un tour se implementará junto con la base de datos.'
          : `El formulario para editar el identificador ${id ?? 'sin definir'} se implementará junto con la base de datos.`
      }
    >
      <ButtonLink to={adminRoutes.tours} variant="secondary">
        Volver a tours
      </ButtonLink>
    </PagePlaceholder>
  )
}
