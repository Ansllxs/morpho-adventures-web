import { BrowserRouter } from 'react-router'
import { ScrollManager } from '@/components/layout/ScrollManager'
import { AppRoutes } from '@/routes/AppRoutes'

export function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <AppRoutes />
    </BrowserRouter>
  )
}
