import { Outlet } from 'react-router'
import { PublicFooter } from '@/components/layout/PublicFooter'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { SkipLink } from '@/components/layout/SkipLink'
import { useDocumentLanguage } from '@/hooks/useDocumentLanguage'

export function PublicLayout() {
  useDocumentLanguage('en')

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <SkipLink label="Skip to content" />
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  )
}
