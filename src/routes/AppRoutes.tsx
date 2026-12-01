import { Route, Routes } from 'react-router'
import { RequireAdmin } from '@/components/admin/RequireAdmin'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { AdminCategoriesPage } from '@/pages/admin/CategoriesPage'
import { CategoryEditorPage } from '@/pages/admin/CategoryEditorPage'
import { AdminDashboardPage } from '@/pages/admin/DashboardPage'
import { AdminLoginPage } from '@/pages/admin/LoginPage'
import { AdminSettingsPage } from '@/pages/admin/SettingsPage'
import { AdminTourEditorPage } from '@/pages/admin/TourEditorPage'
import { AdminToursPage } from '@/pages/admin/ToursPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { AboutPage } from '@/pages/public/AboutPage'
import { ContactPage } from '@/pages/public/ContactPage'
import { HomePage } from '@/pages/public/HomePage'
import { TourDetailPage } from '@/pages/public/TourDetailPage'
import { ToursPage } from '@/pages/public/ToursPage'
import { TravelPlanningPage } from '@/pages/public/TravelPlanningPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="admin/login" element={<AdminLoginPage />} />
      <Route path="admin" element={<AdminLayout />}>
        <Route element={<RequireAdmin />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="tours" element={<AdminToursPage />} />
          <Route path="tours/new" element={<AdminTourEditorPage mode="create" />} />
          <Route path="tours/:id/edit" element={<AdminTourEditorPage mode="edit" />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="categories/new" element={<CategoryEditorPage mode="create" />} />
          <Route path="categories/:slug/edit" element={<CategoryEditorPage mode="edit" />} />
          <Route path="settings" element={<AdminSettingsPage />} />
          <Route path="*" element={<NotFoundPage language="es" />} />
        </Route>
      </Route>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="tours" element={<ToursPage />} />
        <Route path="tours/:slug" element={<TourDetailPage />} />
        <Route path="travel-planning" element={<TravelPlanningPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
