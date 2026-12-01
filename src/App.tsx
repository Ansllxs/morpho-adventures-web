import { BrowserRouter } from 'react-router'
import { ScrollManager } from '@/components/layout/ScrollManager'
import { PublicCatalogProvider } from '@/features/catalog/PublicCatalogProvider'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import { AppRoutes } from '@/routes/AppRoutes'

export function App() {
  return (
    <LanguageProvider>
      <PublicCatalogProvider>
        <BrowserRouter>
          <ScrollManager />
          <AppRoutes />
        </BrowserRouter>
      </PublicCatalogProvider>
    </LanguageProvider>
  )
}
