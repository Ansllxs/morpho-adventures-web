import { PagePlaceholder } from '@/components/ui/PagePlaceholder'
import { SkipLink } from '@/components/layout/SkipLink'
import { useDocumentLanguage } from '@/hooks/useDocumentLanguage'

export function AdminLoginPage() {
  useDocumentLanguage('es')

  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink label="Saltar al contenido" />
      <main id="main-content" tabIndex={-1} className="flex flex-1 items-center">
        <div className="w-full">
          <PagePlaceholder
            eyebrow="Administración"
            title="Acceso"
            description="El inicio de sesión se implementará en una fase posterior. Esta pantalla reserva la ruta de acceso al panel."
          />
        </div>
      </main>
    </div>
  )
}
