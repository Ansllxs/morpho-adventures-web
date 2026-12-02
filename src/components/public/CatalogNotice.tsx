import type { ReactNode } from 'react'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { useLanguage } from '@/i18n/useLanguage'

export function CatalogNotice({ children }: { children: ReactNode }) {
  const { status, reload } = usePublicCatalog()
  const { t } = useLanguage()

  if (status === 'loading') {
    return <p className="text-sm text-forest">{t('catalog.loading')}</p>
  }

  if (status === 'error') {
    return (
      <div className="border border-forest/10 px-6 py-12" role="alert">
        <p className="text-lg">{t('catalog.error')}</p>
        <button
          type="button"
          className="mt-4 border border-forest/20 px-4 py-2.5 text-sm text-forest"
          onClick={() => reload()}
        >
          {t('catalog.retry')}
        </button>
      </div>
    )
  }

  return children
}
