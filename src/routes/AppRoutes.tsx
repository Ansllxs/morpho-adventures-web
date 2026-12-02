import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { AboutPage } from '@/pages/public/AboutPage'
import { ContactPage } from '@/pages/public/ContactPage'
import { HomePage } from '@/pages/public/HomePage'
import { TourDetailPage } from '@/pages/public/TourDetailPage'
import { ToursPage } from '@/pages/public/ToursPage'
import { TravelPlanningPage } from '@/pages/public/TravelPlanningPage'

const AdminLoginPage = lazy(() =>
  import('@/pages/admin/LoginPage').then((module) => ({ default: module.AdminLoginPage })),
)
const AdminLayout = lazy(() =>
  import('@/components/layout/AdminLayout').then((module) => ({ default: module.AdminLayout })),
)
const RequireAdmin = lazy(() =>
  import('@/components/admin/RequireAdmin').then((module) => ({ default: module.RequireAdmin })),
)
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/DashboardPage').then((module) => ({ default: module.AdminDashboardPage })),
)
const AdminToursPage = lazy(() =>
  import('@/pages/admin/ToursPage').then((module) => ({ default: module.AdminToursPage })),
)
const AdminTourEditorPage = lazy(() =>
  import('@/pages/admin/TourEditorPage').then((module) => ({ default: module.AdminTourEditorPage })),
)
const AdminCategoriesPage = lazy(() =>
  import('@/pages/admin/CategoriesPage').then((module) => ({ default: module.AdminCategoriesPage })),
)
const CategoryEditorPage = lazy(() =>
  import('@/pages/admin/CategoryEditorPage').then((module) => ({ default: module.CategoryEditorPage })),
)
const AdminSettingsPage = lazy(() =>
  import('@/pages/admin/SettingsPage').then((module) => ({ default: module.AdminSettingsPage })),
)

export function AppRoutes() {
  return (
    <Suspense fallback={<p className="px-5 py-8 text-sm">Cargando…</p>}>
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
    </Suspense>
  )
}
