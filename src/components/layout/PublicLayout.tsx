import { Outlet } from 'react-router'
import { publicNavigation } from '@/constants/navigation'
import { publicRoutes } from '@/constants/routes'
import { PageTransition } from '@/components/layout/PageTransition'
import { PublicFooter } from '@/components/layout/PublicFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { SkipLink } from '@/components/layout/SkipLink'
import { useDocumentLanguage } from '@/hooks/useDocumentLanguage'

export function PublicLayout() {
  useDocumentLanguage('en')

  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink label="Skip to content" />
      <SiteHeader
        items={publicNavigation}
        navigationLabel="Primary"
        openLabel="Open menu"
        closeLabel="Close menu"
        brandTo={publicRoutes.home}
      />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
      <PublicFooter />
    </div>
  )
}
