const publicPaths = ['/', '/tours', '/travel-planning', '/about', '/contact']

export function resolveOrigin(env, requestHost) {
  const configured = (env.SITE_URL || env.VITE_SITE_URL || '').trim().replace(/\/$/, '')
  if (configured) return configured
  return requestHost.replace(/\/$/, '')
}

export async function publishedTourPaths(env) {
  const base = (env.VITE_SUPABASE_URL || '').replace(/\/$/, '')
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY || ''
  if (!base || !key) return []
  const response = await fetch(
    `${base}/rest/v1/tours?select=slug&status=eq.published&order=sort_order.asc`,
    {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Accept: 'application/json',
      },
    },
  )
  if (!response.ok) return []
  const rows = await response.json()
  if (!Array.isArray(rows)) return []
  return rows
    .map((row) => (typeof row.slug === 'string' ? `/tours/${row.slug}` : ''))
    .filter((path) => /^\/tours\/[a-z0-9-]+$/.test(path))
}

export function sitemapXml(origin, paths) {
  const urls = [...publicPaths, ...paths]
    .map((path) => `  <url><loc>${origin}${path}</loc></url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export function robotsTxt(origin) {
  return `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${origin}/sitemap.xml\n`
}
