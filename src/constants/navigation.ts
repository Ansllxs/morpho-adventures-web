import { adminRoutes, publicRoutes } from '@/constants/routes'
import type { NavigationItem } from '@/types/navigation'

export const publicNavigation = [
  { label: 'Tours', to: publicRoutes.tours },
  { label: 'Travel planning', to: publicRoutes.travelPlanning },
  { label: 'About', to: publicRoutes.about },
  { label: 'Contact', to: publicRoutes.contact },
] as const satisfies readonly NavigationItem[]

export const adminNavigation = [
  { label: 'Panel', to: adminRoutes.dashboard, end: true },
  { label: 'Tours', to: adminRoutes.tours },
  { label: 'Categorías', to: adminRoutes.categories, end: true },
  { label: 'Configuración', to: adminRoutes.settings, end: true },
  { label: 'Ver sitio', to: publicRoutes.home, end: true },
] as const satisfies readonly NavigationItem[]
