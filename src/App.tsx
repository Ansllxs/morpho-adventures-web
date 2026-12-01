import { BrowserRouter } from 'react-router'
import { ScrollManager } from '@/components/layout/ScrollManager'
import { LanguageProvider } from '@/i18n/LanguageProvider'
import { AppRoutes } from '@/routes/AppRoutes'

export function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <ScrollManager />
        <AppRoutes />
      </BrowserRouter>
    </LanguageProvider>
  )
}
