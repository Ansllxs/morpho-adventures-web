import { Outlet } from 'react-router'
import { brand } from '@/constants/brand'
import { adminNavigation } from '@/constants/navigation'
import { adminRoutes } from '@/constants/routes'
import { PageTransition } from '@/components/layout/PageTransition'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { SkipLink } from '@/components/layout/SkipLink'
import { Container } from '@/components/ui/Container'
import { useDocumentLanguage } from '@/hooks/useDocumentLanguage'

export function AdminLayout() {
  useDocumentLanguage('es')

  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink label="Saltar al contenido" />
      <SiteHeader
        items={adminNavigation}
        navigationLabel="Principal"
        openLabel="Abrir menú"
        closeLabel="Cerrar menú"
        brandTo={adminRoutes.dashboard}
      />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
      <footer className="border-t border-forest/15">
        <Container className="py-6 text-sm">Panel de administración · {brand.name}</Container>
      </footer>
    </div>
  )
}
