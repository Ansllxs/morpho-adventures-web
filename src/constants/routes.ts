export const publicRoutes = {
  home: '/',
  tours: '/tours',
  tour: (slug: string) => `/tours/${slug}`,
  travelPlanning: '/travel-planning',
  about: '/about',
  contact: '/contact',
} as const

export const adminRoutes = {
  login: '/admin/login',
  recover: '/admin/recuperar',
  dashboard: '/admin',
  tours: '/admin/tours',
  tourNew: '/admin/tours/new',
  tourEdit: (id: string) => `/admin/tours/${id}/edit`,
  categories: '/admin/categories',
  categoryNew: '/admin/categories/new',
  categoryEdit: (slug: string) => `/admin/categories/${slug}/edit`,
  settings: '/admin/settings',
} as const
