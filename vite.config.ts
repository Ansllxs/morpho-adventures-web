import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Connect, type Plugin, type PreviewServer, type ViteDevServer } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import { publishedTourPaths, resolveOrigin, robotsTxt, sitemapXml } from './server/seo.mjs'

function seoRoutes(): Plugin {
  function attach(server: ViteDevServer | PreviewServer) {
    const env = loadEnv(server.config.mode, process.cwd(), '')
    server.middlewares.use(async (req: Connect.IncomingMessage, res, next) => {
      const path = req.url?.split('?')[0]
      if (path !== '/sitemap.xml' && path !== '/robots.txt') {
        next()
        return
      }
      const origin = resolveOrigin(env, `http://${req.headers.host ?? 'localhost'}`)
      try {
        if (path === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8')
          res.end(robotsTxt(origin))
          return
        }
        const tours = await publishedTourPaths(env)
        res.setHeader('Content-Type', 'application/xml; charset=utf-8')
        res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300')
        res.end(sitemapXml(origin, tours))
      } catch {
        res.statusCode = 500
        res.end('The sitemap is temporarily unavailable.')
      }
    })
  }

  return {
    name: 'morpho-seo-routes',
    configureServer: attach,
    configurePreviewServer: attach,
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seoRoutes()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
