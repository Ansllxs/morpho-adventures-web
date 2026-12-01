import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { PublicFooter } from '@/components/layout/PublicFooter'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { SkipLink } from '@/components/layout/SkipLink'
import { useDocumentLanguage } from '@/hooks/useDocumentLanguage'
import { useLanguage } from '@/i18n/useLanguage'

export function PublicLayout() {
  const { language, t } = useLanguage()
  useDocumentLanguage(language)

  useEffect(() => {
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'))
  }, [language, t])

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <SkipLink label={t('nav.skip')} />
      <PublicHeader />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  )
}
