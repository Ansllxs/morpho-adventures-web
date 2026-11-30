import { adminRoutes, publicRoutes } from '@/constants/routes'
import type { NavigationItem } from '@/types/navigation'

export const publicNavigation = [
  { label: 'Home', to: publicRoutes.home, end: true },
  { label: 'Tours', to: publicRoutes.tours },
  { label: 'Travel Planning', to: publicRoutes.travelPlanning, end: true },
  { label: 'About Us', to: publicRoutes.about, end: true },
  { label: 'Contact', to: publicRoutes.contact, end: true },
] as const satisfies readonly NavigationItem[]

export const adminNavigation = [
  { label: 'Resumen', to: adminRoutes.dashboard, end: true },
  { label: 'Tours', to: adminRoutes.tours },
  { label: 'Categorías', to: adminRoutes.categories },
  { label: 'Configuración', to: adminRoutes.settings, end: true },
] as const satisfies readonly NavigationItem[]
